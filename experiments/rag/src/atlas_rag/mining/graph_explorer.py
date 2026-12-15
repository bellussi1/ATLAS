"""Offline, read-only exploration of the projected acervo graph."""

import json


def render_explorer(payload: dict) -> str:
    """Embed the projection as data, keeping editorial text out of executable markup."""
    data = json.dumps(payload, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    return _PAGE.replace("__ATLAS_GRAPH_DATA__", data.replace("<", r"\u003c"), 1)


_PAGE = r"""<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
  <title>Explorador do acervo · ATLAS</title>
  <style>
    :root {
      --paper: #f8f4ea; --sheet: #fffdf7; --ink: #211e1e; --muted: #60564c;
      --rule: #b2a497; --action: #b81d16; --thread: #234958; --ochre: #edbb5c;
      --print: #211e1e24; --slab: Georgia, serif; --display: Arial, sans-serif;
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--paper); color: var(--ink); font: 1rem/1.5 var(--slab); }
    header, main { width: min(100% - 1.5rem, 76rem); margin-inline: auto; }
    header { margin-block: 1rem; padding: clamp(1rem, 4vw, 2.25rem); border: 2px solid var(--ink);
      background: linear-gradient(90deg, var(--sheet) 0 84%, transparent 96%),
        radial-gradient(circle at 2px 2px, var(--print) 1px, transparent 1.5px) 0 0 / 7px 7px, var(--ochre);
      box-shadow: 3px 3px var(--ink); }
    header p { margin: 0; max-width: 54ch; }
    h1, h2, h3, p { margin-block: 0 .75rem; overflow-wrap: anywhere; }
    h1 { font: 800 clamp(1.85rem, 5vw, 3.4rem)/1 var(--display); letter-spacing: -.04em; margin-block: .35rem .75rem; }
    h2 { font: 700 1.35rem/1.15 var(--slab); }
    h3 { font-size: 1.13rem; }
    .kicker, label, button, select { font: 700 .9rem/1.25 var(--display); }
    .kicker { color: var(--action); letter-spacing: .12em; text-transform: uppercase; }
    main { display: grid; gap: 1rem; padding-bottom: 2rem; }
    .desk { display: grid; grid-template-columns: minmax(0, .72fr) minmax(0, 1.28fr); gap: 1rem; }
    section, aside { min-width: 0; padding: clamp(.8rem, 2vw, 1.5rem); border: 1px solid var(--ink); background: var(--sheet); }
    #community-pane { border-top: .4rem solid var(--ochre); }
    #record-pane { border-top: .4rem solid var(--thread); }
    #path-pane { border-top: .4rem solid var(--action); }
    form { display: flex; flex-wrap: wrap; gap: .5rem; align-items: end; }
    label { display: grid; gap: .35rem; min-width: 0; }
    form label { flex: 1 1 14rem; }
    input, select, button { min-height: 44px; max-width: 100%; border: 1px solid var(--ink); border-radius: 0;
      color: var(--ink); background: var(--sheet); padding: .45rem .65rem; }
    input { font: inherit; width: 100%; }
    select { width: 100%; }
    button, summary { cursor: pointer; overflow-wrap: anywhere; }
    a { color: var(--action); overflow-wrap: anywhere; }
    button:hover, button[aria-current="true"] { background: var(--ochre); }
    form button { color: var(--sheet); background: var(--action); }
    form button:hover { color: var(--ink); background: var(--ochre); }
    :focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
    .meta { margin-block: .5rem; color: var(--muted); }
    .actions { display: flex; gap: .5rem; flex-wrap: wrap; margin: .5rem 0; }
    .catalog, .edges, .matches, .sources { padding: 0; list-style: none; }
    .catalog li, .matches li { border-top: 1px solid var(--rule); padding-block: .25rem; }
    .catalog button, .matches button { border: 0; background: transparent; text-align: left; width: 100%; }
    .catalog button:hover, .catalog button[aria-current="true"], .matches button:hover { background: var(--ochre); }
    .edges li, .path li { min-width: 0; }
    .edges > li { padding-block: .7rem; border-top: 1px solid var(--rule); }
    .edge-title { display: flex; gap: .4rem; align-items: center; flex-wrap: wrap; }
    .edge-title button { text-align: left; }
    .path { padding-inline-start: 1.7rem; border-inline-start: 3px solid var(--thread); }
    .path > li { padding: .65rem .45rem; }
    .sources { margin-block: 0 .5rem; }
    .sources a { display: inline-flex; min-height: 44px; align-items: center; }
    @media (max-width: 44rem) { .desk { grid-template-columns: minmax(0, 1fr); } }
  </style>
</head>
<body>
  <header>
    <p class="kicker">ATLAS · Acervo</p>
    <h1>Explorador do acervo</h1>
    <p id="inventory"></p>
  </header>
  <main>
    <section aria-labelledby="search-title">
      <h2 id="search-title">Busca por nome ou pergunta</h2>
      <form id="search-form">
        <label>O que você quer encontrar?
          <input type="search" id="query" autocomplete="off" aria-describedby="search-help" required>
        </label>
        <button>Buscar</button>
      </form>
      <p class="meta" id="search-help">Digite um nome ou mencione duas entidades para encontrar um caminho.</p>
      <p class="meta" id="search-status" role="status"></p>
      <div id="search-results"></div>
    </section>
    <div class="desk">
      <aside id="community-pane" aria-labelledby="community-title">
        <h2 id="community-title">Comunidades</h2>
        <label>Grupo de entidades conectadas<select id="community"></select></label>
        <p class="meta" id="community-status" role="status"></p>
        <ul class="catalog" id="community-items"></ul>
        <button id="more-nodes" hidden>Mostrar mais entidades</button>
      </aside>
      <section id="record-pane" aria-labelledby="record-title">
        <h2 id="record-title" tabindex="-1">Ficha de relações</h2>
        <p class="meta" id="record-status">Selecione uma entidade para consultar as relações e suas fontes.</p>
        <div class="actions" id="record-actions"></div>
        <ul class="edges" id="neighbors"></ul>
        <button id="more-neighbors" hidden>Mostrar mais relações</button>
      </section>
    </div>
    <section id="path-pane" aria-labelledby="path-title">
      <h2 id="path-title" tabindex="-1">Caminho entre entidades</h2>
      <form id="path-form">
        <label>Origem<select id="origin" required></select></label>
        <label>Destino<select id="destination" required></select></label>
        <button>Traçar caminho</button>
      </form>
      <p class="meta">O caminho usa o menor número de relações. Cada etapa mostra a direção registrada no acervo.</p>
      <p class="meta" id="path-status" role="status"></p>
      <ol id="path" class="path" hidden></ol>
    </section>
  </main>
  <script type="application/json" id="graph-data">__ATLAS_GRAPH_DATA__</script>
  <script>
    'use strict';
    const byId = (id) => document.getElementById(id);
    const {nodes, links} = JSON.parse(byId('graph-data').textContent);
    const records = new Map(nodes.map((node) => [node.id, node]));
    const communities = new Map();
    const adjacency = new Map(nodes.map((node) => [node.id, []]));
    const collator = new Intl.Collator('pt-BR');
    const count = new Intl.NumberFormat('pt-BR');
    const batch = 20;
    let active = null;
    let visibleRecords = 0;
    let visibleEdges = 0;

    const normalized = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ').trim();
    const orderedNodes = [...nodes].sort((a, b) => collator.compare(a.label, b.label) || collator.compare(a.id, b.id));
    const labelCounts = new Map();
    for (const node of orderedNodes) {
      const key = normalized(node.label);
      labelCounts.set(key, (labelCounts.get(key) ?? 0) + 1);
      if (!communities.has(node.community)) communities.set(node.community, []);
      communities.get(node.community).push(node);
    }
    for (const edge of links) {
      adjacency.get(edge.source).push({node: edge.target, edge, forward: true});
      if (edge.target !== edge.source) adjacency.get(edge.target).push({node: edge.source, edge, forward: false});
    }
    for (const edges of adjacency.values()) {
      edges.sort((a, b) => Number(b.forward) - Number(a.forward)
        || collator.compare(records.get(a.node).label, records.get(b.node).label)
        || collator.compare(a.edge.label, b.edge.label));
    }

    function element(tag, content) {
      const item = document.createElement(tag);
      if (content !== undefined) item.textContent = content;
      return item;
    }

    function recordLabel(id) {
      const {label} = records.get(id);
      return labelCounts.get(normalized(label)) > 1 ? `${label} (${id})` : label;
    }

    function action(text, callback) {
      const button = element('button', text);
      button.type = 'button';
      button.addEventListener('click', callback);
      return button;
    }

    function recordButton(id) {
      return action(recordLabel(id), () => openRecord(id));
    }

    function appendBatch(items, list, start, render, more) {
      const added = items.slice(start, start + batch).map(render);
      list.append(...added);
      if (start && added.length) {
        const first = added[0].querySelector('button');
        if (first) first.focus();
      }
      more.hidden = start + added.length >= items.length;
      return start + added.length;
    }

    function showCommunity() {
      const community = Number(byId('community').value);
      const items = communities.get(community) ?? [];
      visibleRecords = appendBatch(items, byId('community-items'), visibleRecords, (node) => {
        const row = element('li');
        const button = recordButton(node.id);
        button.dataset.id = node.id;
        if (node.id === active) button.setAttribute('aria-current', 'true');
        row.append(button);
        return row;
      }, byId('more-nodes'));
      byId('community-status').textContent = `${count.format(visibleRecords)} de ${count.format(items.length)} entidades`;
    }

    function connection(step) {
      const {edge, forward} = step;
      const row = element('li');
      const heading = element('div');
      heading.className = 'edge-title';
      heading.append(recordButton(step.node), element('strong', edge.label));
      row.append(heading, element('p', forward ? 'Relação de saída' : 'Relação de entrada'));
      appendEvidence(row, edge);
      return row;
    }

    function appendEvidence(row, edge) {
      if (edge.context) row.append(element('p', edge.context));
      const sources = element('ul');
      sources.className = 'sources';
      for (const href of new Set(edge.urls)) {
        if (!/^https?:\/\//i.test(href)) continue;
        let url;
        try { url = new URL(href); } catch { continue; }
        const link = element('a', `Fonte: ${url.hostname}${url.pathname === '/' ? '' : url.pathname}`);
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const item = element('li');
        item.append(link);
        sources.append(item);
      }
      if (sources.childElementCount) row.append(sources);
      else row.append(element('p', 'Sem link de fonte neste recorte.'));
    }

    function showNeighbors() {
      const edges = adjacency.get(active);
      visibleEdges = appendBatch(edges, byId('neighbors'), visibleEdges, connection, byId('more-neighbors'));
      const community = records.get(active).community;
      byId('record-status').textContent = edges.length
        ? `Comunidade ${community} · ${count.format(visibleEdges)} de ${count.format(edges.length)} relações`
        : `Comunidade ${community} · Sem relações registradas neste recorte.`;
    }

    function openRecord(id) {
      active = id;
      visibleEdges = 0;
      byId('neighbors').replaceChildren();
      byId('record-title').textContent = recordLabel(id);
      byId('record-actions').replaceChildren(
        action('Usar como origem', () => selectEndpoint('origin')),
        action('Usar como destino', () => selectEndpoint('destination')),
      );
      for (const button of byId('community-items').querySelectorAll('button')) {
        if (button.dataset.id === id) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      }
      showNeighbors();
      byId('record-title').focus();
    }

    function selectEndpoint(endpoint) {
      byId(endpoint).value = active;
      byId('path').replaceChildren();
      byId('path').hidden = true;
      byId('path-status').textContent = '';
      const next = endpoint === 'origin' ? 'destination' : 'origin';
      byId(next).focus();
    }

    function shortestPath(origin, destination) {
      const queue = [origin];
      const previous = new Map([[origin, null]]);
      for (let index = 0; index < queue.length && !previous.has(destination); index += 1) {
        const from = queue[index];
        for (const step of adjacency.get(from)) {
          if (previous.has(step.node)) continue;
          previous.set(step.node, {from, step});
          queue.push(step.node);
        }
      }
      if (!previous.has(destination)) return null;
      const path = [];
      for (let cursor = destination; cursor !== origin;) {
        const {from, step} = previous.get(cursor);
        path.push(step);
        cursor = from;
      }
      return path.reverse();
    }

    function showPath() {
      const origin = byId('origin').value;
      const destination = byId('destination').value;
      const path = shortestPath(origin, destination);
      const list = byId('path');
      list.replaceChildren(...(path ?? []).map(pathStep));
      list.hidden = !path?.length;
      const endpoints = `${recordLabel(origin)} até ${recordLabel(destination)}`;
      byId('path-status').textContent = path === null ? `Sem caminho entre ${recordLabel(origin)} e ${recordLabel(destination)}.`
        : path.length ? `${endpoints} · ${path.length} ${path.length === 1 ? 'relação' : 'relações'}`
        : 'A origem e o destino são a mesma entidade.';
    }

    function pathStep({edge, forward}) {
      const row = element('li');
      const heading = element('div');
      heading.className = 'edge-title';
      heading.append(element('span', 'De'), recordButton(edge.source), element('span', 'para'),
        recordButton(edge.target), element('strong', edge.label));
      row.append(heading);
      if (!forward) row.append(element('p', 'Percorrida do destino para a origem.'));
      appendEvidence(row, edge);
      return row;
    }

    const names = orderedNodes.flatMap((node) => [...new Set([node.label, ...node.aliases].map(normalized))]
      .filter(Boolean).map((name) => ({name, id: node.id})));

    function matchedNames(query) {
      const padded = ` ${query} `;
      const mentions = names.flatMap(({name, id}) => {
        const position = padded.indexOf(` ${name} `);
        return position < 0 ? [] : [{name, id, position}];
      });
      mentions.sort((a, b) => a.position - b.position || b.name.length - a.name.length);
      const groups = [];
      for (const mention of mentions) {
        const last = groups.at(-1);
        if (last?.position === mention.position && last.name === mention.name) last.ids.add(mention.id);
        else if (!last || mention.position >= last.position + last.name.length) {
          groups.push({...mention, ids: new Set([mention.id])});
        }
      }
      return groups;
    }

    byId('search-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const query = normalized(byId('query').value);
      const mentions = query ? matchedNames(query) : [];
      const candidates = new Set(mentions.flatMap(({ids}) => [...ids]));
      if (query && !candidates.size) {
        for (const {name, id} of names) if (name.includes(query)) candidates.add(id);
      }
      const output = byId('search-results');
      output.replaceChildren();
      const endpoints = [...candidates];
      if (endpoints.length === 2 && mentions.length >= 2 && mentions.every(({ids}) => ids.size === 1)) {
        output.append(action(`Ver caminho de ${recordLabel(endpoints[0])} até ${recordLabel(endpoints[1])}`, () => {
          byId('origin').value = endpoints[0];
          byId('destination').value = endpoints[1];
          showPath();
          byId('path-title').focus();
        }));
      }
      const list = element('ul');
      list.className = 'matches';
      const more = element('button', 'Mostrar mais resultados');
      more.type = 'button';
      let visible = 0;
      const showMatches = () => {
        visible = appendBatch(endpoints, list, visible, (id) => {
          const item = element('li');
          item.append(recordButton(id));
          return item;
        }, more);
        byId('search-status').textContent = endpoints.length
          ? `${count.format(visible)} de ${count.format(endpoints.length)} entidades encontradas`
          : 'Nenhum nome encontrado. Tente outro nome ou use o índice de comunidades.';
      };
      more.addEventListener('click', showMatches);
      output.append(list, more);
      showMatches();
    });

    byId('inventory').textContent = `${count.format(nodes.length)} entidades · ${count.format(links.length)} relações · ${count.format(communities.size)} comunidades`;
    byId('community').append(...[...communities].sort(([a], [b]) => a - b).map(([id, items]) =>
      new Option(`Comunidade ${id} (${count.format(items.length)})`, id)));
    for (const id of ['origin', 'destination']) {
      byId(id).append(new Option('Selecione uma entidade', ''), ...orderedNodes.map(({id}) => new Option(recordLabel(id), id)));
      byId(id).addEventListener('change', () => {
        byId('path').replaceChildren();
        byId('path').hidden = true;
        byId('path-status').textContent = '';
      });
    }
    byId('community').addEventListener('change', () => {
      visibleRecords = 0;
      byId('community-items').replaceChildren();
      showCommunity();
    });
    byId('more-nodes').addEventListener('click', showCommunity);
    byId('more-neighbors').addEventListener('click', showNeighbors);
    byId('path-form').addEventListener('submit', (event) => {
      event.preventDefault();
      showPath();
    });
    byId('community').disabled = !communities.size;
    byId('path-form').querySelectorAll('select, button').forEach((control) => { control.disabled = !nodes.length; });
    showCommunity();
  </script>
</body>
</html>
"""
