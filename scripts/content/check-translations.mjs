#!/usr/bin/env node
import './register-source-modules.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

import {
  entityTranslationSource,
  itineraryTranslationSource,
  readingTranslationSource,
} from '../../src/app/core/content/models/content-translation.ts';
import { auditReviewSeals } from './review-seals.mjs';
import { readSourceGraph } from './source-graph.mjs';
import {
  compileItineraryTranslationsDetailed,
  compileReadingTranslationsDetailed,
  compileTranslationsDetailed,
  readItineraryTranslations,
  readReadingTranslations,
  readTranslationCatalogue,
  readTranslationGlossary,
} from './translations.mjs';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const termPattern = (term) =>
  new RegExp(`(?<![\\p{L}\\p{N}_])${escapeRegex(term)}(?![\\p{L}\\p{N}_])`, 'iu');

function countYearTokens(text) {
  const counts = new Map();
  for (const match of text.matchAll(/(?<!\d)(1[0-9]{3}|20[0-9]{2})(?=s|\b|\D|$)/g)) {
    const year = match[1];
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  return counts;
}

function extractUrls(text) {
  const urls = new Set();
  for (const match of text.matchAll(/https?:\/\/[^\s)"'\]]+/g)) urls.add(match[0]);
  for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) urls.add(match[1]);
  return [...urls];
}

function flattenTranslatedText(text) {
  return [
    text.title,
    text.summary,
    text.context,
    ...text.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join('\n');
}

function flattenItineraryText(text) {
  return [
    text.title,
    text.question,
    text.deck,
    text.summary,
    ...(text.coverageNote ? [text.coverageNote] : []),
    ...text.stops.flatMap((stop) => [
      stop.title,
      stop.reason,
      stop.question,
      ...(stop.justification ? [stop.justification] : []),
      ...(stop.gap ? [stop.gap] : []),
    ]),
    ...text.branches.flatMap((branch) => [
      branch.title,
      branch.reason,
      branch.question,
      ...(branch.justification ? [branch.justification] : []),
      ...(branch.exit ? [branch.exit] : []),
    ]),
    ...text.connections.map((conn) => conn.reason),
  ].join('\n');
}

function flattenSideText(side) {
  return [side.title, side.kicker, side.summary, ...side.paragraphs];
}

function flattenReadingBlockText(block, includeWorkTitles = true) {
  if (block.type === 'explorations') {
    return block.items.flatMap((item) => [
      item.title,
      item.kicker,
      item.summary,
      ...item.paragraphs,
    ]);
  }
  if (block.type === 'debate') {
    return block.topics.flatMap((topic) => [
      topic.title,
      topic.scope,
      ...flattenSideText(topic.defence),
      ...flattenSideText(topic.criticism),
      ...flattenSideText(topic.response),
      ...flattenSideText(topic.limits),
    ]);
  }
  if (block.type === 'entities') return Object.values(block.notes);
  if (block.type === 'chronology') return Object.values(block.markerNotes);
  if (block.type === 'reading-path') {
    return block.works.flatMap((work) => [
      ...(includeWorkTitles
        ? [work.title, work.author, ...(work.edition ? [work.edition] : [])]
        : []),
      work.theme,
      work.why,
    ]);
  }
  return [];
}

function flattenReadingText(text, { includeWorkTitles = true } = {}) {
  return [
    text.title,
    text.kicker,
    text.summary,
    text.classificationNote,
    text.identitySignature,
    ...(text.posterFigures?.flatMap((fig) => [...(fig.label ? [fig.label] : []), fig.note]) ?? []),
    ...text.chapters.flatMap((chapter) => [
      chapter.title,
      chapter.kicker,
      ...chapter.narrative,
      ...(chapter.question ? [chapter.question] : []),
      ...(chapter.bridge ? [chapter.bridge] : []),
      ...(chapter.gap ? [chapter.gap] : []),
      ...(chapter.review
        ? [
            chapter.review.question,
            chapter.review.answer,
            chapter.review.rationale,
            ...(chapter.review.revisit?.map((item) => item.why) ?? []),
          ]
        : []),
      ...chapter.blocks.flatMap((block) => flattenReadingBlockText(block, includeWorkTitles)),
    ]),
    ...(text.edges?.flatMap((edge) => [edge.label, edge.context]) ?? []),
    ...(text.positions?.map((position) => position.statement) ?? []),
  ].join('\n');
}

function hasLiteralQuote(text) {
  return /“[^”]{15,}”|«[^»]{15,}»/.test(text);
}

function auditProseRules({
  key,
  srcFlat,
  outFlat,
  glossarySrc = srcFlat,
  glossaryOut = outFlat,
  review,
  glossary,
  strictGlossary,
  errors,
  warnings,
}) {
  const srcYears = countYearTokens(srcFlat);
  const outYears = countYearTokens(outFlat);
  for (const [year, count] of srcYears) {
    if ((outYears.get(year) ?? 0) < count) {
      errors.push(`Tradução ${key}: ano de referência ausente ou alterado (${year}).`);
    }
  }

  for (const url of extractUrls(srcFlat)) {
    if (!outFlat.includes(url)) {
      errors.push(`Tradução ${key}: link/URL de origem ausente na tradução (${url}).`);
    }
  }

  if (hasLiteralQuote(srcFlat) && review.status === 'approved' && review.method === 'assistant') {
    const noteHasDisclosure = /assisted translation|tradu[çc][ãa]o assistida/i.test(
      review.note ?? '',
    );
    const textHasDisclosure = /\[assisted translation\]/i.test(outFlat);
    if (!noteHasDisclosure && !textHasDisclosure) {
      errors.push(
        `Tradução ${key}: citação literal traduzida por assistente exige aviso explícito de tradução assistida.`,
      );
    }
  }

  if (!glossary) return;
  for (const term of glossary.entries) {
    const candidates = [term.pt, ...(term.aliasesPt ?? [])];
    if (!candidates.some((candidate) => termPattern(candidate).test(glossarySrc))) continue;

    const hasOriginalPt = termPattern(term.pt).test(glossaryOut);
    for (const forbidden of term.forbiddenEn ?? []) {
      if (!termPattern(forbidden).test(glossaryOut)) continue;
      const allowedViaKeepOriginal =
        term.policy === 'keep-original-with-gloss' &&
        term.en.toLowerCase().includes(forbidden.toLowerCase()) &&
        hasOriginalPt;
      if (!allowedViaKeepOriginal) {
        errors.push(
          `Tradução ${key}: termo proibido do glossário usado ("${forbidden}" em vez de "${term.en}").`,
        );
      }
    }

    const preferredPresent =
      termPattern(term.en).test(glossaryOut) ||
      (term.policy.startsWith('keep-original') && hasOriginalPt);
    if (!preferredPresent) {
      const message = `Tradução ${key}: termo preferido do glossário ausente ("${term.pt}" -> "${term.en}").`;
      if (strictGlossary) errors.push(message);
      else warnings.push(message);
    }
  }
}

function checkItineraryParity(key, source, target, errors) {
  if (Boolean(source.coverageNote) !== Boolean(target.coverageNote)) {
    errors.push(`Tradução ${key}: coverageNote divergente da origem.`);
  }
  if (target.stops.length !== source.stops.length) {
    errors.push(
      `Tradução ${key}: quantidade de paradas divergente (${target.stops.length} vs ${source.stops.length}).`,
    );
  } else {
    for (let i = 0; i < source.stops.length; i++) {
      if (target.stops[i].id !== source.stops[i].id) {
        errors.push(
          `Tradução ${key}: parada ${i} com id divergente (${target.stops[i].id} vs ${source.stops[i].id}).`,
        );
      }
      if (Boolean(source.stops[i].justification) !== Boolean(target.stops[i].justification)) {
        errors.push(`Tradução ${key}: parada ${source.stops[i].id} com justification divergente.`);
      }
      if (Boolean(source.stops[i].gap) !== Boolean(target.stops[i].gap)) {
        errors.push(`Tradução ${key}: parada ${source.stops[i].id} com gap divergente.`);
      }
    }
  }
  if (target.branches.length !== source.branches.length) {
    errors.push(
      `Tradução ${key}: quantidade de desvios divergente (${target.branches.length} vs ${source.branches.length}).`,
    );
  } else {
    for (let i = 0; i < source.branches.length; i++) {
      if (target.branches[i].id !== source.branches[i].id) {
        errors.push(
          `Tradução ${key}: desvio ${i} com id divergente (${target.branches[i].id} vs ${source.branches[i].id}).`,
        );
      }
    }
  }
  if (target.connections.length !== source.connections.length) {
    errors.push(
      `Tradução ${key}: quantidade de conexões divergente (${target.connections.length} vs ${source.connections.length}).`,
    );
  }
}

function checkReadingParity(key, source, target, errors) {
  const srcFigs = source.posterFigures ?? [];
  const outFigs = target.posterFigures ?? [];
  if (srcFigs.length !== outFigs.length) {
    errors.push(
      `Tradução ${key}: quantidade de posterFigures divergente (${outFigs.length} vs ${srcFigs.length}).`,
    );
  } else {
    for (let i = 0; i < srcFigs.length; i++) {
      if (outFigs[i].assetId !== srcFigs[i].assetId) {
        errors.push(`Tradução ${key}: posterFigure ${i} com assetId divergente.`);
      }
    }
  }

  if (target.chapters.length !== source.chapters.length) {
    errors.push(
      `Tradução ${key}: quantidade de capítulos divergente (${target.chapters.length} vs ${source.chapters.length}).`,
    );
  } else {
    for (let i = 0; i < source.chapters.length; i++) {
      const srcCh = source.chapters[i];
      const outCh = target.chapters[i];
      if (outCh.id !== srcCh.id) {
        errors.push(
          `Tradução ${key}: capítulo ${i} com id divergente (${outCh.id} vs ${srcCh.id}).`,
        );
      }
      if (outCh.narrative.length !== srcCh.narrative.length) {
        errors.push(
          `Tradução ${key}: capítulo ${srcCh.id} com quantidade de parágrafos divergente (${outCh.narrative.length} vs ${srcCh.narrative.length}).`,
        );
      }
      if (Boolean(srcCh.review) !== Boolean(outCh.review)) {
        errors.push(`Tradução ${key}: capítulo ${srcCh.id} com review divergente.`);
      }
      if (outCh.blocks.length !== srcCh.blocks.length) {
        errors.push(
          `Tradução ${key}: capítulo ${srcCh.id} com quantidade de blocos divergente (${outCh.blocks.length} vs ${srcCh.blocks.length}).`,
        );
      } else {
        for (let j = 0; j < srcCh.blocks.length; j++) {
          const sb = srcCh.blocks[j];
          const ob = outCh.blocks[j];
          if (ob.index !== sb.index || ob.type !== sb.type) {
            errors.push(
              `Tradução ${key}: bloco ${srcCh.id}[${j}] divergente (${ob.type}@${ob.index} vs ${sb.type}@${sb.index}).`,
            );
          } else if (sb.type === 'reading-path' && ob.type === 'reading-path') {
            if (ob.works.length !== sb.works.length) {
              errors.push(`Tradução ${key}: reading-path em ${srcCh.id} com obras divergentes.`);
            }
          }
        }
      }
    }
  }

  const srcEdges = source.edges ?? [];
  const outEdges = target.edges ?? [];
  if (srcEdges.length !== outEdges.length) {
    errors.push(
      `Tradução ${key}: quantidade de arestas divergente (${outEdges.length} vs ${srcEdges.length}).`,
    );
  }
  const srcPos = source.positions ?? [];
  const outPos = target.positions ?? [];
  if (srcPos.length !== outPos.length) {
    errors.push(
      `Tradução ${key}: quantidade de posições divergente (${outPos.length} vs ${srcPos.length}).`,
    );
  }
}

/**
 * Audits schema/targets, review seals, structural parity, preserved years/links,
 * quote disclosures, and glossary consistency across entity, itinerary, and reading translations.
 */
export function auditTranslations({
  catalogue,
  graph,
  glossaries = {},
  strictGlossary = false,
  itineraries = [],
  itineraryTranslations = [],
  readings = [],
  readingTranslations = [],
}) {
  const entityCompiled = compileTranslationsDetailed(catalogue, graph);
  const itineraryCompiled = itineraryTranslations.length
    ? compileItineraryTranslationsDetailed(itineraryTranslations, itineraries)
    : { approved: [], pending: [], stale: [] };
  const readingCompiled = readingTranslations.length
    ? compileReadingTranslationsDetailed(readingTranslations, readings)
    : { approved: [], pending: [], stale: [] };

  const entities = new Map(graph.atlases.flatMap((a) => a.entities).map((e) => [e.id, e]));
  const itinerariesBySlug = new Map(itineraries.map((item) => [item.slug, item]));
  const readingsBySlug = new Map(readings.map((item) => [item.slug, item]));

  const entityStaleKeys = new Set(
    entityCompiled.stale.map((item) => `${item.entityId}:${item.locale}`),
  );
  const itineraryStaleKeys = new Set(
    itineraryCompiled.stale.map((item) => `${item.slug}:${item.locale}`),
  );
  const readingStaleKeys = new Set(
    readingCompiled.stale.map((item) => `${item.slug}:${item.locale}`),
  );

  const errors = [];
  const warnings = [];

  const allItineraryEntries = Array.isArray(itineraryTranslations)
    ? itineraryTranslations
    : (itineraryTranslations?.entries ?? []);
  const allReadingEntries = Array.isArray(readingTranslations)
    ? readingTranslations
    : (readingTranslations?.entries ?? []);

  for (const issue of auditReviewSeals({
    translations: [...catalogue.entries, ...allItineraryEntries, ...allReadingEntries],
  })) {
    errors.push(issue);
  }

  for (const entry of catalogue.entries) {
    const key = `${entry.entityId}:${entry.locale}`;
    if (entityStaleKeys.has(key)) {
      const reasons = entityCompiled.stale
        .find((s) => `${s.entityId}:${s.locale}` === key)
        ?.reasons.join(', ');
      warnings.push(
        `Tradução ${key} marcada como stale (${reasons}); aguardando retradução incremental.`,
      );
      continue;
    }
    const entity = entities.get(entry.entityId);
    if (!entity) continue;
    const source = entityTranslationSource(entity);
    const target = entry.text;

    if (target.sections.length !== source.sections.length) {
      errors.push(
        `Tradução ${key}: quantidade de seções divergente (${target.sections.length} vs ${source.sections.length}).`,
      );
    } else {
      for (let i = 0; i < source.sections.length; i++) {
        const expectedCount = source.sections[i].paragraphs.length;
        const actualCount = target.sections[i].paragraphs.length;
        if (actualCount !== expectedCount) {
          errors.push(
            `Tradução ${key}: seção ${i} com quantidade de parágrafos divergente (${actualCount} vs ${expectedCount}).`,
          );
        }
      }
    }

    auditProseRules({
      key,
      srcFlat: flattenTranslatedText(source),
      outFlat: flattenTranslatedText(target),
      review: entry.review,
      glossary: glossaries[entry.locale],
      strictGlossary,
      errors,
      warnings,
    });
  }

  for (const entry of allItineraryEntries) {
    const staleKey = `${entry.slug}:${entry.locale}`;
    const key = `itinerary:${entry.slug}:${entry.locale}`;
    if (itineraryStaleKeys.has(staleKey)) {
      const reasons = itineraryCompiled.stale
        .find((s) => `${s.slug}:${s.locale}` === staleKey)
        ?.reasons.join(', ');
      warnings.push(
        `Tradução ${key} marcada como stale (${reasons}); aguardando retradução incremental.`,
      );
      continue;
    }
    const itinerary = itinerariesBySlug.get(entry.slug);
    if (!itinerary) continue;
    const source = itineraryTranslationSource(itinerary);
    checkItineraryParity(key, source, entry.text, errors);
    auditProseRules({
      key,
      srcFlat: flattenItineraryText(source),
      outFlat: flattenItineraryText(entry.text),
      review: entry.review,
      glossary: glossaries[entry.locale],
      strictGlossary,
      errors,
      warnings,
    });
  }

  for (const entry of allReadingEntries) {
    const staleKey = `${entry.slug}:${entry.locale}`;
    const key = `reading:${entry.slug}:${entry.locale}`;
    if (readingStaleKeys.has(staleKey)) {
      const reasons = readingCompiled.stale
        .find((s) => `${s.slug}:${s.locale}` === staleKey)
        ?.reasons.join(', ');
      warnings.push(
        `Tradução ${key} marcada como stale (${reasons}); aguardando retradução incremental.`,
      );
      continue;
    }
    const reading = readingsBySlug.get(entry.slug);
    if (!reading) continue;
    const source = readingTranslationSource(reading.page, reading.supplement);
    checkReadingParity(key, source, entry.text, errors);
    auditProseRules({
      key,
      srcFlat: flattenReadingText(source),
      outFlat: flattenReadingText(entry.text),
      glossarySrc: flattenReadingText(source, { includeWorkTitles: false }),
      glossaryOut: flattenReadingText(entry.text, { includeWorkTitles: false }),
      review: entry.review,
      glossary: glossaries[entry.locale],
      strictGlossary,
      errors,
      warnings,
    });
  }

  const allStale = [...entityCompiled.stale, ...itineraryCompiled.stale, ...readingCompiled.stale];
  return {
    checked: catalogue.entries.length + allItineraryEntries.length + allReadingEntries.length,
    approved:
      entityCompiled.approved.length +
      itineraryCompiled.approved.length +
      readingCompiled.approved.length,
    pending:
      entityCompiled.pending.length +
      itineraryCompiled.pending.length +
      readingCompiled.pending.length,
    stale: allStale.length,
    staleItems: allStale,
    domains: {
      entities: {
        checked: catalogue.entries.length,
        approved: entityCompiled.approved.length,
        pending: entityCompiled.pending.length,
        stale: entityCompiled.stale.length,
      },
      itineraries: {
        checked: allItineraryEntries.length,
        approved: itineraryCompiled.approved.length,
        pending: itineraryCompiled.pending.length,
        stale: itineraryCompiled.stale.length,
      },
      readings: {
        checked: allReadingEntries.length,
        approved: readingCompiled.approved.length,
        pending: readingCompiled.pending.length,
        stale: readingCompiled.stale.length,
      },
    },
    warnings,
    errors,
  };
}

async function main() {
  const { readdir, readFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const { publishedIdeologies } =
    await import('../../src/app/features/ideologies/data/published-ideologies.ts');
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const strictGlossary = process.argv.includes('--strict-glossary');
  const graph = await readSourceGraph();
  const catalogue = await readTranslationCatalogue();
  const itineraryDir = join(root, 'content/itineraries');
  const itineraryFiles = (await readdir(itineraryDir).catch(() => []))
    .filter((name) => name.endsWith('.json'))
    .sort();
  const itineraries = await Promise.all(
    itineraryFiles.map(async (file) =>
      JSON.parse(await readFile(join(itineraryDir, file), 'utf8')),
    ),
  );
  const readings = await Promise.all(
    Object.entries(publishedIdeologies)
      .filter((entry) => Boolean(entry[1]))
      .map(async ([slug, src]) => ({
        slug,
        page: JSON.parse(await readFile(join(root, src.page), 'utf8')),
        supplement: JSON.parse(await readFile(join(root, src.supplement), 'utf8')),
      })),
  );
  const itineraryCatalogue = await readItineraryTranslations();
  const readingCatalogue = await readReadingTranslations();
  const glossaries = {};
  for (const locale of catalogue.locales) {
    if (locale === catalogue.defaultLocale) continue;
    const glossary = await readTranslationGlossary(locale);
    if (glossary) glossaries[locale] = glossary;
  }
  const report = auditTranslations({
    catalogue,
    graph,
    glossaries,
    strictGlossary,
    itineraries,
    itineraryTranslations: itineraryCatalogue.entries,
    readings,
    readingTranslations: readingCatalogue.entries,
  });
  console.log(
    `Traduções auditadas: ${report.checked} (${report.approved} aprovadas, ${report.pending} pendentes, ${report.stale} stale; entidades=${report.domains.entities.checked}, itinerários=${report.domains.itineraries.checked}, leituras=${report.domains.readings.checked}); avisos=${report.warnings.length}, erros=${report.errors.length}.`,
  );
  for (const warning of report.warnings) console.warn(`[aviso] ${warning}`);
  for (const error of report.errors) console.error(`[erro] ${error}`);
  if (report.errors.length > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
