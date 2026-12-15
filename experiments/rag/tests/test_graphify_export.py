import networkx as nx
import pytest

from atlas_rag.mining.graphify_export import project


def sample():
    relation = dict(id="r", type="cited", fromEntityId="a", toEntityId="b",
                    label="reads", reverseLabel="read by", context="example", evidenceIds=["e"])
    a = dict(id="one", entities=[dict(id="a", title="A", kind="person")],
             sources=[], evidences=[], relations=[relation, dict(relation, id="s"),
                                                  dict(type="editorial-link")])
    b = dict(id="two", entities=[dict(id="b", title="B", kind="person")],
             sources=[dict(id="src", url="https://example.org")],
             evidences=[dict(id="e", sourceId="src")], relations=[])
    return {"graph": {"atlases": [a, b]}}


def test_distinct_assertions_share_topology_and_resolve_remote_evidence():
    payload = project(sample(), {}, files={"one": "a.json", "two": "b.json"})
    graph = nx.node_link_graph(payload, edges="links")
    assert set(graph.edges(keys=True)) == {("a", "b", "r"), ("a", "b", "s")}
    assert graph["a"]["b"]["r"]["urls"] == ["https://example.org"]
    assert graph.nodes["b"]["source_file"] == "content/knowledge/b.json"
    assert graph.nodes["a"]["degree"] == 1
    assert graph.graph["communities"] == 1


def test_uncited_edge_blocks_export():
    data = sample()
    data["graph"]["atlases"][0]["relations"][0]["evidenceIds"] = []
    with pytest.raises(ValueError, match="r"):
        project(data, {})
