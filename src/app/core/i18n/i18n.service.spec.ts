import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { I18nService, LOCALE_STORAGE_KEY } from './i18n.service';
import { enCatalogue, ptBrCatalogue, translateUi, type UiTranslationKey } from './ui-catalogue';

describe('I18nService & ui-catalogue', () => {
  beforeEach(() => {
    localStorage.removeItem(LOCALE_STORAGE_KEY);
    document.documentElement.lang = 'pt-BR';
  });

  afterEach(() => {
    localStorage.removeItem(LOCALE_STORAGE_KEY);
    document.documentElement.lang = 'pt-BR';
  });

  it('defaults to pt-BR and updates <html lang> and localStorage on switch', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'acervo', children: [] }])],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/acervo?q=marx');

    const service = TestBed.inject(I18nService);
    expect(service.locale()).toBe('pt-BR');
    expect(service.t('header.nav.readings')).toBe('Leituras');

    service.setLocale('en');
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(service.locale()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en');
    expect(service.t('header.nav.readings')).toBe('Readings');
    expect(router.url).toBe('/acervo?q=marx&idioma=en');

    service.setLocale('pt-BR');
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(service.locale()).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('pt-BR');
    expect(router.url).toBe('/acervo?q=marx');
  });

  it('falls back to pt-BR when a key is missing in en', () => {
    const partialEn: Partial<Record<UiTranslationKey, string>> = {
      'header.nav.readings': 'Readings',
    };
    const resolved = translateUi('en', 'header.nav.archive', undefined, {
      'pt-BR': ptBrCatalogue,
      en: partialEn,
    });
    expect(resolved).toBe(ptBrCatalogue['header.nav.archive']);
  });

  it('keeps enCatalogue keys in exact parity with ptBrCatalogue', () => {
    const ptKeys = (Object.keys(ptBrCatalogue) as UiTranslationKey[]).sort();
    const enKeys = Object.keys(enCatalogue).sort();
    expect(enKeys).toEqual(ptKeys);
    for (const key of ptKeys) {
      expect(enCatalogue[key]?.trim(), `Empty en translation for ${key}`).toBeTruthy();
    }
  });

  it('reads initial locale from ?idioma= query param over localStorage', async () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'pt-BR');
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'verbete/brasil', children: [] }])],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/verbete/brasil?idioma=en');

    const service = TestBed.inject(I18nService);
    expect(service.locale()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('restores persisted locale from localStorage in the browser', () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'en');
    TestBed.configureTestingModule({});
    const service = TestBed.inject(I18nService);
    expect(service.locale()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('is SSR-safe when running on the server platform without touching localStorage', () => {
    const fakeDoc = document.implementation.createHTMLDocument('SSR');
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: DOCUMENT, useValue: fakeDoc },
      ],
    });
    localStorage.setItem(LOCALE_STORAGE_KEY, 'en');

    const service = TestBed.inject(I18nService);
    expect(service.locale()).toBe('pt-BR');
    expect(fakeDoc.documentElement.lang).toBe('pt-BR');

    service.setLocale('en', { syncUrl: false });
    expect(service.locale()).toBe('en');
    expect(fakeDoc.documentElement.lang).toBe('en');
  });
});
