import { PlatformLocation } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { MOCK_PLATFORM_LOCATION_CONFIG, MockPlatformLocation } from '@angular/common/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '@app/app.routes';
import { catalogueUrl, explorerCatalogues } from '@core/content/queries/explorer-catalogues';
import { provideContentFixture } from '@testing/content-fixture';

import { AppComponent } from './app-shell.component';

describe('ATLAS navigation', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        ...provideContentFixture(),
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    }),
  );
  it('keeps every shell link on a declared destination and reaches the archive from the header', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const destinations = [
      '/',
      '/leituras',
      '/itinerarios',
      '/leitura/marxismo',
      '/leitura/liberalismo',
      '/leitura/social-democracia',
      '/leitura/anarquismo',
      '/grafos',
      '/mapa',
      '/como-usar',
      '/privacidade',
      '/cookies',
      '/changelog',
      ...explorerCatalogues.map((catalogue) => catalogueUrl(catalogue.path)),
    ];
    for (const a of root.querySelectorAll<HTMLAnchorElement>('a[href]'))
      if (a.origin === location.origin) expect(destinations).toContain(a.pathname);
    expect(root.querySelector('header a[href="/acervo?camada=registros"]')).not.toBeNull();
    expect(root.querySelector('footer a[href="/acervo/pessoas"]')).not.toBeNull();
  });
  it('switches to keyboard mode only on navigation keys and writes the mode only on change', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const root = document.documentElement;
    document.dispatchEvent(new PointerEvent('pointerdown'));
    expect(root.dataset['input']).toBe('pointer');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(root.dataset['input']).toBe('pointer');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(root.dataset['input']).toBe('keyboard');
  });

  it('keeps an unknown address and says it was not found', async () => {
    const h = await RouterTestingHarness.create('/sobre');
    expect(TestBed.inject(Router).url).toBe('/sobre');
    expect(h.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe(
      'Página não encontrada',
    );
  });
  it('opens universal search with the query from the header search', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const shell = fixture.nativeElement as HTMLElement;
    const input = shell.querySelector<HTMLInputElement>('header input[type="search"]')!;
    input.value = 'liberalismo';
    input.dispatchEvent(new Event('input'));
    shell.querySelector('header form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/acervo?q=liberalismo');
  });

  it('shows a contextual recovery panel and dismisses it without leaving the page', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.failedNavigation.set('/leitura/marxismo');
    component.failureKind.set('chunk');
    component.previousTitle.set('Liberalismo');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const panel = root.querySelector('app-navigation-failure');
    expect(panel).not.toBeNull();
    expect(panel?.textContent).toContain('A leitura não abriu');
    expect(panel?.textContent).toContain('Liberalismo');
    expect(panel?.textContent).toContain('/leitura/marxismo');
    component.dismissFailure();
    fixture.detectChanges();
    expect(root.querySelector('app-navigation-failure')).toBeNull();
  });

  it('shows the loading feedback panel without hiding the header before the route settles', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.navigating.set(true);
    component.showLoadingScreen.set(true);
    component.loadingLabel.set('Preparando a rede de ligações…');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-site-header')).not.toBeNull();
    expect(root.querySelector('.nav-progress')).not.toBeNull();
    expect(root.querySelector('.nav-loading')?.textContent).toContain(
      'Preparando a rede de ligações…',
    );
  });
});

describe('ATLAS shell on a fullscreen address', () => {
  it('starts without header and footer, so the first render does not shift', () => {
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        ...provideContentFixture(),
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: MOCK_PLATFORM_LOCATION_CONFIG, useValue: { startUrl: 'http://localhost/mapa' } },
        { provide: PlatformLocation, useClass: MockPlatformLocation },
      ],
    });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('header')).toBeNull();
    expect(root.querySelector('footer')).toBeNull();
    expect(root.querySelector('main')).not.toBeNull();
  });
});
