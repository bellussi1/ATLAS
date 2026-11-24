import { inject, Injector } from '@angular/core';
import { type ActivatedRouteSnapshot, type ResolveFn } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';
import { firstValueFrom } from 'rxjs';

function requestedLocale(route: ActivatedRouteSnapshot, injector: Injector): string | null {
  const param = route.queryParamMap.get('idioma');
  if (param) return param;
  const active = injector.get(I18nService).locale();
  return active === 'pt-BR' ? null : active;
}

export const knowledgeContentResolver: ResolveFn<unknown> = async (route) => {
  const injector = inject(Injector);
  const { ContentRepository } =
    await import('@core/content/repositories/content-repository.service');
  const repository = injector.get(ContentRepository);
  const graph = await firstValueFrom(repository.loadKnowledgeGraph());
  if (requestedLocale(route, injector) === 'en') {
    await repository.loadLocaleEntities('en').catch(() => null);
  }
  return graph;
};

/**
 * Readings and records need the graph, relations and the id index, not the explorer's full-text
 * index; the release's lean bundle carries them without that weight.
 */
export const readingContentResolver: ResolveFn<unknown> = async (route) => {
  const injector = inject(Injector);
  const { ContentRepository } =
    await import('@core/content/repositories/content-repository.service');
  const repository = injector.get(ContentRepository);
  const graph = await firstValueFrom(repository.loadReadingGraph());
  if (requestedLocale(route, injector) === 'en') {
    const slug = route.paramMap.get('slug');
    const entity = slug ? repository.findEntityBySlug(slug, graph) : undefined;
    if (entity) {
      await repository.loadLocaleEntity('en', entity.id).catch(() => null);
    } else if (!slug) {
      await repository.loadLocaleEntities('en').catch(() => null);
    }
  }
  return graph;
};

/**
 * Single reading routes load only that reading's self-contained package when the release has it,
 * falling back to `readingBundle` or `bundle`.
 */
export const dossierContentResolver: ResolveFn<unknown> = (route) => {
  const injector = inject(Injector);
  const slug = route.data['slug'] ?? route.paramMap.get('slug');
  return import('@core/content/repositories/content-repository.service').then(
    ({ ContentRepository }) =>
      firstValueFrom(
        typeof slug === 'string' && slug.length > 0
          ? injector.get(ContentRepository).loadDossierGraph(slug)
          : injector.get(ContentRepository).loadReadingGraph(),
      ),
  );
};

/** /grafos needs the collections and layouts; search and adjacency stay on the release. */
export const networkContentResolver: ResolveFn<unknown> = () => {
  const injector = inject(Injector);
  return import('@core/content/repositories/content-repository.service').then(
    ({ ContentRepository }) => firstValueFrom(injector.get(ContentRepository).loadNetworkGraph()),
  );
};
