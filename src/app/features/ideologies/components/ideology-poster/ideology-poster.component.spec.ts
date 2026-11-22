import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { IdeologyPage } from '@ideologies/models/ideology-page.schema';

import { IdeologyPosterComponent } from './ideology-poster.component';

describe('IdeologyPosterComponent', () => {
  it('renders decorative geometric art on the right without poster-figures or image credits', () => {
    const page = {
      slug: 'marxismo',
      title: 'Marxismo',
      kicker: 'Tradição político-intelectual',
      summary: 'Resumo de teste.',
      atlasId: 'atlas-test',
      identity: { accent: 'red' },
      portrait: null,
      poster: { figures: [] },
      chapters: [
        {
          id: 'introducao',
          anchor: 'introducao',
          title: 'O que é',
          question: 'O que define esta tradição?',
          minutes: 5,
          blocks: [],
        },
      ],
    } as unknown as IdeologyPage;

    TestBed.configureTestingModule({
      imports: [IdeologyPosterComponent],
      providers: [provideRouter([])],
    });

    const fixture = TestBed.createComponent(IdeologyPosterComponent);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('basePath', '/leitura/marxismo');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Marxismo');
    expect(root.querySelector('.poster-summary')?.textContent?.trim()).toBe('Resumo de teste.');
    expect(root.querySelector('ul.poster-figures')).toBeNull();
    expect(root.querySelector('.figure-link')).toBeNull();
    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('.poster-credits')).toBeNull();
    expect(root.querySelector('.poster-label')?.textContent?.trim()).toBe(
      'Comece por uma pergunta',
    );
    expect(root.querySelectorAll('.poster-questions li').length).toBeGreaterThan(0);

    const art = root.querySelector('.poster-art');
    expect(art?.getAttribute('aria-hidden')).toBe('true');
    const frames = [...root.querySelectorAll('.poster-art__tile')].map((el) =>
      el.getAttribute('data-frame'),
    );
    expect(frames).toEqual(['square', 'disc', 'arch', 'quarter']);
    expect(root.querySelectorAll('.poster-art__tile app-geometric-mosaic')).toHaveLength(4);
  });
});
