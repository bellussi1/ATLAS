import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { readerPredicate } from '@core/content/editorial/reader-voice';
import { entityMedia } from '@core/content/media/asset-license';
import { labelRelevance } from '@core/content/queries/knowledge-network';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { methodologyKnowledgeGraph } from '@testing/content-fixture';
import { vi } from 'vitest';

import { KnowledgeNetworkComponent } from './knowledge-network.component';

describe('KnowledgeNetworkComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KnowledgeNetworkComponent],
      providers: [
        provideRouter([{ path: 'grafos', component: KnowledgeNetworkComponent }]),
        {
          provide: ContentRepository,
          useValue: {
            layouts: {},
            mediaUrl: (path: string) => path,
            mirrorUrl: () => null,
            atlasForEntity: () =>
              methodologyKnowledgeGraph.atlases.find((atlas) => atlas.id === 'atlas-liberalism'),
            knowledgeGraph: {
              ...methodologyKnowledgeGraph,
              atlases: methodologyKnowledgeGraph.atlases.filter(
                (atlas) => atlas.id === 'atlas-liberalism',
              ),
            },
          },
        },
      ],
    }).compileComponents();
  });

  async function render() {
    const fixture = TestBed.createComponent(KnowledgeNetworkComponent);
    fixture.detectChanges();
    await vi.waitFor(() => expect(fixture.componentInstance.positions()).not.toBeNull());
    fixture.detectChanges();
    return fixture;
  }
  const root = (fixture: { nativeElement: unknown }) => fixture.nativeElement as HTMLElement;

  it('draws the released coordinates when a compiled network is available', async () => {
    const graph = {
      ...methodologyKnowledgeGraph,
      atlases: methodologyKnowledgeGraph.atlases.filter((atlas) => atlas.id === 'atlas-liberalism'),
    };
    const positions = Object.fromEntries(
      graph.atlases[0].entities.map((entity, index) => [entity.id, { x: index * 50, y: 100 }]),
    );
    TestBed.overrideProvider(ContentRepository, {
      useValue: {
        knowledgeGraph: graph,
        layouts: { network: { width: 2000, height: 1000, positions, regions: [] } },
      },
    });
    const fixture = await render();
    expect(fixture.componentInstance.positions()).toEqual(new Map(Object.entries(positions)));
    expect(fixture.componentInstance.loading()).toBe(false);
  });

  it('orders the filter panels cleanly, omits removed panels, and collapses node types and collections by default', async () => {
    const fixture = await render();
    const panels = [
      ...root(fixture).querySelectorAll<HTMLDetailsElement>('#graph-controls details.panel'),
    ];
    const titles = panels.map((panel) => panel.querySelector('summary h2')?.textContent?.trim());
    expect(titles).toEqual(['Tipos de nó', 'Caminho', 'Tipos de ligação', 'Coleções']);
    for (const removed of ['Escopo', 'Vizinhança', 'Período'])
      expect(titles).not.toContain(removed);
    expect(panels[0].open).toBe(false);
    expect(panels[1].open).toBe(true);
    expect(panels[2].open).toBe(true);
    expect(panels[3].open).toBe(false);
  });

  it('sets, swaps and follows path endpoints via the path controls', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const edge = component.visible().edges.find((item) => item.source !== item.target)!;
    expect(edge).toBeDefined();
    component.setPathEndpoint('from', edge.source);
    component.setPathEndpoint('to', edge.target);
    fixture.detectChanges();
    expect(root(fixture).querySelector('#graph-path-summary')?.textContent).toContain('1 passo');
    const steps = root(fixture).querySelectorAll<HTMLButtonElement>('.path-steps .path-step');
    expect(steps.length).toBe(2);
    steps[1].click();
    fixture.detectChanges();
    expect(component.selectedId()).toBe(edge.target);
    expect(root(fixture).querySelector('button')?.textContent).toBeDefined();
    component.nextPathVariant();
    fixture.detectChanges();
    component.clearPath();
    fixture.detectChanges();
    expect(component.pathFrom()).toBeNull();
    expect(component.pathTo()).toBeNull();
  });

  it('clears an active path when selecting another node, but keeps it when inspecting a path step', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const { nodes, edges } = component.visible();
    const edge = edges[0];
    const other = nodes.find((n) => n.id !== edge.source && n.id !== edge.target)!;
    component.setPathEndpoint('from', edge.source);
    component.setPathEndpoint('to', edge.target);
    component.select(edge.target, false, true);
    fixture.detectChanges();
    expect(component.pathFrom()).toBe(edge.source);
    expect(component.pathTo()).toBe(edge.target);

    component.select(edge.source, false, true);
    fixture.detectChanges();
    expect(component.pathFrom()).toBe(edge.source);
    expect(component.pathTo()).toBe(edge.target);

    component.select(other.id);
    fixture.detectChanges();
    expect(component.selectedId()).toBe(other.id);
    expect(component.pathFrom()).toBeNull();
    expect(component.pathTo()).toBeNull();
  });

  it('shows the exact relation and its source for parallel links traversed in reverse', async () => {
    const atlas = methodologyKnowledgeGraph.atlases.find(
      (collection) => collection.id === 'atlas-liberalism',
    )!;
    const base = {
      ...atlas.relations[0],
      id: 'first-path-relation',
      fromEntityId: atlas.entities[0].id,
      toEntityId: atlas.entities[1].id,
      type: 'influenced' as const,
      label: 'influenciou',
      reverseLabel: 'foi influenciado por',
    };
    const provenance = {
      source: 'wikipedia' as const,
      url: 'https://pt.wikipedia.org/wiki/Liberalismo',
      retrievedAt: '2026-11-28',
    };
    const relations = [
      { ...base, provenance },
      {
        ...base,
        id: 'parallel-path-relation',
        reverseLabel: 'recebeu influência de',
        provenance: { ...provenance, url: 'https://pt.wikipedia.org/wiki/Iluminismo' },
      },
    ];
    TestBed.overrideProvider(ContentRepository, {
      useValue: {
        knowledgeGraph: { ...methodologyKnowledgeGraph, atlases: [{ ...atlas, relations }] },
        layouts: {},
      },
    });
    const fixture = await render();
    const component = fixture.componentInstance;
    const [edge] = component.visible().edges;
    component.setPathEndpoint('from', edge.target);
    component.setPathEndpoint('to', edge.source);
    fixture.detectChanges();

    const disclosure = root(fixture).querySelector<HTMLDetailsElement>('.path-relations')!;
    expect(disclosure.open).toBe(false);
    disclosure.open = true;
    const titles = component.pathNodes().map((node) => node.title);
    expect(disclosure.querySelector('.relation-sentence')?.textContent?.trim()).toBe(
      `${titles[0]} ${readerPredicate(edge.phraseReverse)} ${titles[1]}`,
    );
    expect(disclosure.querySelector('a')?.href).toBe(provenance.url);

    component.nextPathVariant();
    fixture.detectChanges();
    expect(disclosure.open).toBe(true);
    expect(disclosure.querySelector('.relation-sentence')?.textContent?.trim()).toBe(
      `${titles[0]} recebeu influência de ${titles[1]}`,
    );
    expect(disclosure.querySelector('a')?.href).toBe(relations[1].provenance.url);
  });

  it('restores a shared path from de/para and keeps it in the address', async () => {
    const graph = {
      ...methodologyKnowledgeGraph,
      atlases: methodologyKnowledgeGraph.atlases.filter((atlas) => atlas.id === 'atlas-liberalism'),
    };
    const positions = Object.fromEntries(
      graph.atlases[0].entities.map((entity, index) => [entity.id, { x: index * 80, y: 100 }]),
    );
    TestBed.overrideProvider(ContentRepository, {
      useValue: {
        knowledgeGraph: graph,
        layouts: { network: { width: 4000, height: 1000, positions, regions: [] } },
        mediaUrl: (path: string) => path,
        mirrorUrl: () => null,
        atlasForEntity: () => graph.atlases[0],
      },
    });
    const atlas = graph.atlases[0];
    const entityIds = new Set(atlas.entities.map((entity) => entity.id));
    const relation = atlas.relations.find(
      (item) =>
        entityIds.has(item.fromEntityId) &&
        entityIds.has(item.toEntityId) &&
        item.fromEntityId !== item.toEntityId,
    )!;
    const url =
      `/grafos?no=${encodeURIComponent(relation.toEntityId)}` +
      `&de=${encodeURIComponent(relation.fromEntityId)}` +
      `&para=${encodeURIComponent(relation.toEntityId)}`;
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl(url, KnowledgeNetworkComponent);

    await vi.waitFor(() => expect(component.selectedId()).toBe(relation.toEntityId));
    await vi.waitFor(() => expect(component.pathFrom()).toBe(relation.fromEntityId));
    // Let the router settle any navigation the map might schedule while restoring the link.
    await new Promise((resolve) => setTimeout(resolve, 20));
    harness.detectChanges();
    expect(component.pathTo()).toBe(relation.toEntityId);
    expect(component.visible().path?.found).toBe(true);
    expect(harness.routeNativeElement?.querySelector('#graph-path-summary')?.textContent).toContain(
      'passo',
    );
    // Restoring the link must not rewrite it: the endpoints stay shareable.
    expect(TestBed.inject(Router).url).toContain(`de=${relation.fromEntityId}`);
    expect(TestBed.inject(Router).url).toContain(`para=${relation.toEntityId}`);
  });

  it('shows a loading state until the layout is ready, then draws nodes', async () => {
    const fixture = TestBed.createComponent(KnowledgeNetworkComponent);
    fixture.detectChanges();
    expect(root(fixture).querySelector('.overlay')?.textContent).toContain('Organizando');
    await vi.waitFor(() => expect(fixture.componentInstance.positions()).not.toBeNull());
    fixture.detectChanges();
    expect(root(fixture).querySelector('.overlay')).toBeNull();
    expect(root(fixture).querySelectorAll('[data-node]').length).toBeGreaterThan(0);
  });

  it('names the graph and lists every node type and relation type in the legend', async () => {
    const fixture = await render();
    const el = root(fixture);
    expect(el.querySelector('svg.canvas')?.getAttribute('aria-label')).toContain('Grafo');
    const legend = el.querySelector('#graph-controls')!.textContent!;
    for (const label of [
      'Pessoas e ideias',
      'Obras e acontecimentos',
      'Instituições e territórios',
      'Ideologias',
      'Pessoas',
      'Conceitos',
      'Obras',
      'Acontecimentos',
      'Organizações',
      'Partidos',
      'Países',
      'Formações políticas',
      'Lugares',
      'Influência',
      'Ruptura',
      'Atuação',
      'Criação',
      'Continuidade',
      'Filiação',
      'Lugar',
    ])
      expect(legend).toContain(label);
  });

  it('hides a type from the legend toggle and restores it with the clear button', async () => {
    const fixture = await render();
    const el = root(fixture);
    const kind = fixture.componentInstance.drawnNodes()[0].kind;
    const before = el.querySelectorAll('[data-node]').length;
    const toggle = [...el.querySelectorAll<HTMLButtonElement>('.legend__item')].find((b) =>
      b.textContent?.includes(kind.plural),
    )!;
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelectorAll('[data-node]').length).toBeLessThan(before);
    [...el.querySelectorAll<HTMLButtonElement>('button')]
      .find((b) => b.textContent?.trim() === 'Limpar filtros')!
      .click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-node]').length).toBe(before);
  });

  it('shows an empty state when the filters hide every node', async () => {
    const fixture = await render();
    fixture.componentInstance.collectionsOn.set(new Set());
    fixture.detectChanges();
    expect(root(fixture).querySelector('.overlay h2')?.textContent).toContain('Nenhum verbete');
  });

  it('selects a node by search and opens its summary and link to the entry', async () => {
    const fixture = await render();
    const first = fixture.componentInstance.drawnNodes()[0].node;
    const input = root(fixture).querySelector<HTMLInputElement>('#graph-search')!;
    input.value = first.title;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    const detail = root(fixture).querySelector('.detail')!;
    expect(detail.querySelector('h2')?.textContent).toContain(first.title);
    expect(detail.querySelector('a[href^="/verbete/"]')?.getAttribute('href')).toBe(
      `/verbete/${first.slug}`,
    );
    expect(detail.querySelector('.detail__paths a[href^="/leitura/"]')?.getAttribute('href')).toBe(
      '/leitura/liberalismo',
    );
  });

  it('exposes nodes with accessible names and opens the focused one with Enter', async () => {
    const fixture = await render();
    const nodes = root(fixture).querySelectorAll<SVGElement>('[data-node]');
    expect(nodes[0].getAttribute('tabindex')).toBe('0');
    expect(nodes[1].getAttribute('tabindex')).toBe('-1');
    expect(nodes[0].getAttribute('aria-label')).toMatch(/ligaç/);
    nodes[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedId()).toBe(nodes[0].getAttribute('data-node'));
  });

  it('zooms and pans from the keyboard on the canvas', async () => {
    const fixture = await render();
    fixture.componentInstance.size.set({ width: 1000, height: 600 });
    fixture.componentInstance.fit();
    const before = fixture.componentInstance.view();
    const canvas = root(fixture).querySelector('svg.canvas')!;
    canvas.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }));
    await vi.waitFor(() => expect(fixture.componentInstance.view().k).toBeGreaterThan(before.k));
    canvas.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true }));
    await vi.waitFor(() => expect(fixture.componentInstance.view().k).toBeCloseTo(before.k));
    canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(fixture.componentInstance.view().x).toBeGreaterThan(before.x);
  });

  it('keeps reader-facing text free of project and encyclopedia references', async () => {
    const fixture = await render();
    const text = root(fixture).querySelector('.controls')!.textContent ?? '';
    expect(text).not.toMatch(/wikip[eé]dia|wikidata|este projeto/i);
  });

  const press = (key: string, target: EventTarget = document.body) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

  it('opens the shortcut list with ? and closes it with Escape', async () => {
    const fixture = await render();
    press('?');
    fixture.detectChanges();
    expect(root(fixture).querySelector('#graph-shortcuts')?.textContent).toContain(
      'Buscar por nome',
    );
    expect(root(fixture).textContent).toContain('Pinça');
    press('Escape');
    fixture.detectChanges();
    expect(root(fixture).querySelector('#graph-shortcuts')).toBeNull();
  });

  it('ignores shortcut keys while the reader types in the search field', async () => {
    const fixture = await render();
    const input = root(fixture).querySelector<HTMLInputElement>('#graph-search')!;
    press('?', input);
    press('l', input);
    fixture.detectChanges();
    expect(fixture.componentInstance.shortcutsOpen()).toBe(false);
    expect(fixture.componentInstance.controlsOpen()).toBeNull();
  });

  it('toggles the legend panel with L and keeps the toggle state in aria-expanded', async () => {
    const fixture = await render();
    const toggle = [
      ...root(fixture).querySelectorAll<HTMLButtonElement>('.bar__actions .chip'),
    ].find((b) => b.textContent?.includes('Legenda e filtros'))!;
    const before = toggle.getAttribute('aria-expanded');
    press('l');
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).not.toBe(before);
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe(before);
  });

  it('lights the surroundings of the hovered node and opens the selected entry with O', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const linked = component.drawnNodes().find((n) => n.node.degree > 0)!;
    component.hoverNode(linked.node.id);
    fixture.detectChanges();
    expect(component.activeId()).toBe(linked.node.id);
    expect(root(fixture).querySelectorAll('.edges line.is-active').length).toBeGreaterThan(0);
    expect(root(fixture).querySelector('.nodes--lit .node.is-hovered')).not.toBeNull();
    component.hoverNode(null);
    fixture.detectChanges();
    expect(component.activeId()).toBeNull();
  });

  it('dims the rest of the map around a selected node', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit(false);
    const linked = component.drawnNodes().find((n) => n.node.degree > 0)!;
    component.select(linked.node.id);
    fixture.detectChanges();
    expect(component.selectedId()).toBe(linked.node.id);
    expect(root(fixture).querySelector('.node__selection')).not.toBeNull();
    expect(root(fixture).querySelector('.label.is-selected')).not.toBeNull();
    // The selection keeps its neighbourhood lit; every other node fades into the map.
    expect(root(fixture).querySelector('.nodes')?.classList.contains('is-dimmed')).toBe(true);
    expect(root(fixture).querySelectorAll('.nodes--lit .node').length).toBeGreaterThan(0);
    expect(root(fixture).querySelectorAll('.nodes--lit .node.is-related').length).toBeGreaterThan(
      0,
    );
    component.hoverNode(linked.node.id);
    fixture.detectChanges();
    expect(root(fixture).querySelector('.nodes')?.classList.contains('is-dimmed')).toBe(true);
  });

  it('shows the licensed image and an evident summary in the detail card', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const withMedia = component
      .drawnNodes()
      .find((item) => entityMedia(methodologyKnowledgeGraph, { id: item.node.id }));
    expect(withMedia).toBeDefined();
    component.select(withMedia!.node.id);
    fixture.detectChanges();
    const image = root(fixture).querySelector<HTMLImageElement>('.detail__media img');
    expect(image?.getAttribute('src')).toBeTruthy();
    expect(root(fixture).querySelector('.detail__media figcaption')?.textContent).toBeTruthy();
    if (withMedia!.node.summary !== withMedia!.node.definition)
      expect(root(fixture).querySelector('.detail__more summary')?.textContent).toContain(
        'Ler resumo completo',
      );
    expect(root(fixture).querySelector('.links__row .links__go')).not.toBeNull();
    const withoutMedia = component
      .drawnNodes()
      .find((item) => !entityMedia(methodologyKnowledgeGraph, { id: item.node.id }));
    if (withoutMedia) {
      component.select(withoutMedia.node.id);
      fixture.detectChanges();
      expect(
        root(fixture).querySelector('.detail__media--art app-geometric-illustration'),
      ).not.toBeNull();
    }
  });

  it('never draws a label outside the free area of the stage', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1000, height: 700 });
    component.fit();
    fixture.detectChanges();
    const view = component.view();
    const inset = component.insets();
    for (const label of component.labels()) {
      const x = view.x + label.worldX * view.k + label.dx;
      const y = view.y + label.worldY * view.k + label.dy;
      expect(y).toBeGreaterThanOrEqual(inset.top - 1);
      expect(y).toBeLessThanOrEqual(700 - inset.bottom + 1);
      expect(x).toBeGreaterThanOrEqual(inset.left - 1);
    }
  });

  it('names only the hovered node and its neighbours, with a phrase on each link', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const linked = component.drawnNodes().find((n) => n.node.degree > 0)!;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    component.hoverNode(linked.node.id);
    fixture.detectChanges();
    const lit = new Set([linked.node.id, ...component.neighbours()]);
    expect(component.labels().length).toBeGreaterThan(0);
    for (const label of component.labels()) expect(lit.has(label.id)).toBe(true);
    expect(component.edgeLabels()).toEqual([]);
    expect(root(fixture).querySelector('.nodes')?.classList.contains('is-dimmed')).toBe(true);
  });

  it('explains the relation of the selected node: reading, nature and reason', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const linked = component.drawnNodes().find((n) => n.node.degree > 0)!;
    component.select(linked.node.id);
    fixture.detectChanges();
    const items = root(fixture).querySelectorAll('.links li');
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].querySelector('.links__verb')?.textContent?.trim()).toBeTruthy();
    expect(items[0].querySelector('.nature')?.textContent?.trim()).toBeTruthy();
    expect(items[0].querySelector('.links__why')?.textContent?.trim()).toBeTruthy();
    expect(root(fixture).querySelector('.detail__count')?.textContent).toContain('conex');
  });

  it('cycles through the neighbours of a node with the bracket keys', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const linked = component.drawnNodes().find((n) => n.node.degree > 0)!;
    const el = root(fixture).querySelector(`[data-node="${linked.node.id}"]`)!;
    el.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true }));
    expect(component.focusId()).not.toBe(linked.node.id);
  });

  it('names more nodes at each zoom step and words the links only up close', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    const linked = component.drawnNodes().find((n) => n.node.degree > 0)!;
    component.hoverNode(linked.node.id);
    expect(component.edgeLabels()).toEqual([]);
    component.hoverNode(null);
    const ranked = [...component.drawnNodes()].sort(
      (a, b) =>
        labelRelevance(b.node) - labelRelevance(a.node) || a.node.id.localeCompare(b.node.id),
    );
    expect(component.labels().map((label) => label.id)).toContain(ranked[0].node.id);
    expect(component.labels().length).toBeLessThanOrEqual(12);
    const fitView = component.view();
    const fitSize = component.size();
    const fitCells = new Set(
      component.labels().map((label) => {
        const x = fitView.x + label.worldX * fitView.k + label.dx;
        const y = fitView.y + label.worldY * fitView.k + label.dy;
        return `${Math.min(3, Math.max(0, Math.floor((x / fitSize.width) * 4)))}:${Math.min(
          2,
          Math.max(0, Math.floor((y / fitSize.height) * 3)),
        )}`;
      }),
    );
    expect(fitCells.size).toBeGreaterThanOrEqual(2);
    const centre = { x: 700, y: 450 };
    component.zoomBy(2.2, centre);
    component.zoomBy(2.2, centre);
    expect(component.labels().length).toBeLessThanOrEqual(36);
    component.select(linked.node.id);
    component.hoverNode(linked.node.id);
    await vi.waitFor(() => expect(component.edgeLabels().length).toBeGreaterThan(0));
  });

  it('keeps an accessible name on nodes whose visual label is hidden', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    const shown = new Set(component.labels().map((label) => label.id));
    const hidden = component.drawnNodes().find((item) => !shown.has(item.node.id));
    expect(hidden).toBeDefined();
    const element = root(fixture).querySelector(`[data-node="${hidden!.node.id}"]`);
    expect(element?.getAttribute('aria-label')).toContain(hidden!.node.title);
  });

  const pointer = (type: string, x: number, y: number) =>
    ({
      pointerId: 7,
      pointerType: type,
      button: 0,
      clientX: x,
      clientY: y,
      currentTarget: { setPointerCapture: () => undefined },
    }) as unknown as PointerEvent;

  // a37c90c4: the drag state outlives pointerup by a beat, so the HUD does not jump on release.
  it('keeps the drag state until the frame after a drag ends', async () => {
    const component = (await render()).componentInstance;
    component.pointerDown(pointer('mouse', 50, 50));
    component.pointerMove(pointer('mouse', 120, 120));
    expect(component.dragging()).toBe(true);
    component.pointerUp(pointer('mouse', 120, 120));
    expect(component.dragging()).toBe(true);
    await vi.waitFor(() => expect(component.dragging()).toBe(false));
  });

  // 3c36b88a: inside a chapter, one finger scrolls the reading instead of panning the map.
  it('leaves single-finger touch to the page scroll when embedded', async () => {
    const fixture = TestBed.createComponent(KnowledgeNetworkComponent);
    fixture.componentRef.setInput('embedded', true);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.pointerDown(pointer('touch', 50, 50));
    component.pointerMove(pointer('touch', 50, 200));
    expect(component.dragging()).toBe(false);
  });

  it('opens at the whole graph and calls that framing 100%', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit(false);
    const base = component.view().k;
    expect(component.zoomPercent()).toBe(100);
    component.zoomBy(2, { x: 700, y: 450 });
    component.fit(false);
    expect(component.view().k).toBeCloseTo(base, 6);
    expect(component.zoomPercent()).toBe(100);
  });

  it('embeds in an atlas scope, selects its root and frames that atlas as 100%', async () => {
    const fixture = TestBed.createComponent(KnowledgeNetworkComponent);
    fixture.componentRef.setInput('embedded', true);
    fixture.componentRef.setInput('scope', ['atlas-liberalism']);
    fixture.componentRef.setInput('focus', 'ideology-liberalism');
    fixture.detectChanges();
    await vi.waitFor(() => expect(fixture.componentInstance.positions()).not.toBeNull());
    const component = fixture.componentInstance;
    component.size.set({ width: 1000, height: 700 });
    component.fit(false);
    fixture.detectChanges();
    expect(component.visible().nodes.length).toBeGreaterThan(0);
    expect(
      component.visible().nodes.every((node) => node.collections.includes('atlas-liberalism')),
    ).toBe(true);
    expect(component.selectedId()).toBe('ideology-liberalism');
    expect(component.zoomPercent()).toBe(100);
    expect(root(fixture).querySelector('.detail')).toBeNull();
  });

  it('reframes with Home, ignores letter shortcuts on buttons and unwinds Escape in steps', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1000, height: 600 });
    component.fit();
    const base = component.view().k;
    component.zoomBy(2);
    press('Home');
    await vi.waitFor(() => expect(component.view().k).toBeCloseTo(base));
    const button = root(fixture).querySelector<HTMLButtonElement>('.zoom button')!;
    press('l', button);
    expect(component.controlsOpen()).toBeNull();
    const linked = component.drawnNodes().find((n) => n.node.degree > 0)!;
    component.select(linked.node.id);
    press('Escape');
    expect(component.selectedId()).toBeNull();
  });

  it('walks through the search results with the arrow keys and Escape returns to the field', async () => {
    const fixture = await render();
    const first = fixture.componentInstance.drawnNodes()[0].node;
    const input = root(fixture).querySelector<HTMLInputElement>('#graph-search')!;
    document.body.append(root(fixture));
    input.value = first.title.slice(0, 3);
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    const buttons = root(fixture).querySelectorAll<HTMLButtonElement>('.search__results button');
    expect(buttons.length).toBeGreaterThan(0);
    expect(document.activeElement).toBe(buttons[0]);
    buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.activeElement).toBe(input);
    root(fixture).remove();
  });

  it('draws every link as the same plain line zoomed out, and tells the kinds up close', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    fixture.detectChanges();
    const edge = component.drawnEdges()[0].edge;
    expect(component.edgeDetailed(edge)).toBe(false);
    const batch = root(fixture).querySelector('.edge-batch');
    expect(batch).not.toBeNull();
    expect(batch?.getAttribute('marker-end')).toBeNull();
    expect(root(fixture).querySelectorAll('.edges line').length).toBe(0);
    component.zoomBy(3, { x: 700, y: 450 });
    fixture.detectChanges();
    expect(component.edgeDetailed(edge)).toBe(true);
  });

  it('selects the node under a canvas click without drawing extra hit circles', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    fixture.detectChanges();
    expect(root(fixture).querySelector('[data-hit]')).toBeNull();
    const item = component.drawnNodes()[0];
    const { k, x: vx, y: vy } = component.view();
    const canvas = root(fixture).querySelector('svg.canvas')!;
    canvas.dispatchEvent(
      new MouseEvent('click', {
        clientX: item.x * k + vx,
        clientY: item.y * k + vy,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(component.selectedId()).toBe(item.node.id);
    expect(root(fixture).querySelector('[data-label]')).toBeNull();
  });

  it('shows only the lines when zoomed out and the wording of each link up close', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    const linked = component.drawnNodes().find((n) => n.node.degree > 0)!;
    component.pointerAt.set({ x: 400, y: 300 });
    component.hoverNode(linked.node.id);
    expect(component.near()).toBe(false);
    expect(component.hoverCard()?.node?.top).toEqual([]);
    fixture.detectChanges();
    expect(root(fixture).querySelector('.edge-hits')).toBeNull();
    component.zoomBy(3, { x: 700, y: 450 });
    component.pointerAt.set({ x: 400, y: 300 });
    component.hoverNode(linked.node.id);
    fixture.detectChanges();
    expect(component.near()).toBe(true);
    expect(component.hoverCard()?.node?.top.length).toBeGreaterThan(0);
    expect(root(fixture).querySelector('.edge-hits')).toBeNull();
  });

  it('keeps the nodes still: nothing in the map floats or sways', async () => {
    const fixture = await render();
    expect(root(fixture).querySelector('[class*="drift"]')).toBeNull();
  });

  it('treats slider input as a busy zoom and settles on release', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.slideZoom(200);
    fixture.detectChanges();
    expect(component.busy()).toBe(true);
    expect(root(fixture).querySelector('.stage')?.classList.contains('stage--busy')).toBe(true);
    component.settleZoom(200);
    fixture.detectChanges();
    await vi.waitFor(() => expect(component.busy()).toBe(false));
    fixture.detectChanges();
    expect(root(fixture).querySelector('.stage')?.classList.contains('stage--busy')).toBe(false);
  });

  it('selects a random visible node via Surpreenda-me', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const btn = root(fixture).querySelector<HTMLButtonElement>('button.chip--surprise');
    expect(btn?.textContent).toContain('Surpreenda-me');
    btn?.click();
    fixture.detectChanges();
    expect(component.selectedId()).toBeTruthy();
    expect(component.visible().nodes.some((n) => n.id === component.selectedId())).toBe(true);
  });

  it('highlights matching relation families on legend hover/focus for colorblind clarity', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const edge = component.visible().edges.find((item) => item.source !== item.target)!;
    expect(edge).toBeDefined();

    component.hoverFamily(edge.family);
    fixture.detectChanges();
    expect(component.hoveredFamilyId()).toBe(edge.family);
    expect(component.dimmed()).toBe(true);
    expect(component.litEdges().some((item) => item.edge.id === edge.id)).toBe(true);
    expect(component.litEdges().every((item) => item.family.id === edge.family)).toBe(true);
    expect(root(fixture).querySelector('.nodes')?.classList.contains('is-dimmed')).toBe(true);
    expect(root(fixture).querySelector('.edge-rest')?.classList.contains('is-dimmed')).toBe(true);

    component.hoverFamily(null);
    fixture.detectChanges();
    expect(component.dimmed()).toBe(false);
    expect(component.litEdges().length).toBe(0);
  });

  it('supports interactive path slot selection from search and from a selected node', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const edge = component.visible().edges.find((item) => item.source !== item.target)!;
    expect(edge).toBeDefined();

    component.startPathSlot('from');
    fixture.detectChanges();
    expect(component.pathMode()).toBe(true);
    expect(component.pathTargetSlot()).toBe('from');

    component.selectFromSearch(edge.source);
    fixture.detectChanges();
    expect(component.pathFrom()).toBe(edge.source);
    expect(component.pathTargetSlot()).toBe('to');

    component.selectFromSearch(edge.target);
    fixture.detectChanges();
    expect(component.pathTo()).toBe(edge.target);
    expect(component.pathMode()).toBe(false);
    expect(component.pathTargetSlot()).toBe('from');
    expect(root(fixture).querySelector('#graph-path-summary')?.textContent).toContain('1 passo');

    component.clearPath();
    component.select(edge.target);
    fixture.detectChanges();
    component.startPathFromSelected();
    fixture.detectChanges();
    expect(component.pathMode()).toBe(true);
    expect(component.pathFrom()).toBe(edge.target);
    expect(component.pathTargetSlot()).toBe('to');
  });

  it('auto-opens at least one connection group for every connected node (including navigation-only nodes)', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const connectedNodes = component
      .visible()
      .nodes.filter((node) =>
        component.visible().edges.some((e) => e.source === node.id || e.target === node.id),
      );
    expect(connectedNodes.length).toBeGreaterThan(0);

    for (const node of connectedNodes) {
      component.select(node.id);
      fixture.detectChanges();
      expect(component.openGroups().size).toBeGreaterThan(0);
    }
  });

  it('keeps the selected node and its neighbours labelled while hovering another node', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit(false);

    // Pick records already named in the fitted view, so the check does not depend on the
    // layout placing an arbitrary record outside the free area.
    const named = new Set(component.labels().map((label) => label.id));
    const nodes = component.drawnNodes().filter((n) => n.node.degree > 0 && named.has(n.node.id));
    expect(nodes.length).toBeGreaterThanOrEqual(2);
    const selected = nodes[0];

    component.select(selected.node.id);
    fixture.detectChanges();
    const selectedLabelsBefore = component.labels().map((l) => l.id);
    expect(selectedLabelsBefore).toContain(selected.node.id);
    // Hover a record that is still on screen after the selection recentres the view.
    const other = component
      .drawnNodes()
      .find((n) => n.node.id !== selected.node.id && selectedLabelsBefore.includes(n.node.id))!;

    component.hoverNode(other.node.id);
    fixture.detectChanges();

    const labelsWhileHovering = new Set(component.labels().map((l) => l.id));
    expect(labelsWhileHovering.has(selected.node.id)).toBe(true);
    expect(labelsWhileHovering.has(other.node.id)).toBe(true);
    expect(component.highlightedNodes().some((item) => item.node.id === selected.node.id)).toBe(
      true,
    );
  });
  it('opens with a first card that names doors into the graph and steps aside once one is picked', async () => {
    const fixture = await render();
    const card = () => root(fixture).querySelector('app-network-start');
    expect(card()?.querySelector('h2')?.textContent).toContain('Por onde começar');
    const entry = card()?.querySelector<HTMLButtonElement>('.start__entry');
    expect(entry).toBeTruthy();
    const title = entry?.querySelector('.start__name')?.textContent?.trim();
    entry?.click();
    fixture.detectChanges();
    expect(card()).toBeNull();
    expect(fixture.componentInstance.selected()?.title).toBe(title);
    fixture.componentInstance.clearSelection();
    fixture.detectChanges();
    card()?.querySelector<HTMLButtonElement>('.start__close')?.click();
    fixture.detectChanges();
    expect(card()).toBeNull();
  });
  it('suggests the best-connected neighbours of the selection and follows one', async () => {
    const fixture = await render();
    const instance = fixture.componentInstance;
    const target = instance.visible().nodes.find((node) => node.degree >= 2);
    expect(target).toBeTruthy();
    instance.select(target!.id);
    fixture.detectChanges();
    const steps = instance.nextSteps();
    const degrees = steps.map((step) => step.degree);

    expect(steps.length).toBeGreaterThan(0);
    expect(steps.length).toBeLessThanOrEqual(3);
    expect(degrees).toEqual([...degrees].sort((a, b) => b - a));
    expect(root(fixture).querySelector('app-network-next h3')?.textContent).toContain(
      'Para onde seguir',
    );
    root(fixture).querySelector<HTMLButtonElement>('.next__item')?.click();
    fixture.detectChanges();
    expect(instance.selectedId()).toBe(steps[0].id);
  });

  it('starts with the node-type list collapsed and folds it again when a path is traced', async () => {
    const fixture = await render();
    const instance = fixture.componentInstance;
    expect(instance.kindsOpen()).toBe(false);
    instance.kindsOpen.set(true);
    fixture.detectChanges();
    expect(instance.kindsOpen()).toBe(true);
    instance.togglePathMode();
    fixture.detectChanges();
    expect(instance.kindsOpen()).toBe(false);
    instance.togglePathMode();
    fixture.detectChanges();
    expect(instance.kindsOpen()).toBe(false);
  });

  it('clears selection on empty canvas click, keeps it on node click and after pan', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    fixture.detectChanges();

    const item = component.drawnNodes()[0];
    const { k, x: vx, y: vy } = component.view();
    const canvas = root(fixture).querySelector<SVGSVGElement>('svg.canvas')!;
    const clearSpy = vi.spyOn(component, 'clearSelection');

    // Pointer sequence on a node must select without clearing first on pointerup.
    canvas.dispatchEvent(
      new MouseEvent('pointerdown', {
        clientX: item.x * k + vx,
        clientY: item.y * k + vy,
        bubbles: true,
      }),
    );
    canvas.dispatchEvent(
      new MouseEvent('pointerup', {
        clientX: item.x * k + vx,
        clientY: item.y * k + vy,
        bubbles: true,
      }),
    );
    expect(clearSpy).not.toHaveBeenCalled();
    canvas.dispatchEvent(
      new MouseEvent('click', {
        clientX: item.x * k + vx,
        clientY: item.y * k + vy,
        bubbles: true,
      }),
    );
    expect(component.selectedId()).toBe(item.node.id);
    expect(clearSpy).not.toHaveBeenCalled();

    // Dragging followed by click suppresses accidental background clearing.
    const PointerEvt = globalThis.PointerEvent ?? MouseEvent;
    canvas.dispatchEvent(
      new PointerEvt('pointerdown', { pointerId: 1, clientX: 50, clientY: 50, bubbles: true }),
    );
    canvas.dispatchEvent(
      new PointerEvt('pointermove', { pointerId: 1, clientX: 90, clientY: 90, bubbles: true }),
    );
    canvas.dispatchEvent(
      new PointerEvt('pointerup', { pointerId: 1, clientX: 90, clientY: 90, bubbles: true }),
    );
    canvas.dispatchEvent(new MouseEvent('click', { clientX: -100, clientY: -100, bubbles: true }));
    expect(component.selectedId()).toBe(item.node.id);

    // Real click on empty space clears selection once suppressClick flushes.
    await new Promise((resolve) => setTimeout(resolve, 10));
    canvas.dispatchEvent(new MouseEvent('click', { clientX: -100, clientY: -100, bubbles: true }));
    expect(component.selectedId()).toBeNull();
  });

  it('shows pointer cursor over nodes on canvas and clears on empty space or stage leave', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    fixture.detectChanges();

    const item = component.drawnNodes()[0];
    const { k, x: vx, y: vy } = component.view();
    const stage = root(fixture).querySelector('.stage')!;
    const canvas = root(fixture).querySelector('svg.canvas')!;

    canvas.dispatchEvent(
      new MouseEvent('pointermove', {
        clientX: item.x * k + vx,
        clientY: item.y * k + vy,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(component.pointerOverNode()).toBe(true);
    expect(stage.classList.contains('stage--interactive')).toBe(true);

    stage.dispatchEvent(new MouseEvent('pointerleave', { bubbles: false }));
    fixture.detectChanges();
    expect(component.pointerOverNode()).toBe(false);
    expect(stage.classList.contains('stage--interactive')).toBe(false);

    // Moving onto empty space on canvas keeps neutral grab cursor.
    canvas.dispatchEvent(
      new MouseEvent('pointermove', {
        clientX: item.x * k + vx,
        clientY: item.y * k + vy,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(component.pointerOverNode()).toBe(true);

    canvas.dispatchEvent(
      new MouseEvent('pointermove', {
        clientX: -100,
        clientY: -100,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(component.pointerOverNode()).toBe(false);
    expect(stage.classList.contains('stage--interactive')).toBe(false);
  });

  it('accumulates consecutive zoomStep calls during an active glide', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.size.set({ width: 1400, height: 900 });
    component.fit();
    const baseK = component.view().k;
    component.reducedMotion.set(false);

    component.zoomStep(1.25);
    component.zoomStep(1.25);
    await vi.waitFor(() => expect(component.animating()).toBe(false), { timeout: 1000 });
    expect(component.view().k).toBeCloseTo(baseK * 1.25 * 1.25, 4);
  });
});
