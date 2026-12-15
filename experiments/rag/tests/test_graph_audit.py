"""Graph metrics count neighbours separately from editorial assertions."""

from atlas_rag.mining.graph_audit import diagnostics


def test_cross_collection_references_and_simple_topology():
    def collection(key):
        return {
            "slug": key, "entities": [{"id": key, "slug": key, "title": key}],
            "claims": [], "relations": [], "sources": [], "citations": [], "evidences": [],
        }

    a, b, c = map(collection, "abc")
    a["sources"].append({"id": "source"})
    a["evidences"].append({"id": "ev", "sourceId": "source"})
    edge = {"fromEntityId": "a", "toEntityId": "b", "type": "influenced", "evidenceIds": ["ev"]}
    b["relations"] = [
        dict(edge, id="first"), dict(edge, id="second"),
        dict(edge, id="nav", type="editorial-link", evidenceIds=[]),
        dict(edge, id="broken", toEntityId="absent", evidenceIds=["missing"]),
    ]
    report = diagnostics({"graph": {"atlases": [a, b, c]}})
    assert report["pairs"] == 1
    assert report["crossRelations"] == 3
    assert report["isolates"] == ["c"]
    assert report["repeatedTriples"] == [["first", "second"]]
    assert report["issues"] == {"relationEvidence": ["broken"], "endpoint": ["broken"]}
    assert report["withoutEvidenceByType"] == {"editorial-link": 1}
