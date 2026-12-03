import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, EnvironmentInjector, ErrorHandler, inject, PLATFORM_ID } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';

import { tourIdForUrl } from './tour-routes';

/** Keep the launcher and tour steps out of the common bundle and out of server initialization. */
export function initializeTours(): void {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
  const router = inject(Router);
  const injector = inject(EnvironmentInjector);
  const destroyRef = inject(DestroyRef);
  const errors = inject(ErrorHandler);
  let loading = false;
  const subscription = router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
    if (!(event instanceof NavigationEnd) || loading || !tourIdForUrl(event.urlAfterRedirects)) {
      return;
    }
    loading = true;
    void import('./tour.service')
      .then(({ TourService }) => {
        if (destroyRef.destroyed) return;
        injector.get(TourService).init();
        subscription.unsubscribe();
      })
      .catch((error: unknown) => {
        loading = false;
        if (!destroyRef.destroyed) errors.handleError(error);
      });
  });
}
