"""The Graphify queue only contains attributable proposals for new ATLAS pairs."""

from copy import deepcopy

import pytest

from atlas_rag.mining.graphify_candidates import reconcile_candidates


@pytest.fixture
def bundle() -> dict:
    return {"graph": {"atlases": [
        {
            "entities": [
                {"id": "person-a", "title": "Conceição", "aliases": ["C. Lima", "CL"]},
                {"id": "institution-b", "title": "Arquivo Público", "slug": "arquivo-publico"},
                {"id": "person-c", "title": "Célia", "aliases": ["CL"]},
            ],
            "relations": [],
        },
        {
            "entities": [{"id": "person-a", "title": "Conceição", "aliases": ["Lima"]}],
            "relations": [{"fromEntityId": "person-c", "toEntityId": "institution-b"}],
        },
    ]}}


def _edge(source: str | int, target: str | int, **fields: object) -> dict:
    return {
        "source": source,
        "target": target,
        "relation": "mencionou",
        "confidence": "INFERRED",
        "confidence_score": 0.7,
        "source_file": "corpus/artefato.md",
        "source_location": "p. 2",
        **fields,
    }


@pytest.mark.parametrize("edge_key", ["links", "edges"])
def test_preserves_direction_and_provenance_in_pending_queue(bundle: dict, edge_key: str) -> None:
    extracted = {
        "nodes": [
            {"id": "n2", "label": "LIMA"},
            {"id": 1, "label": "Arquivo-Publico"},
        ],
        edge_key: [_edge("n2", 1, ok=True, status="published")],
    }
    original = deepcopy((extracted, bundle))

    result = reconcile_candidates(extracted, bundle)

    assert result["summary"] == {"edges": 1, "queued": 1, "rejected": {}}
    assert result["candidates"] == [{
        "fromEntityId": "person-a",
        "toEntityId": "institution-b",
        "suggestedRelation": "mencionou",
        "status": "pending-review",
        "ok": None,
        "provenance": {
            "sourceNodeId": "n2",
            "targetNodeId": 1,
            "sourceFile": "corpus/artefato.md",
            "sourceLocation": "p. 2",
            "confidence": "INFERRED",
            "confidenceScore": 0.7,
        },
    }]
    assert (extracted, bundle) == original


def test_rejects_ambiguous_existing_and_unattributed_proposals(bundle: dict) -> None:
    extracted = {
        "nodes": [
            {"id": "a", "label": "Conceicao"},
            {"id": "another-a", "label": "C Lima"},
            {"id": "b", "label": "Arquivo Público"},
            {"id": "c", "label": "Célia"},
            {"id": "ambiguous", "label": "CL"},
            {"id": "duplicate", "label": "Célia"},
            {"id": "duplicate", "label": "Conceição"},
            {"id": "unknown", "label": "Nome desconhecido"},
        ],
        "links": [
            _edge("ambiguous", "b"),
            _edge("duplicate", "b"),
            _edge("b", "c", relation="rejeitou"),
            _edge("a", "unknown"),
            _edge("another-a", "a"),
            _edge("a", "b", source_file=""),
            _edge("a", "b", confidence=float("nan")),
            _edge("a", "b", relation=None),
            _edge("a", "b"),
            _edge("a", "b"),
            _edge("a", "b", source_file="outra-fonte.md", confidence=0.8),
        ],
    }

    result = reconcile_candidates(extracted, bundle)

    assert result["summary"] == {
        "edges": 11,
        "queued": 2,
        "rejected": {
            "ambiguous-endpoint": 2,
            "existing-pair": 1,
            "unmapped-endpoint": 1,
            "self-pair": 1,
            "missing-provenance": 2,
            "missing-relation": 1,
            "duplicate-proposal": 1,
        },
    }
    assert [item["provenance"]["sourceFile"] for item in result["candidates"]] == [
        "corpus/artefato.md", "outra-fonte.md",
    ]


def test_invalid_node_link_document_is_rejected(bundle: dict) -> None:
    with pytest.raises(ValueError, match="Graphify node-link JSON"):
        reconcile_candidates({"nodes": [], "links": {}}, bundle)
