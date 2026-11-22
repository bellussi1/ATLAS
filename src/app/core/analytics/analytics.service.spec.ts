import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { CookieConsentService } from '@core/privacy/cookie-consent.service';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AnalyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  afterEach(() => {
    delete window.__ATLAS_ANALYTICS__;
    for (const node of document.querySelectorAll('script[src*="cloudflareinsights.com"]')) {
      node.remove();
    }
    vi.restoreAllMocks();
  });

  it('does not load Cloudflare Web Analytics on loopback hosts', () => {
    window.__ATLAS_ANALYTICS__ = { cloudflare: 'test-token' };
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CookieConsentService,
          useValue: { analyticsAllowed: () => true },
        },
      ],
    });
    const service = TestBed.inject(AnalyticsService);
    const doc = TestBed.inject(DOCUMENT);
    // Vitest jsdom defaults to http://localhost/
    service.start();
    TestBed.flushEffects();
    expect(doc.querySelector('script[src*="cloudflareinsights.com"]')).toBeNull();
  });
});
