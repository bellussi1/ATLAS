import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CookieConsentService } from '@core/privacy/cookie-consent.service';
import { vi } from 'vitest';

import { CookieBannerComponent } from './cookie-banner.component';

describe('CookieBannerComponent', () => {
  it('renders choices when consent is needed and delegates actions', () => {
    const decision = signal<'unset' | 'essential' | 'all'>('unset');
    const acceptAll = vi.fn(() => decision.set('all'));
    const acceptEssential = vi.fn(() => decision.set('essential'));

    TestBed.configureTestingModule({
      imports: [CookieBannerComponent],
      providers: [
        provideRouter([]),
        {
          provide: CookieConsentService,
          useValue: {
            needsBanner: () => decision() === 'unset',
            acceptAll,
            acceptEssential,
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(CookieBannerComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('.cookie-banner')).not.toBeNull();
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('button')];
    expect(buttons.map((b) => b.textContent?.trim())).toEqual([
      'Aceitar todos',
      'Apenas essenciais',
    ]);

    buttons[0].click();
    fixture.detectChanges();
    expect(acceptAll).toHaveBeenCalledOnce();
    expect(root.querySelector('.cookie-banner')).toBeNull();
  });

  it('calls acceptEssential when the reader declines optional cookies', () => {
    const decision = signal<'unset' | 'essential' | 'all'>('unset');
    const acceptEssential = vi.fn(() => decision.set('essential'));

    TestBed.configureTestingModule({
      imports: [CookieBannerComponent],
      providers: [
        provideRouter([]),
        {
          provide: CookieConsentService,
          useValue: {
            needsBanner: () => decision() === 'unset',
            acceptAll: vi.fn(),
            acceptEssential,
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(CookieBannerComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const essentialBtn = root.querySelectorAll<HTMLButtonElement>('button')[1];
    essentialBtn.click();
    fixture.detectChanges();

    expect(acceptEssential).toHaveBeenCalledOnce();
    expect(root.querySelector('.cookie-banner')).toBeNull();
  });
});
