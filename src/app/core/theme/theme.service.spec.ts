import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    delete document.documentElement.dataset['theme'];
    document.documentElement.style.colorScheme = '';
  });

  afterEach(() => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    delete document.documentElement.dataset['theme'];
    document.documentElement.style.colorScheme = '';
  });

  it('defaults to light when no preference is stored or matched', () => {
    TestBed.configureTestingModule({ providers: [ThemeService] });
    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('light');
    expect(service.isDark()).toBe(false);
    expect(service.logoSrc()).toBe('/brand/atlas-logo.svg');
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('toggles between light and dark, updating DOM attributes, logo, and localStorage', () => {
    TestBed.configureTestingModule({ providers: [ThemeService] });
    const service = TestBed.inject(ThemeService);

    service.toggle();
    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(service.logoSrc()).toBe('/brand/atlas-logo-inverse.svg');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    service.toggle();
    expect(service.theme()).toBe('light');
    expect(service.isDark()).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('restores persisted theme from localStorage', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    TestBed.configureTestingModule({ providers: [ThemeService] });
    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });

  it('is SSR-safe on the server platform without touching localStorage', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    const attrs: Record<string, string> = {};
    const mockDoc = {
      documentElement: {
        getAttribute: (name: string) => attrs[name] ?? null,
        setAttribute: (name: string, value: string) => {
          attrs[name] = value;
        },
        style: { colorScheme: '' },
      },
    } as unknown as Document;

    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: DOCUMENT, useValue: mockDoc },
      ],
    });
    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('light');
    expect(attrs['data-theme']).toBe('light');
  });
  // 49754b24: o Samsung Internet força escurecimento próprio; o tema escuro evita contraste quebrado.
  it('starts dark on Samsung Internet without a stored preference', () => {
    const spy = vi
      .spyOn(navigator, 'userAgent', 'get')
      .mockReturnValue('Mozilla/5.0 (Linux; Android 14) SamsungBrowser/25.0 Chrome/121.0');
    TestBed.configureTestingModule({ providers: [ThemeService] });

    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
    spy.mockRestore();
  });
});
