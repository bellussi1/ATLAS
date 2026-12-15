"""Reproducible diagnostics for the pinned graph or the local knowledge manifest."""

import argparse
import json
import statistics
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

import networkx as nx

from atlas_rag.ingest.bundle import load_pinned_bundle, sha256_bytes
from atlas_rag.mining.graph_gaps import collect_graph_state
from atlas_rag.paths import knowledge_dir


def local_graph():
    root = knowledge_dir()
    raw = (root / "manifest.json").read_bytes()
    atlases = []
    for item in json.loads(raw)["collections"]:
        path = (root / item["file"]).resolve()
        if path.parent != (root / "collections").resolve():
            raise ValueError(item["id"])
        data = path.read_bytes()
        atlas = json.loads(data)
        if sha256_bytes(data) != item["sha256"] or atlas["id"] != item["id"]:
            raise ValueError(item["id"])
        atlases.append(atlas)
    return sha256_bytes(raw), {"graph": {"atlases": atlases}}


def diagnostics(data):
    """Keep typed assertions distinct from undirected, unweighted topology."""
    atlases = data["graph"]["atlases"]
    entities = collect_graph_state(data)["entities"]
    graph = nx.Graph()
    graph.add_nodes_from(sorted(entities))
    names = defaultdict(set)
    slugs = defaultdict(set)
    for key, entity in entities.items():
        slugs[entity["slug"]].add(key)
        for name in [entity["title"], *entity["aliases"]]:
            folded = unicodedata.normalize("NFKD", name.casefold())
            token = "".join(c for c in folded if c.isalnum())
            if token:
                names[token].add(key)

    triples = defaultdict(list)
    issues = defaultdict(list)
    types = Counter()
    cross = Counter()
    # The schema resolves relation evidence across collections, unlike claim citations.
    sources = {s["id"] for a in atlases for s in a["sources"]}
    evidence = {
        e["id"] for a in atlases for e in a["evidences"] if e["sourceId"] in sources
    }
    unreferenced = Counter()
    for atlas in atlases:
        citations = {c["id"] for c in atlas["citations"] if c["evidenceId"] in evidence}
        for claim in atlas["claims"]:
            ids = claim["citationIds"]
            if not ids or not citations.issuperset(ids):
                issues["claimCitation"].append(claim["id"])
        for r in atlas["relations"]:
            x, y = r["fromEntityId"], r["toEntityId"]
            types[r["type"]] += 1
            triples[x, y, r["type"]].append(r["id"])
            if not r["evidenceIds"]:
                unreferenced[r["type"]] += 1
            if not evidence.issuperset(r["evidenceIds"]) or (
                not r["evidenceIds"] and r["type"] not in {"editorial-link", "encyclopedic-link"}
            ):
                issues["relationEvidence"].append(r["id"])
            if x not in graph or y not in graph or x == y:
                issues["loop" if x == y else "endpoint"].append(r["id"])
                continue
            graph.add_edge(x, y)
            left, right = (entities[k]["atlasSlugs"] for k in (x, y))
            if set(left).isdisjoint(right):
                cross[" / ".join(sorted([*left, *right]))] += 1

    degree = dict(graph.degree())
    components = sorted(nx.connected_components(graph), key=len, reverse=True)
    main = graph.subgraph(components[0])
    communities = nx.community.louvain_communities(graph, seed=42) if graph.size() else []
    collections = {}
    for atlas in atlases:
        sub = graph.subgraph(e["id"] for e in atlas["entities"])
        collections[atlas["slug"]] = {
            "nodes": len(sub), "pairs": sub.size(), "density": nx.density(sub),
            "claims": len(atlas["claims"]), "sources": len(atlas["sources"]),
        }
    return {
        "nodes": len(graph), "relations": types.total(), "pairs": graph.size(),
        "degreeMean": statistics.mean(degree.values()),
        "degreeMedian": statistics.median(degree.values()),
        "degreeHistogram": dict(Counter(degree.values())),
        "density": nx.density(graph), "components": list(map(len, components)),
        "isolates": sorted(nx.isolates(graph)), "articulations": sorted(nx.articulation_points(graph)),
        "clustering": nx.average_clustering(graph),
        "meanDistanceMain": nx.average_shortest_path_length(main),
        "communities": sorted((sorted(c) for c in communities), key=len, reverse=True),
        "degree": degree, "pageRank": nx.pagerank(graph),
        "betweenness": nx.betweenness_centrality(graph),
        "collections": collections, "crossRelations": cross.total(), "crossByPair": cross,
        "types": types, "issues": issues, "withoutEvidenceByType": unreferenced,
        "repeatedTriples": [v for v in triples.values() if len(v) > 1],
        "ambiguousNames": {k: sorted(v) for k, v in names.items() if len(v) > 1},
        "sharedSlugs": {k: sorted(v) for k, v in slugs.items() if len(v) > 1},
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--local", action="store_true")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    if args.local:
        digest, data = local_graph()
        metadata = {"manifestSha256": digest}
    else:
        bundle = load_pinned_bundle()
        data = bundle.data
        metadata = {"release": bundle.release, "bundleSha256": bundle.bundle_sha256}
    report = {**metadata, "networkx": nx.__version__, **diagnostics(data)}
    args.out.write_text(json.dumps(report, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
