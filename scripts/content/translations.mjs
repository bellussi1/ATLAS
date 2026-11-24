import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  entityTranslationSource,
  translationCatalogueSchema,
  translationEntityShardSchema,
  translationGlossarySchema,
  translationManifestSchema,
} from '../../src/app/core/content/models/content-translation.ts';

export const translationsRoot = fileURLToPath(
  new URL('../../content/translations', import.meta.url),
);

export function translationDigest(entity) {
  return createHash('sha256')
    .update(JSON.stringify(entityTranslationSource(entity)))
    .digest('hex');
}

export async function readTranslationGlossary(locale = 'en', directory = translationsRoot) {
  const manifest = translationManifestSchema.parse(
    JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8')),
  );
  const file = manifest.glossaries?.[locale];
  if (!file) return null;
  return translationGlossarySchema.parse(JSON.parse(await readFile(join(directory, file), 'utf8')));
}

export async function readTranslationCatalogue(directory = translationsRoot) {
  const manifest = translationManifestSchema.parse(
    JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8')),
  );
  const entries = [];
  const seen = new Set();
  for (const locale of manifest.locales) {
    if (locale === manifest.defaultLocale) continue;
    const entitiesDir = join(directory, locale, 'entities');
    const files = (
      await readdir(entitiesDir).catch((error) => {
        if (error.code === 'ENOENT') return [];
        throw error;
      })
    )
      .filter((name) => name.endsWith('.json'))
      .sort();
    for (const file of files) {
      const shard = translationEntityShardSchema.parse(
        JSON.parse(await readFile(join(entitiesDir, file), 'utf8')),
      );
      if (shard.locale !== locale) {
        throw new Error(
          `Shard de tradução ${file} declara idioma ${shard.locale}, esperado ${locale}.`,
        );
      }
      for (const entry of shard.entries) {
        const key = `${entry.entityId}:${entry.locale}`;
        if (seen.has(key)) throw new Error(`Tradução duplicada no catálogo particionado: ${key}`);
        seen.add(key);
        entries.push(entry);
      }
    }
  }
  return translationCatalogueSchema.parse({
    schemaVersion: 1,
    defaultLocale: manifest.defaultLocale,
    locales: manifest.locales,
    entries,
  });
}

export function compileTranslationsDetailed(input, graph) {
  const catalogue = translationCatalogueSchema.parse(input);
  const entities = new Map(graph.atlases.flatMap((a) => a.entities).map((e) => [e.id, e]));
  const approved = [];
  const pending = [];
  const stale = [];
  for (const entry of catalogue.entries) {
    const entity = entities.get(entry.entityId);
    if (!entity) throw Error(`Tradução sem entidade: ${entry.entityId}`);
    const expectedDigest = translationDigest(entity);
    const expectedSourceLocale = entity.textLocale ?? 'und';
    const reasons = [];
    if (entry.sourceRevision !== entity.revision) reasons.push('sourceRevision');
    if (entry.sourceDigest !== expectedDigest) reasons.push('sourceDigest');
    if (entry.sourceLocale !== expectedSourceLocale) reasons.push('sourceLocale');
    if (reasons.length > 0) {
      stale.push({
        entityId: entry.entityId,
        locale: entry.locale,
        domain: 'entities',
        reasons,
        expectedRevision: entity.revision,
        actualRevision: entry.sourceRevision,
        expectedDigest,
        actualDigest: entry.sourceDigest,
        expectedSourceLocale,
        actualSourceLocale: entry.sourceLocale,
        reviewStatus: entry.review.status,
      });
      continue;
    }
    if (entry.review.status === 'approved') approved.push(entry);
    else pending.push(entry);
  }
  return { approved, pending, stale };
}

export function compileTranslations(input, graph) {
  return compileTranslationsDetailed(input, graph).approved;
}
