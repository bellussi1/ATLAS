import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { CookieConsentService } from './cookie-consent.service';

function clearAllCookies(): void {
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0]?.trim();
    // biome-ignore lint/suspicious/noDocumentCookie: teste precisa limpar cookies reais do jsdom/navegador entre casos; não há Cookie Store API síncrona no ambiente de teste.
    if (name) document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
  }
}

describe('CookieConsentService', () => {
  beforeEach(() => {
    clearAllCookies();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts unset and blocks analytics until the reader accepts all cookies', () => {
    const service = TestBed.inject(CookieConsentService);

    expect(service.decision()).toBe('unset');
    expect(service.analyticsAllowed()).toBe(false);

    service.acceptAll();

    expect(service.decision()).toBe('all');
    expect(service.analyticsAllowed()).toBe(true);
    expect(document.cookie).toContain('atlas_consent=all');
  });

  it('persists seen routes in a cookie only when all cookies are accepted', () => {
    const service = TestBed.inject(CookieConsentService);
    service.markRouteSeen('leituras');
    expect(service.isRouteSeen('leituras')).toBe(true);
    expect(document.cookie).not.toContain('atlas_seen_routes=');

    service.acceptAll();
    expect(document.cookie).toContain('atlas_seen_routes=leituras');

    service.markRouteSeen('mapa');
    expect(document.cookie).toContain('atlas_seen_routes=leituras%2Cmapa');
  });

  it('removes the seen routes cookie when switching to essential only', () => {
    const service = TestBed.inject(CookieConsentService);
    service.acceptAll();
    service.markRouteSeen('grafo');
    expect(document.cookie).toContain('atlas_seen_routes=grafo');

    service.acceptEssential();

    expect(service.decision()).toBe('essential');
    expect(service.analyticsAllowed()).toBe(false);
    expect(document.cookie).toContain('atlas_consent=essential');
    expect(document.cookie).not.toContain('atlas_seen_routes=');
  });

  it('clears seen routes in memory, cookie and legacy localStorage', () => {
    localStorage.setItem('atlas:tour:v1:acervo', '1');
    localStorage.setItem('atlas:other', '1');
    const service = TestBed.inject(CookieConsentService);
    service.acceptAll();

    expect(service.isRouteSeen('acervo')).toBe(true);
    service.clearSeenRoutes();

    expect(service.seenRoutes()).toEqual([]);
    expect(document.cookie).not.toContain('atlas_seen_routes=');
    expect(localStorage.getItem('atlas:tour:v1:acervo')).toBeNull();
    expect(localStorage.getItem('atlas:other')).toBe('1');
  });
});
