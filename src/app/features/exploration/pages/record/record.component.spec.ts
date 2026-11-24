import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { type ContentPackage } from '@core/content/models/content-artifacts';
import { CONTENT_INITIAL_PACKAGE } from '@core/content/repositories/content-assets';
import { I18nService, LOCALE_STORAGE_KEY } from '@core/i18n/i18n.service';
import { contentFixture, provideContentFixture } from '@testing/content-fixture';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';

import { RecordComponent } from './record.component';

function setupRecordTest(
  slug: string,
  query: Record<string, string> = {},
  customPackage?: ContentPackage,
) {
  const paramMap$ = new BehaviorSubject(convertToParamMap({ slug }));
  const queryParamMap$ = new BehaviorSubject(convertToParamMap(query));

  TestBed.configureTestingModule({
    imports: [RecordComponent],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      ...provideContentFixture(),
      ...(customPackage ? [{ provide: CONTENT_INITIAL_PACKAGE, useValue: customPackage }] : []),
      {
        provide: ActivatedRoute,
        useValue: {
          paramMap: paramMap$.asObservable(),
          queryParamMap: queryParamMap$.asObservable(),
          snapshot: {
            paramMap: paramMap$.value,
            queryParamMap: queryParamMap$.value,
          },
        },
      },
    ],
  });

  const fixture = TestBed.createComponent(RecordComponent);
  fixture.detectChanges();
  return { fixture, paramMap$, queryParamMap$ };
}

function emptyRecordsPackage(): ContentPackage {
  const base = structuredClone(contentFixture);
  base.graph.atlases[0].entities.push(
    {
      id: 'person-sem-dados',
      kind: 'person',
      slug: 'pessoa-sem-dados',
      title: 'Pessoa sem marcos',
      summary: 'Resumo neutro.',
      aliases: [],
      context: 'Contexto neutro.',
      temporalExtent: null,
      uncertainty: 'unknown',
      revision: 1,
      sections: [{ heading: 'Apresentação', paragraphs: ['Parágrafo inicial.'] }],
    },
    {
      id: 'work-sem-dados',
      kind: 'work',
      slug: 'obra-sem-dados',
      title: 'Obra sem autoria',
      summary: 'Resumo neutro.',
      aliases: [],
      context: 'Contexto neutro.',
      temporalExtent: null,
      uncertainty: 'unknown',
      revision: 1,
      sections: [{ heading: 'Apresentação', paragraphs: ['Parágrafo inicial.'] }],
    },
    {
      id: 'event-sem-dados',
      kind: 'event',
      slug: 'evento-sem-dados',
      title: 'Evento sem registro',
      summary: 'Resumo neutro.',
      aliases: [],
      context: 'Contexto neutro.',
      temporalExtent: null,
      uncertainty: 'unknown',
      revision: 1,
      sections: [{ heading: 'Apresentação', paragraphs: ['Parágrafo inicial.'] }],
    },
  );
  base.graph.atlases[0].entityIds.push('person-sem-dados', 'work-sem-dados', 'event-sem-dados');
  return base;
}

