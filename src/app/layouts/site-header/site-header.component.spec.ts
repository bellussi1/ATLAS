import { ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LOCALE_STORAGE_KEY } from '@core/i18n/i18n.service';
import { vi } from 'vitest';

import { SiteHeaderComponent } from './site-header.component';

describe('SiteHeaderComponent', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [SiteHeaderComponent],
      providers: [
        provideRouter([
          { path: '', children: [] },
          { path: 'leituras', children: [] },
          { path: 'leitura/marxismo', children: [] },
          { path: 'acervo', children: [] },
          { path: 'grafos', children: [] },
          { path: 'mapa', children: [] },
        ]),
      ],
    }),
  );

  const links = (root: HTMLElement) =>
    [...root.querySelectorAll<HTMLAnchorElement>('.nav__link')].map((a) =>
      a.textContent?.replace(/\s+/g, ' ').trim(),
    );

  it('links the logo to the home page and lists the main destinations', () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('a.brand')?.getAttribute('href')).toBe('/');
    expect(root.querySelector('a.brand img')?.getAttribute('src')).toBe('/brand/atlas-logo.svg');
    expect(links(root)).toEqual([
      'Leituras',
      'Itinerários',
      'Acervo',
      'Grafo',
      'Mapa',
      'Como usar',
    ]);
    expect(root.querySelector('a[href="/grafos"]')).not.toBeNull();
    expect(root.querySelector('a[href="/acervo?camada=registros"]')).not.toBeNull();
  });

  it('links the readings entry straight to the continuous readings index', () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const link = root.querySelector<HTMLAnchorElement>('a.nav__link[href="/leituras"]');
    expect(link?.textContent).toContain('Leituras');
    expect(root.querySelector('.nav__link--button')).toBeNull();
    expect(root.querySelector('#menu-leituras')).toBeNull();
  });

  it('marks the current section: a reading, the archive or the network', async () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    const router = TestBed.inject(Router);
    const root = fixture.nativeElement as HTMLElement;
    await router.navigateByUrl('/leitura/marxismo');
    fixture.detectChanges();
    expect(root.querySelector('a[href="/leituras"]')?.classList.contains('is-active')).toBe(true);
    expect(root.querySelector('a[href="/leituras"]')?.getAttribute('aria-current')).toBe('page');
    await router.navigateByUrl('/grafos');
    fixture.detectChanges();
    expect(root.querySelector('a[href="/grafos"]')?.getAttribute('aria-current')).toBe('page');
    await router.navigateByUrl('/acervo');
    fixture.detectChanges();
    expect(root.querySelector('a[href^="/acervo"].nav__link')?.getAttribute('aria-current')).toBe(
      'page',
    );
  });

  it('searches the archive from the header', async () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector<HTMLInputElement>('#header-search')!;
    input.value = 'liberalismo';
    input.dispatchEvent(new Event('input'));
    root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/acervo?q=liberalismo');
  });

  it('closes the small-screen menu with Escape and returns focus to its toggle', () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const toggle = root.querySelector<HTMLButtonElement>('.menu-toggle')!;
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('.panel')!.classList.contains('is-open')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the menu on a pointer press outside the header', () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    const toggle = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.menu-toggle',
    )!;
    toggle.click();
    fixture.detectChanges();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
  afterEach(() => {
    localStorage.removeItem(LOCALE_STORAGE_KEY);
    document.documentElement.lang = 'pt-BR';
  });

  it('switches header language via flag dropdown between PT and EN while preserving route and query params', async () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/acervo?q=marx');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const toggleBtn = root.querySelector<HTMLButtonElement>('.locale-toggle')!;

    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(toggleBtn.querySelector('svg.locale-toggle__flag')).not.toBeNull();
    expect(toggleBtn.textContent).toContain('PT');
    expect(root.querySelector('.locale-menu')).toBeNull();

    toggleBtn.click();
    fixture.detectChanges();

    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    const items = [...root.querySelectorAll<HTMLButtonElement>('.locale-menu__item')];
    expect(items).toHaveLength(2);
    expect(items[0].getAttribute('aria-checked')).toBe('true');
    expect(items[1].getAttribute('aria-checked')).toBe('false');
    expect(items.every((item) => item.querySelector('svg.locale-toggle__flag') !== null)).toBe(
      true,
    );

    items[1].click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(toggleBtn.textContent).toContain('EN');
    expect(links(root)).toEqual([
      'Readings',
      'Itineraries',
      'Archive',
      'Graph',
      'Map',
      'How to use',
    ]);
    expect(router.url).toBe('/acervo?q=marx&idioma=en');

    toggleBtn.click();
    fixture.detectChanges();
    root.querySelectorAll<HTMLButtonElement>('.locale-menu__item')[0].click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(toggleBtn.textContent).toContain('PT');
    expect(links(root)).toEqual([
      'Leituras',
      'Itinerários',
      'Acervo',
      'Grafo',
      'Mapa',
      'Como usar',
    ]);
    expect(router.url).toBe('/acervo?q=marx');
  });

  it('closes the language dropdown on Escape and outside pointer press', () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const toggleBtn = root.querySelector<HTMLButtonElement>('.locale-toggle')!;

    toggleBtn.click();
    fixture.detectChanges();
    expect(root.querySelector('.locale-menu')).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(root.querySelector('.locale-menu')).toBeNull();

    toggleBtn.click();
    fixture.detectChanges();
    expect(root.querySelector('.locale-menu')).not.toBeNull();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(root.querySelector('.locale-menu')).toBeNull();
  });

  it('registers and clears the ViewportScroller header offset', () => {
    const viewportScroller = TestBed.inject(ViewportScroller);
    const setOffsetSpy = vi.spyOn(viewportScroller, 'setOffset');
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    const host = fixture.nativeElement as HTMLElement;
    vi.spyOn(host, 'offsetHeight', 'get').mockReturnValue(68);

    fixture.detectChanges();

    const offsetFnCall = setOffsetSpy.mock.calls.find(([arg]) => typeof arg === 'function');
    expect(offsetFnCall).toBeDefined();
    expect((offsetFnCall![0] as () => [number, number])()).toEqual([0, 92]);

    fixture.destroy();
    expect(setOffsetSpy).toHaveBeenCalledWith([0, 0]);
  });
});
