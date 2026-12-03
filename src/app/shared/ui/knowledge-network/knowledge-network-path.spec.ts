import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { NetworkGraph } from '@core/content/models/content-artifacts';
import { ContentRepository } from '@core/content/repositories/content-repository.service';

import { KnowledgeNetworkComponent } from './knowledge-network.component';

const graph: NetworkGraph = {
  id: 'test-graph',
  version: '1.0.0',
  updatedAt: '2026-12-02',
  atlases: [
    {
      id: 'test-atlas',
      title: 'Test Atlas',
      entities: ['alpha', 'beta', 'gamma'].map((id) => ({
        id,
        slug: id,
        title: id,
        kind: 'person',
        scope: 'nucleo',
        summary: 'Test record.',
        temporalExtent: null,
      })),
      claims: [],
      assetLicenses: [],
      relations: [
        ['alpha', 'beta'],
        ['alpha', 'gamma'],
        ['gamma', 'beta'],
      ].map(([fromEntityId, toEntityId]) => ({
        id: `${fromEntityId}-${toEntityId}`,
        fromEntityId,
        toEntityId,
        type: 'influenced',
        label: 'influenciou',
        reverseLabel: 'foi influenciado por',
        context: 'Test connection.',
        temporalExtent: null,
        uncertainty: 'low',
        evidenceIds: [],
      })),
    },
  ],
};

describe('KnowledgeNetworkComponent path variants', () => {
  it('reuses the filtered graph and path variants until a filter changes', async () => {
    await TestBed.configureTestingModule({
      imports: [KnowledgeNetworkComponent],
      providers: [
        provideRouter([]),
        { provide: ContentRepository, useValue: { knowledgeGraph: graph } },
      ],
    }).compileComponents();
    const component = TestBed.createComponent(KnowledgeNetworkComponent).componentInstance;
    const cut = component.visible();
    component.pathFrom.set('alpha');
    component.pathTo.set('beta');
    const first = component.visible();
    expect(first.path?.edges).toEqual(['alpha-beta']);
    expect(first.nodes).toBe(cut.nodes);
    expect(first.edges).toBe(cut.edges);

    component.pathVariant.set(1);
    const next = component.visible();
    expect(next.path?.edges).toEqual(['alpha-gamma', 'gamma-beta']);
    expect(next.nodes).toBe(first.nodes);
    expect(next.edges).toBe(first.edges);

    component.pathVariant.set(0);
    expect(component.visible().path?.edges).toBe(first.path?.edges);

    component.familiesOn.set(new Set());
    expect(component.visible().path?.found).toBe(false);
  });
});
