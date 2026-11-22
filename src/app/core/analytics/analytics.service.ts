import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable } from '@angular/core';
import { CookieConsentService } from '@core/privacy/cookie-consent.service';

interface AtlasAnalyticsConfig {
  cloudflare?: string | null;
}

declare global {
  interface Window {
    __ATLAS_ANALYTICS__?: AtlasAnalyticsConfig;
  }
}

/**
 * Privacy-first analytics. Nothing is loaded unless the build injected a Cloudflare Web Analytics
 * token, so local development and forks stay silent.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly document = inject(DOCUMENT);
  private readonly consent = inject(CookieConsentService);
  private started = false;
  private tracking = false;

  start(): void {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return;
    const config = window.__ATLAS_ANALYTICS__;
    if (!config?.cloudflare) return;
    effect(() => {
      if (!this.tracking && this.consent.analyticsAllowed()) {
        this.tracking = true;
        this.loadCloudflare(config.cloudflare!);
      }
    });
  }

  private loadCloudflare(token: string): void {
    const script = this.document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token }));
    this.document.head.appendChild(script);
  }
}
