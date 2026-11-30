import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { I18nService, LOCALE_STORAGE_KEY } from '@core/i18n/i18n.service';

import { ReadingsIndexComponent } from './readings-index.component';

describe('ReadingsIndexComponent', () => {
  // The English case persists `atlas.locale`; reset it so other specs keep pt-BR.
  afterEach(() => localStorage.removeItem(LOCALE_STORAGE_KEY));

  it('lists readings and filters by query and editorial status', () => {
    TestBed.configureTestingModule({
      imports: [ReadingsIndexComponent],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(ReadingsIndexComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toContain('Leituras contínuas');
    expect(root.querySelectorAll('.reading-card').length).toBeGreaterThanOrEqual(4);

    fixture.componentInstance.query.set('autoridade coercitiva');
    fixture.detectChanges();
    expect(root.querySelectorAll('.reading-card').length).toBe(1);

    fixture.componentInstance.clearFilters();
    fixture.componentInstance.setFilter('reviewed');
    fixture.detectChanges();
    expect(root.querySelectorAll('.reading-card').length).toBeGreaterThanOrEqual(4);

    fixture.componentInstance.setFilter('draft');
    fixture.detectChanges();
    expect(root.querySelectorAll('.reading-card').length).toBe(0);
    expect(root.querySelector('.readings-index__empty')).not.toBeNull();
  });

  it('navigates to a matching reading via Surpreenda-me', () => {
    TestBed.configureTestingModule({
      imports: [ReadingsIndexComponent],
      providers: [provideRouter([])],
    });
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(ReadingsIndexComponent);
    fixture.detectChanges();

    fixture.componentInstance.query.set('autoridade coercitiva');
    fixture.detectChanges();

    const surprise = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button.filter-chip--surprise',
    );
    expect(surprise?.textContent).toContain('Surpreenda-me');
    surprise?.click();
    expect(navSpy).toHaveBeenCalledWith('/leitura/anarquismo');
  });

  it('shows English card text from the on-demand pack and keeps pt-BR text marked', async () => {
    const english = {
      title: 'Anarchism',
      kicker: 'Political tradition',
      summary: 'Anarchism rejects coercive authority.',
    };
    const repository = {
      readingTranslation: (slug: string, locale: string) =>
        slug === 'anarquismo' && locale === 'en' ? { text: english } : null,
      loadLocaleReading: vi.fn().mockResolvedValue(null),
    };
    TestBed.configureTestingModule({
      imports: [ReadingsIndexComponent],
      providers: [provideRouter([]), { provide: ContentRepository, useValue: repository }],
    });
    TestBed.inject(I18nService).setLocale('en');
    const fixture = TestBed.createComponent(ReadingsIndexComponent);
    fixture.componentInstance.query.set('anarquismo');
    fixture.detectChanges();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const title = root.querySelector('.reading-card__title');
    expect(title?.textContent).toContain('Anarchism');
    expect(title?.getAttribute('lang')).toBeNull();
    expect(root.querySelector('.reading-card__summary')?.textContent).toContain(english.summary);
    expect(root.querySelector('.reading-card__status')?.textContent).toContain('review pending');
    expect(repository.loadLocaleReading).toHaveBeenCalledWith('en', 'anarquismo');

    fixture.componentInstance.query.set('marxismo');
    fixture.detectChanges();
    expect(root.querySelector('.reading-card__title')?.getAttribute('lang')).toBe('pt-BR');
  });
});
