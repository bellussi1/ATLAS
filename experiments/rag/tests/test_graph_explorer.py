import json
from html.parser import HTMLParser

from atlas_rag.mining.graph_explorer import render_explorer


class ScriptReader(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.inside_script = False

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            self.scripts.append({"attrs": dict(attrs), "text": ""})
            self.inside_script = True

    def handle_data(self, data):
        if self.inside_script:
            self.scripts[-1]["text"] += data

    def handle_endtag(self, tag):
        if tag == "script":
            self.inside_script = False


def test_render_explorer_preserves_payload_and_contains_injected_markup():
    text = 'Constituição </sCrIpT><script src="https://example.com/injected"></script>'
    payload = {
        "nodes": [{"id": "a", "label": text, "aliases": ["Ação"], "community": 1}],
        "links": [{"source": "a", "target": "a", "label": "exemplo", "context": text, "urls": []}],
    }
    reader = ScriptReader()
    reader.feed(render_explorer(payload))

    data, application = reader.scripts
    assert data["attrs"] == {"id": "graph-data", "type": "application/json"}
    assert json.loads(data["text"]) == payload
    assert "<" not in data["text"]
    assert "src" not in application["attrs"]


def test_render_explorer_embeds_empty_graph():
    reader = ScriptReader()
    reader.feed(render_explorer({"nodes": [], "links": []}))

    assert json.loads(reader.scripts[0]["text"]) == {"nodes": [], "links": []}
