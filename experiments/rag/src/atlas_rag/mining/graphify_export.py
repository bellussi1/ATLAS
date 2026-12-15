"""Export cited ATLAS relations for local exploration, never for automatic publication."""

import argparse
import json
from pathlib import Path

import networkx as nx

from atlas_rag.ingest.bundle import load_pinned_bundle, sha256_bytes
from atlas_rag.mining.graph_audit import local_graph
from atlas_rag.paths import repo_root


def partition(graph, algorithm):
    if algorithm == "louvain":
        groups = nx.community.louvain_communities(graph, seed=42) if graph.size() else [
            {node} for node in graph
        ]
    elif algorithm == "leiden":
        import igraph
        import leidenalg

        ids = list(graph)
        index = {key: i for i, key in enumerate(ids)}
        network = igraph.Graph(len(ids), [(index[x], index[y]) for x, y in graph.edges])
        clusters = leidenalg.find_partition(network, leidenalg.ModularityVertexPartition, seed=42)
        groups = [{ids[i] for i in group} for group in clusters]
    else:
        raise ValueError(algorithm)
    groups = sorted(groups, key=lambda group: (-len(group), min(group)))
    return {node: i for i, group in enumerate(groups) for node in group}, {
        "algorithm": algorithm,
        "communities": len(groups),
        "modularity": nx.community.modularity(graph, groups) if graph.size() else None,
        "isolates": nx.number_of_isolates(graph),
    }


def project(data, identity, algorithm="louvain", files=None):
    def origin(atlas):
        if files is not None:
            return "content/knowledge/" + files[atlas["id"]]
        return "graph.json"

    atlases = data["graph"]["atlases"]
    sources = {s["id"]: s.get("url") for a in atlases for s in a["sources"]}
    evidence = {e["id"]: e["sourceId"] for a in atlases for e in a["evidences"]}
    nodes = {}
    links = []
    for atlas in atlases:
        for entity in atlas["entities"]:
            key = entity["id"]
            nodes[key] = {
                "id": key, "label": entity["title"], "aliases": entity.get("aliases", []),
                "kind": entity["kind"], "file_type": "document", "source_file": origin(atlas),
                "collection": atlas["id"],
            }
    topology = nx.Graph()
    topology.add_nodes_from(sorted(nodes))
    for atlas in atlases:
        for r in atlas["relations"]:
            if r["type"] in {"encyclopedic-link", "editorial-link"}:
                continue
            x, y = r["fromEntityId"], r["toEntityId"]
            if x == y or x not in nodes or y not in nodes or not r["evidenceIds"]:
                raise ValueError(r["id"])
            urls = {sources[evidence[i]] for i in r["evidenceIds"]}
            topology.add_edge(x, y)
            links.append({
                "source": x, "target": y, "key": r["id"], "id": r["id"],
                "relation": r["type"], "label": r["label"], "reverseLabel": r["reverseLabel"],
                "context": r["context"], "confidence": "EXTRACTED",
                "source_file": origin(atlas), "collection": atlas["id"],
                "status": r.get("editorialStatus"), "uncertainty": r.get("uncertainty"),
                "temporalExtent": r.get("temporalExtent"), "evidenceIds": r["evidenceIds"],
                "urls": sorted(url for url in urls if url),
            })
    membership, metrics = partition(topology, algorithm)
    for key, node in nodes.items():
        node["community"] = membership[key]
        node["degree"] = topology.degree(key)
    return {
        "directed": True, "multigraph": True, "graph": {"atlas": identity, **metrics},
        "nodes": list(nodes.values()), "links": links,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--local", action="store_true")
    parser.add_argument("--leiden", action="store_true")
    parser.add_argument("--extracted", type=Path)
    args = parser.parse_args()
    files = None
    if args.local:
        digest, data = local_graph()
        identity = {"manifestSha256": digest}
        manifest = repo_root() / "content/knowledge/manifest.json"
        files = {item["id"]: item["file"] for item in json.loads(manifest.read_bytes())["collections"]}
    else:
        bundle = load_pinned_bundle()
        identity = {"release": bundle.release}
        data = bundle.data
    out = repo_root() / "generated" / "graphify" / ("local" if args.local else "pinned")
    out.mkdir(parents=True, exist_ok=True)
    payload = project(data, identity, "leiden" if args.leiden else "louvain", files)
    if args.leiden:
        baseline = project(data, identity)
        payload["graph"]["comparison"] = baseline["graph"]
    from atlas_rag.mining.graph_explorer import render_explorer

    html = render_explorer(payload)
    (out / "index.html").write_text(html, encoding="utf-8")
    (out / "graph.json").write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    if args.extracted:
        from atlas_rag.mining.graphify_candidates import reconcile_candidates

        raw = args.extracted.read_bytes()
        extracted = json.loads(raw)
        queue = reconcile_candidates(extracted, data)
        queue["atlas"] = identity
        queue["sourceDirected"] = extracted.get("directed") is True
        queue["sourceSha256"] = sha256_bytes(raw)
        (out / "review.json").write_text(json.dumps(queue, ensure_ascii=False, indent=2), encoding="utf-8")
        print(queue["summary"])
    print(out, len(payload["nodes"]), len(payload["links"]), payload["graph"])


if __name__ == "__main__":
    main()
