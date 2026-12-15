"""Reconcile Graphify's semantic suggestions with the canonical ATLAS graph."""

from __future__ import annotations

import re
import unicodedata
from collections import Counter, defaultdict
from typing import Any


def _text(value: Any) -> str:
    return value.strip() if isinstance(value, str) else ""


def _name(value: Any) -> str:
    decomposed = unicodedata.normalize("NFKD", _text(value).casefold())
    folded = "".join(char for char in decomposed if not unicodedata.combining(char))
    return re.sub(r"[\W_]+", " ", folded).strip()


def _node_id(value: Any) -> str | int | None:
    if _text(value) or type(value) is int:
        return value
    return None


def _provenance(edge: dict[str, Any]) -> dict[str, Any] | None:
    source_file = _text(edge.get("source_file"))
    confidence = edge.get("confidence")
    if not source_file:
        return None
    if isinstance(confidence, str):
        confidence = confidence.strip()
        if not confidence:
            return None
    elif type(confidence) not in (int, float) or not 0 <= confidence <= 1:
        return None

    provenance = {"sourceFile": source_file, "confidence": confidence}
    source_location = _text(edge.get("source_location"))
    if source_location:
        provenance["sourceLocation"] = source_location
    score = edge.get("confidence_score")
    if type(score) in (int, float) and 0 <= score <= 1:
        provenance["confidenceScore"] = score
    return provenance


def reconcile_candidates(extracted: dict, data: dict) -> dict:
    """Build a review queue from node-link JSON without writing to either graph."""
    nodes = extracted.get("nodes")
    edges = extracted.get("links", extracted.get("edges"))
    if not isinstance(nodes, list) or not isinstance(edges, list):
        raise ValueError("Expected Graphify node-link JSON with nodes and links or edges arrays")

    names: dict[str, set[str]] = defaultdict(set)
    existing_pairs: set[frozenset[str]] = set()
    for atlas in data["graph"]["atlases"]:
        for entity in atlas.get("entities", []):
            for value in (entity.get("title"), entity.get("slug"), *entity.get("aliases", [])):
                name = _name(value)
                if name:
                    names[name].add(entity["id"])
        for relation in atlas.get("relations", []):
            existing_pairs.add(frozenset((relation["fromEntityId"], relation["toEntityId"])))

    matches: dict[str | int, set[str]] = {}
    duplicate_nodes: set[str | int] = set()
    for node in nodes:
        if not isinstance(node, dict):
            continue
        node_id = _node_id(node.get("id"))
        if node_id is None:
            continue
        if node_id in matches:
            duplicate_nodes.add(node_id)
        matches[node_id] = names.get(_name(node.get("label")), set())

    candidates: list[dict[str, Any]] = []
    rejections: Counter[str] = Counter()
    seen: set[tuple] = set()
    for edge in edges:
        if not isinstance(edge, dict):
            rejections["invalid-edge"] += 1
            continue
        source = _node_id(edge.get("source"))
        target = _node_id(edge.get("target"))
        source_matches, target_matches = matches.get(source, set()), matches.get(target, set())
        if (
            source in duplicate_nodes
            or target in duplicate_nodes
            or len(source_matches) > 1
            or len(target_matches) > 1
        ):
            rejections["ambiguous-endpoint"] += 1
            continue
        if not source_matches or not target_matches:
            rejections["unmapped-endpoint"] += 1
            continue

        from_id, to_id = next(iter(source_matches)), next(iter(target_matches))
        if from_id == to_id:
            rejections["self-pair"] += 1
            continue
        if frozenset((from_id, to_id)) in existing_pairs:
            rejections["existing-pair"] += 1
            continue

        relation = _text(edge.get("relation"))
        if not relation:
            rejections["missing-relation"] += 1
            continue
        provenance = _provenance(edge)
        if provenance is None:
            rejections["missing-provenance"] += 1
            continue
        key = (from_id, to_id, relation, tuple(provenance.items()))
        if key in seen:
            rejections["duplicate-proposal"] += 1
            continue
        seen.add(key)
        candidates.append({
            "fromEntityId": from_id,
            "toEntityId": to_id,
            "suggestedRelation": relation,
            "status": "pending-review",
            "ok": None,
            "provenance": {"sourceNodeId": source, "targetNodeId": target, **provenance},
        })

    return {
        "schemaVersion": 1,
        "generator": "graphify",
        "summary": {"edges": len(edges), "queued": len(candidates), "rejected": dict(rejections)},
        "candidates": candidates,
    }
