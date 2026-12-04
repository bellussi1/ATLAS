import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import type { ItineraryTranslation } from '@core/content/models/content-translation';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { Itinerary } from '@itineraries/models/itinerary.schema';
import { ItineraryRepository } from '@itineraries/services/itinerary-repository.service';
import { provideContentFixture } from '@testing/content-fixture';
import { BehaviorSubject, of } from 'rxjs';

import { ItineraryPageComponent } from './itinerary-page.component';

const fixtureItinerary: Itinerary = JSON.parse(
  readFileSync(
    join(process.cwd(), 'content/itineraries/examples/comparativo-liberdade.json'),
    'utf8',
  ),
);

describe('ItineraryPageComponent', () => {
  it('renders the route as a linear reading with an index, next-stop steps and an ending', async () => {
    await TestBed.configureTestingModule({
      imports: [ItineraryPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        ...provideContentFixture(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'comparativo-liberdade' })),
            fragment: of(null),
          },
        },
        {
          provide: ItineraryRepository,
          useValue: {
            bySlug: async () => fixtureItinerary,
            relatedForSlug: async () => [],
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ItineraryPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toContain(fixtureItinerary.title);
    expect(root.querySelectorAll('.roadmap-overview__node').length).toBe(0);
    expect(root.querySelectorAll('.roadmap-node__pin').length).toBe(6);
    expect(root.querySelectorAll('.stop').length).toBe(6);
    expect(root.querySelectorAll('.branch').length).toBe(2);
    expect(root.querySelectorAll('input[type="checkbox"]').length).toBe(0);
    // Index: one entry per stop plus the closing section, first stop current.
    expect(root.querySelectorAll('.itinerary-index__item').length).toBe(7);
    expect(root.querySelector('[aria-current="step"]')?.textContent).toContain(
      fixtureItinerary.stops[0].title,
    );
    // One step forward between stops, and a final step to what comes next.
    expect(root.querySelectorAll('.roadmap-connector:not(.roadmap-connector--end)').length).toBe(5);
    expect(root.querySelectorAll('.roadmap-connector--end').length).toBe(1);
    expect(root.querySelector('#depois-do-percurso h2')?.textContent).toContain(
      'Depois do percurso',
    );
    // Curated follow-ups carry a readable title, not only the destination kind.
    const connectionTitles = [...root.querySelectorAll('.connections a > span')].map((el) =>
      el.textContent?.trim(),
    );
    expect(connectionTitles.length).toBe(fixtureItinerary.connections.length);
    for (const title of connectionTitles) expect(title).not.toMatch(/^(Catálogo|Verbete) →$/);
  });

  it('localizes related cards and replaces them when navigating to a different slug', async () => {
    const translation: ItineraryTranslation = JSON.parse(
      readFileSync(
        join(process.cwd(), 'content/translations/en/itineraries/trabalhismo-e-estado-social.json'),
        'utf8',
      ),
    );
    const card = {
      slug: translation.slug,
      title: 'Título relacionado',
      question: 'Pergunta relacionada?',
      kind: 'historico',
      stopCount: 8,
      shared: 2,
    } as const;
    const params = new BehaviorSubject(convertToParamMap({ slug: fixtureItinerary.slug }));
    TestBed.configureTestingModule({
      imports: [ItineraryPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        ...provideContentFixture(),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: params, fragment: of(null), snapshot: {} },
        },
        {
          provide: ItineraryRepository,
          useValue: {
            bySlug: async (slug: string) => ({ ...fixtureItinerary, slug }),
            relatedForSlug: async (slug: string) => (slug === fixtureItinerary.slug ? [card] : []),
          },
        },
      ],
    });
    const content = TestBed.inject(ContentRepository);
    vi.spyOn(content, 'loadLocaleItineraries').mockResolvedValue(null);
    vi.spyOn(content, 'itineraryTranslation').mockImplementation((slug) =>
      slug === translation.slug ? translation : null,
    );

    const fixture = TestBed.createComponent(ItineraryPageComponent);
    const render = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    const root = fixture.nativeElement as HTMLElement;
    await render();
    expect(root.querySelector('.related-itinerary__title')?.textContent).toContain(card.title);

    TestBed.inject(I18nService).setLocale('en', { syncUrl: false });
    await render();
    expect(root.querySelector('.related-itinerary__title')?.textContent).toContain(
      translation.text.title,
    );
    expect(root.querySelector('.related-itinerary__question')?.textContent).toContain(
      translation.text.question,
    );

    params.next(convertToParamMap({ slug: 'other-route' }));
    await render();
    expect(root.querySelector('.related-itineraries')).toBeNull();
    TestBed.inject(I18nService).setLocale('pt-BR', { syncUrl: false });
  });

  it('shows the not-found message for an unknown itinerary slug', async () => {
    await TestBed.configureTestingModule({
      imports: [ItineraryPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        ...provideContentFixture(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'inexistente' })),
            fragment: of(null),
          },
        },
        {
          provide: ItineraryRepository,
          useValue: { bySlug: async () => null, relatedForSlug: async () => [] },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ItineraryPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-not-found-message')).not.toBeNull();
  });
});
