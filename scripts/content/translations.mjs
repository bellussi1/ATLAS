import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  entityTranslationSource,
  itineraryTranslationSchema,
  itineraryTranslationSource,
  readingTranslationSchema,
  readingTranslationSource,
  translationCatalogueSchema,
  translationEntityShardSchema,
  translationGlossarySchema,
  translationManifestSchema,
} from '../../src/app/core/content/models/content-translation.ts';

export const translationsRoot = fileURLToPath(
  new URL('../../content/translations', import.meta.url),
);

function digestSource(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export function translationDigest(entity) {
  return digestSource(entityTranslationSource(entity));
}

export function itineraryTranslationDigest(itinerary) {
  return digestSource(itineraryTranslationSource(itinerary));
}

export function readingTranslationDigest(page, supplement) {
  return digestSource(readingTranslationSource(page, supplement));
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

async function readDomainTranslations(domain, schema, directory = translationsRoot) {
  const manifest = translationManifestSchema.parse(
    JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8')),
  );
  const entries = [];
  const seen = new Set();
  for (const locale of manifest.locales) {
    if (locale === manifest.defaultLocale) continue;
    const domainDir = join(directory, locale, domain);
    const files = (
      await readdir(domainDir).catch((error) => {
        if (error.code === 'ENOENT') return [];
        throw error;
      })
    )
      .filter((name) => name.endsWith('.json'))
      .sort();
    for (const file of files) {
      const entry = schema.parse(JSON.parse(await readFile(join(domainDir, file), 'utf8')));
      if (entry.locale !== locale || entry.locale === entry.sourceLocale) {
        throw new Error(
          `Tradução ${domain}/${file} declara idioma ${entry.locale}, esperado ${locale}.`,
        );
      }
      if (`${entry.slug}.json` !== file) {
        throw new Error(
          `Tradução ${domain}/${file} declara slug "${entry.slug}", divergente do arquivo.`,
        );
      }
      if (entry.review.status === 'approved' && entry.review.reviewedAt < entry.preparedAt) {
        throw new Error(`Revisão não pode anteceder a preparação em ${domain}/${file}.`);
      }
      const key = `${entry.slug}:${entry.locale}`;
      if (seen.has(key)) throw new Error(`Tradução duplicada em ${domain}: ${key}`);
      seen.add(key);
      entries.push(entry);
    }
  }
  return {
    schemaVersion: 2,
    defaultLocale: manifest.defaultLocale,
    locales: manifest.locales,
    entries,
  };
}

export function readItineraryTranslations(directory = translationsRoot) {
  return readDomainTranslations('itineraries', itineraryTranslationSchema, directory);
}

export function readReadingTranslations(directory = translationsRoot) {
  return readDomainTranslations('readings', readingTranslationSchema, directory);
}

export function compileItineraryTranslationsDetailed(input, itineraries) {
  const entries = Array.isArray(input) ? input : (input?.entries ?? []);
  const bySlug = new Map(itineraries.map((itinerary) => [itinerary.slug, itinerary]));
  const approved = [];
  const pending = [];
  const stale = [];
  for (const raw of entries) {
    const entry = itineraryTranslationSchema.parse(raw);
    const itinerary = bySlug.get(entry.slug);
    if (!itinerary) throw new Error(`Tradução sem itinerário: ${entry.slug}`);
    if (entry.itineraryId !== itinerary.id) {
      throw new Error(
        `Tradução de itinerário ${entry.slug} aponta para id ${entry.itineraryId}, esperado ${itinerary.id}.`,
      );
    }
    const expectedDigest = itineraryTranslationDigest(itinerary);
    const expectedVersion = itinerary.version;
    const expectedSourceLocale = 'pt-BR';
    const reasons = [];
    if (entry.sourceVersion !== expectedVersion) reasons.push('sourceVersion');
    if (entry.sourceDigest !== expectedDigest) reasons.push('sourceDigest');
    if (entry.sourceLocale !== expectedSourceLocale) reasons.push('sourceLocale');
    if (reasons.length > 0) {
      stale.push({
        domain: 'itineraries',
        slug: entry.slug,
        itineraryId: entry.itineraryId,
        locale: entry.locale,
        reasons,
        expectedVersion,
        actualVersion: entry.sourceVersion,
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

export function compileReadingTranslationsDetailed(input, readings) {
  const entries = Array.isArray(input) ? input : (input?.entries ?? []);
  const bySlug = new Map(readings.map((reading) => [reading.slug, reading]));
  const approved = [];
  const pending = [];
  const stale = [];
  for (const raw of entries) {
    const entry = readingTranslationSchema.parse(raw);
    const reading = bySlug.get(entry.slug);
    if (!reading) throw new Error(`Tradução sem leitura: ${entry.slug}`);
    if (entry.readingId !== reading.page.id) {
      throw new Error(
        `Tradução de leitura ${entry.slug} aponta para id ${entry.readingId}, esperado ${reading.page.id}.`,
      );
    }
    const expectedDigest = readingTranslationDigest(reading.page, reading.supplement);
    const expectedUpdatedAt = reading.page.review.updatedAt;
    const expectedSourceLocale = 'pt-BR';
    const reasons = [];
    if (entry.sourceUpdatedAt !== expectedUpdatedAt) reasons.push('sourceUpdatedAt');
    if (entry.sourceDigest !== expectedDigest) reasons.push('sourceDigest');
    if (entry.sourceLocale !== expectedSourceLocale) reasons.push('sourceLocale');
    if (reasons.length > 0) {
      stale.push({
        domain: 'readings',
        slug: entry.slug,
        readingId: entry.readingId,
        locale: entry.locale,
        reasons,
        expectedUpdatedAt,
        actualUpdatedAt: entry.sourceUpdatedAt,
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
