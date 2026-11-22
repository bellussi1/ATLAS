import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { type HeroStatsSummary, HomeHeroComponent } from './home-hero.component';

describe('HomeHeroComponent', () => {
  const stats: HeroStatsSummary = {
    verbetes: 1318,
    entities: 1318,
    relations: 3003,
    sources: 120,
    links: 2508,
    readings: 14,
    chapters: 168,
  };

  it('renders the hero title, doors, surprise action and about-title-v1 section without #atlas-search', () => {
    TestBed.configureTestingModule({
      imports: [HomeHeroComponent],
      providers: [provideRouter([])],
    });

    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(HomeHeroComponent);
    fixture.componentRef.setInput('stats', stats);
    fixture.componentRef.setInput('seed', 7);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1#home-title')?.textContent).toContain('TUDO');
    expect(root.querySelector('h1#home-title')?.textContent).toContain('LIGA.');
    expect(root.querySelector('#atlas-search')).toBeNull();

    const doors = root.querySelectorAll('.hero__doors a');
    expect(doors).toHaveLength(4);

    const aboutHeading = root.querySelector('#about-title-v1');
    expect(aboutHeading?.textContent?.trim()).toBe('Um acervo público de relações históricas.');
    expect(root.querySelectorAll('.pillars li')).toHaveLength(3);

    const surpriseBtn = root.querySelector<HTMLButtonElement>('.hero__surprise-btn');
    expect(surpriseBtn?.textContent).toContain('Surpreenda-me');
    surpriseBtn?.click();
    expect(navSpy).toHaveBeenCalledTimes(1);
    expect(navSpy.mock.calls[0][0]).toMatch(/^\/(leitura|itinerario|mapa|grafos)/);

    let recomposeCount = 0;
    fixture.componentInstance.recompose.subscribe(() => {
      recomposeCount++;
    });
    root.querySelector<HTMLButtonElement>('.hero__stamp-trigger')?.click();
    expect(recomposeCount).toBe(1);

    fixture.componentRef.setInput('doorMode', 'grafo');
    fixture.detectChanges();
    expect(root.querySelector('.hero__plate')?.getAttribute('data-active-mode')).toBe('grafo');
    expect(root.querySelector('.hero__plate-mode')?.textContent?.trim()).toBe('Rede de ligações');
  });
});