describe('RecordComponent', () => {
  beforeEach(() => {
    localStorage.removeItem(LOCALE_STORAGE_KEY);
    document.documentElement.lang = 'pt-BR';
  });

  afterEach(() => {
    localStorage.removeItem(LOCALE_STORAGE_KEY);
    document.documentElement.lang = 'pt-BR';
    document.documentElement.classList.remove('atlas-reduced-motion');
    document.documentElement.style.removeProperty('--header-offset');
    vi.restoreAllMocks();
  });

  it('renders the person recipe with unfiltered photo, timeline, works, influences and dynamic toc', () => {
    const { fixture } = setupRecordTest('karl-marx');
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('h1')?.textContent).toContain('Karl Marx');
    expect(host.querySelector('app-licensed-asset')).not.toBeNull();
    expect(host.querySelector('app-halftone-figure')).toBeNull();
    expect(host.querySelector('.continuous-reading')).not.toBeNull();
    expect(host.querySelector('#person-timeline')?.textContent).toContain(
      'Vida e marcos na escala do tempo',
    );
    expect(host.querySelector('[aria-labelledby="person-timeline"]')?.textContent).toContain(
      '1818–1883',
    );
    expect(host.querySelector('[aria-labelledby="person-works"]')?.textContent).toContain(
      'O capital: volume I',
    );
    expect(host.querySelector('[aria-labelledby="person-influences"]')?.textContent).toContain(
      'Friedrich Engels',
    );

    const tocLinks = [...host.querySelectorAll('.toc a')].map((el) => el.textContent?.trim());
    expect(tocLinks.slice(0, 3)).toEqual([
      'Vida e marcos na escala do tempo',
      'Obras vinculadas',
      'Influências e críticas',
    ]);
    expect(tocLinks).toContain('Afirmações e evidências');
    expect(tocLinks).toContain('Como se liga às demais');
    expect(tocLinks).toContain('Fontes e licença');

    expect(host.querySelector('#claims-title')).not.toBeNull();
    expect(host.querySelector('#connections-title')).not.toBeNull();
    expect(host.querySelector('aside.record-file #sources-title')).not.toBeNull();
    expect(host.querySelector('app-claim-references')).not.toBeNull();
  });

  it('renders the work recipe with authorship, themes and reception', () => {
    const { fixture, paramMap$ } = setupRecordTest('work-communist-manifesto');
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('#work-authorship')?.textContent).toContain('Autoria e data');
    const authorshipSection = host.querySelector('[aria-labelledby="work-authorship"]');
    expect(authorshipSection?.textContent).toContain('1848');
    expect(authorshipSection?.textContent).toContain('Karl Marx');
    expect(authorshipSection?.textContent).toContain('Friedrich Engels');
    expect(host.querySelector('[aria-labelledby="work-reception"]')?.textContent).toContain(
      'Eduard Bernstein',
    );

    paramMap$.next(convertToParamMap({ slug: 'o-capital-volume-i' }));
    fixture.detectChanges();
    expect(host.querySelector('[aria-labelledby="work-themes"]')?.textContent).toContain(
      'Tempo de trabalho socialmente necessário',
    );
  });

  it('renders the event recipe with sequence, places and participants', () => {
    const { fixture, paramMap$ } = setupRecordTest('russian-revolution');
    const host = fixture.nativeElement as HTMLElement;

    const sequence = host.querySelector('[aria-labelledby="event-sequence"]');
    expect(sequence?.textContent).toContain('1917');
    expect(sequence?.textContent).toContain('Revolução Russa de 1905');
    expect(sequence?.textContent).toContain('Descolonização');
    expect(sequence?.querySelectorAll('.recipe-card').length).toBeGreaterThanOrEqual(2);
    const participants = host.querySelector('[aria-labelledby="event-participants"]');
    expect(participants?.textContent).toContain('Lenin');
    expect(
      participants?.querySelectorAll('.recipe-card--participant').length,
    ).toBeGreaterThanOrEqual(1);

    paramMap$.next(convertToParamMap({ slug: 'promulgacao-constituicao-1988' }));
    fixture.detectChanges();
    const places = host.querySelector('[aria-labelledby="event-places"]');
    expect(places?.textContent).toContain('Plenário da Câmara dos Deputados');
    expect(places?.querySelectorAll('.recipe-card--place').length).toBeGreaterThanOrEqual(1);
  });

  it('preserves the default fallback structure for place profiles and other kinds', () => {
    const { fixture, paramMap$ } = setupRecordTest('brasil');
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('app-entity-profile')).not.toBeNull();
    expect(host.querySelector('#person-timeline')).toBeNull();
    expect(host.querySelector('#work-authorship')).toBeNull();
    expect(host.querySelector('#event-sequence')).toBeNull();
    expect(host.querySelector('#claims-title')).not.toBeNull();
    expect(host.querySelector('#connections-title')).not.toBeNull();
    expect(host.querySelector('aside.record-file #sources-title')).not.toBeNull();
    const factsText = host.querySelector('.facts')?.textContent ?? '';
    expect(factsText).toContain('Coordenadas');
    expect(factsText).toContain('-14°, -53°');
    expect(factsText).toContain('Wikidata (P625)');
    expect(factsText).toContain('23 de novembro de 2026');

    paramMap$.next(convertToParamMap({ slug: 'trabalho-socialmente-necessario' }));
    fixture.detectChanges();
    expect(host.querySelector('app-entity-profile')).toBeNull();
    expect(host.querySelector('app-geometric-illustration')).not.toBeNull();
  });

  it('renders neutral voice empty states without banned terms across person, work and event', () => {
    const customPkg = emptyRecordsPackage();
    const { fixture, paramMap$ } = setupRecordTest('pessoa-sem-dados', {}, customPkg);
    const host = fixture.nativeElement as HTMLElement;

    const checkVoice = (text: string) => {
      expect(text).not.toMatch(/\bNenhum(a)?\b/i);
      expect(text).not.toMatch(/\bainda\b/i);
      expect(text).not.toMatch(/\b(ATLAS|Wikipédia|Wikidata)\b/);
    };

    const personText = host.querySelector('.reading')?.textContent ?? '';
    expect(personText).toContain('Não há marcos datados neste recorte.');
    expect(personText).toContain('Não há obras vinculadas neste recorte.');
    expect(personText).toContain('Não há influências ou críticas registradas neste recorte.');
    checkVoice(personText);

    paramMap$.next(convertToParamMap({ slug: 'obra-sem-dados' }));
    fixture.detectChanges();
    const workText = host.querySelector('.reading')?.textContent ?? '';
    expect(workText).toContain('Não há autoria ou data registradas neste recorte.');
    expect(workText).toContain('Não há conceitos ou temas relacionados neste recorte.');
    expect(workText).toContain('Não há recepção ou críticas registradas neste recorte.');
    checkVoice(workText);

    paramMap$.next(convertToParamMap({ slug: 'evento-sem-dados' }));
    fixture.detectChanges();
    const eventText = host.querySelector('.reading')?.textContent ?? '';
    expect(eventText).toContain('Não há antecedentes ou desdobramentos registrados neste recorte.');
    expect(eventText).toContain('Não há lugares associados neste recorte.');
    expect(eventText).toContain('Não há participantes registrados neste recorte.');
    checkVoice(eventText);
  });

  it('switches recipe headings, toc and empty states between pt-BR and en', () => {
    const customPkg = emptyRecordsPackage();
    const { fixture, paramMap$ } = setupRecordTest('pessoa-sem-dados', {}, customPkg);
    const i18n = TestBed.inject(I18nService);
    const host = fixture.nativeElement as HTMLElement;

    i18n.setLocale('en', { syncUrl: false });
    fixture.detectChanges();

    expect(host.querySelector('#person-timeline')?.textContent).toContain(
      'Life and dated milestones',
    );
    expect(host.querySelector('.reading')?.textContent).toContain(
      'No dated milestones recorded in this slice.',
    );
    const tocText = [...host.querySelectorAll('.toc a')].map((el) => el.textContent?.trim());
    expect(tocText).toContain('Life and dated milestones');
    expect(tocText).toContain('Linked works');
    expect(tocText).toContain('Influences and critiques');
    expect(tocText).toContain('Sources and license');

    paramMap$.next(convertToParamMap({ slug: 'obra-sem-dados' }));
    fixture.detectChanges();
    expect(host.querySelector('#work-authorship')?.textContent).toContain('Authorship and date');
    expect(host.querySelector('.reading')?.textContent).toContain(
      'No authorship or date recorded in this slice.',
    );

    paramMap$.next(convertToParamMap({ slug: 'evento-sem-dados' }));
    fixture.detectChanges();
    expect(host.querySelector('#event-sequence')?.textContent).toContain('Before and aftermath');
    expect(host.querySelector('.reading')?.textContent).toContain(
      'No antecedents or aftermath recorded in this slice.',
    );
  });

  it('preserves query params in lateral toc hrefs and scrolls smoothly centered below header', () => {
    const { fixture } = setupRecordTest('karl-marx', { origem: '/acervo?camada=registros' });
    const host = fixture.nativeElement as HTMLElement;
    const link = host.querySelector<HTMLAnchorElement>('.toc a[href*="#"]')!;
    const href = link.getAttribute('href')!;
    const id = decodeURIComponent(href.split('#')[1]);

    expect(href).toContain('origem=%2Facervo%3Fcamada%3Dregistros');
    expect(id.length).toBeGreaterThan(0);

    const target = document.getElementById(id)!;
    const focusEl = target.matches('h1, h2, h3, h4, h5, h6')
      ? target
      : (target.querySelector<HTMLElement>('h2, h3') ?? target);

    document.documentElement.style.setProperty('--header-offset', '80px');
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0);
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const locationGoSpy = vi
      .spyOn(TestBed.inject(Location), 'go')
      .mockImplementation(() => undefined);
    vi.spyOn(focusEl, 'getBoundingClientRect').mockReturnValue({
      top: 1000,
      height: 40,
      left: 0,
      right: 100,
      bottom: 1040,
      width: 100,
      x: 0,
      y: 1000,
      toJSON: () => ({}),
    });

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    link.dispatchEvent(clickEvent);

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(locationGoSpy).toHaveBeenCalledWith(href);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 638, behavior: 'smooth' });
  });

  it('uses auto scroll when reduced motion is active and ignores modified clicks', () => {
    const { fixture } = setupRecordTest('karl-marx');
    const host = fixture.nativeElement as HTMLElement;
    const link = host.querySelector<HTMLAnchorElement>('.toc a[href*="#"]')!;
    const id = decodeURIComponent(link.getAttribute('href')!.split('#')[1]);
    const target = document.getElementById(id)!;
    const focusEl = target.matches('h1, h2, h3, h4, h5, h6')
      ? target
      : (target.querySelector<HTMLElement>('h2, h3') ?? target);

    document.documentElement.classList.add('atlas-reduced-motion');
    document.documentElement.style.setProperty('--header-offset', '80px');
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0);
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    vi.spyOn(TestBed.inject(Location), 'go').mockImplementation(() => undefined);
    vi.spyOn(focusEl, 'getBoundingClientRect').mockReturnValue({
      top: 1000,
      height: 40,
      left: 0,
      right: 100,
      bottom: 1040,
      width: 100,
      x: 0,
      y: 1000,
      toJSON: () => ({}),
    });

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    link.dispatchEvent(clickEvent);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 638, behavior: 'auto' });

    scrollToSpy.mockClear();
    const ctrlClick = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      button: 0,
      ctrlKey: true,
    });
    link.dispatchEvent(ctrlClick);
    expect(ctrlClick.defaultPrevented).toBe(false);
    expect(scrollToSpy).not.toHaveBeenCalled();
  });
});
