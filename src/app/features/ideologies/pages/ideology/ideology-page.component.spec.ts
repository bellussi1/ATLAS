import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '@app/app.routes';
import {
  type IdeologyDossier,
  validateIdeologyDossier,
} from '@ideologies/models/ideology-page.schema';
import { IdeologyRepository } from '@ideologies/services/ideology-repository.service';
import { methodologyKnowledgeGraph, provideContentFixture } from '@testing/content-fixture';
import { of, Subject } from 'rxjs';

import socialDemocraciaGraph from '../../../../../../content/graph/social-democracia.json';
import socialDemocraciaPage from '../../../../../../content/ideologies/social-democracia/page.json';
import { IdeologyPageComponent } from './ideology-page.component';

describe('Ideology reading states', async () => {
  afterEach(() => {
    localStorage.removeItem('atlas.study.v1.social-democracia');
  });

  it('shows a loading state, recoverable error and retries without leaving the route', async () => {
    const response = new Subject<IdeologyDossier | null>();
    let requests = 0;
    TestBed.configureTestingModule({
      providers: [
        ...provideContentFixture(),
        provideRouter(routes),
        { provide: PLATFORM_ID, useValue: 'server' },
        {
          provide: IdeologyRepository,
          useValue: {
            knowledgeGraph: methodologyKnowledgeGraph,
            loadIdeology: () => {
              requests++;
              return requests === 1 ? response.asObservable() : of(null);
            },
          },
        },
      ],
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(IdeologyPageComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Carregando a leitura');
    response.error(new Error('Unavailable'));
    fixture.detectChanges();
    expect(root.textContent).toContain('Não foi possível carregar');
    root.querySelector<HTMLButtonElement>('button')?.click();
    fixture.detectChanges();
    expect(requests).toBe(2);
    expect(root.textContent).toContain('Esta leitura ainda não está disponível');
    expect(root.querySelector('a[href="/"]')).not.toBeNull();
  });

  it('explains when epochs lack structured dates instead of rendering an empty chart', async () => {
    const parsed = validateIdeologyDossier(
      socialDemocraciaPage,
      socialDemocraciaGraph,
      methodologyKnowledgeGraph,
    );
    const page = structuredClone(parsed.page);
    const epocas = page.chapters.find((c) => c.anchor === 'epocas');
    if (!epocas) throw new Error('epocas chapter missing from social-democracia page');
    epocas.blocks = epocas.blocks.filter((b) => b.type !== 'chronology');
    epocas.coverage = 'complete';
    epocas.gap = null;
    const dossier = validateIdeologyDossier(page, parsed.supplement, methodologyKnowledgeGraph);

    TestBed.configureTestingModule({
      providers: [
        ...provideContentFixture(),
        provideRouter(routes),
        { provide: PLATFORM_ID, useValue: 'server' },
        {
          provide: IdeologyRepository,
          useValue: { loadIdeology: () => of(dossier) },
        },
      ],
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(IdeologyPageComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('#epocas .chronology-empty')?.textContent).toContain(
      'Sem datas estruturadas.',
    );
    expect(root.querySelector('#epocas .era-chart')).toBeNull();
  });

  it('merges consecutive entity and exploration blocks in a chapter into a single entity-gallery without duplicates', async () => {
    const parsed = validateIdeologyDossier(
      socialDemocraciaPage,
      socialDemocraciaGraph,
      methodologyKnowledgeGraph,
    );
    const page = structuredClone(parsed.page);
    const intro = page.chapters[0];
    if (!intro) throw new Error('first chapter missing from social-democracia page');
    const sourceId = parsed.supplement.sources[0]?.id ?? 'source-1';
    intro.blocks = [
      {
        type: 'entities',
        mode: 'thinkers',
        entityIds: ['person-eduard-bernstein', 'person-karl-kautsky'],
        notes: { 'person-eduard-bernstein': 'Nota 1' },
      },
      {
        type: 'entities',
        mode: 'concepts',
        entityIds: ['person-karl-kautsky', 'wiki-topic-ferdinand-lassalle'],
        notes: { 'wiki-topic-ferdinand-lassalle': 'Nota 2' },
      },
      {
        type: 'explorations',
        mode: 'schools',
        items: [
          {
            id: 'exp-critica-teste',
            title: 'Crítica de teste',
            kicker: 'Crítica de teste · 1899',
            summary: 'Resumo curto da crítica.',
            paragraphs: ['Parágrafo explicativo.'],
            sourceIds: [sourceId],
            entityIds: ['person-eduard-bernstein'],
            classification: 'tese atribuída',
          },
        ],
      },
    ];
    const dossier = validateIdeologyDossier(page, parsed.supplement, methodologyKnowledgeGraph);

    TestBed.configureTestingModule({
      providers: [
        ...provideContentFixture(),
        provideRouter(routes),
        { provide: PLATFORM_ID, useValue: 'server' },
        {
          provide: IdeologyRepository,
          useValue: { loadIdeology: () => of(dossier) },
        },
      ],
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(IdeologyPageComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const chapterEl = root.querySelector(`#${intro.anchor}`)!;
    const galleries = chapterEl.querySelectorAll('.entity-gallery');
    expect(galleries).toHaveLength(1);
    const cards = galleries[0].querySelectorAll('button[appRecordCard]');
    expect(cards).toHaveLength(4);
    expect(galleries[0].querySelectorAll('button.exploration-card')).toHaveLength(1);
  });
});
