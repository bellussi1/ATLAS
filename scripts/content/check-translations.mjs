#!/usr/bin/env node
import './register-source-modules.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

import { entityTranslationSource } from '../../src/app/core/content/models/content-translation.ts';
import { auditReviewSeals } from './review-seals.mjs';
import { readSourceGraph } from './source-graph.mjs';
import {
  compileTranslationsDetailed,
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

function hasLiteralQuote(text) {
  return /“[^”]{15,}”|«[^»]{15,}»/.test(text);
}

/**
 * Audits schema/targets (via compileTranslationsDetailed), review seals, structural parity,
 * preserved years/links, quote disclosures, and glossary consistency across translations.
 */
export function auditTranslations({ catalogue, graph, glossaries = {}, strictGlossary = false }) {
  const { approved, pending, stale } = compileTranslationsDetailed(catalogue, graph);
  const entities = new Map(graph.atlases.flatMap((a) => a.entities).map((e) => [e.id, e]));
  const staleKeys = new Set(stale.map((item) => `${item.entityId}:${item.locale}`));
  const errors = [];
  const warnings = [];

  for (const issue of auditReviewSeals({ translations: catalogue.entries })) {
    errors.push(issue);
  }

  for (const entry of catalogue.entries) {
    const key = `${entry.entityId}:${entry.locale}`;
    if (staleKeys.has(key)) {
      warnings.push(
        `Tradução ${key} marcada como stale (${stale.find((s) => `${s.entityId}:${s.locale}` === key)?.reasons.join(', ')}); aguardando retradução incremental.`,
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

    const srcFlat = flattenTranslatedText(source);
    const outFlat = flattenTranslatedText(target);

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

    if (
      hasLiteralQuote(srcFlat) &&
      entry.review.status === 'approved' &&
      entry.review.method === 'assistant'
    ) {
      const noteHasDisclosure = /assisted translation|tradu[çc][ãa]o assistida/i.test(
        entry.review.note ?? '',
      );
      const textHasDisclosure = /\[assisted translation\]/i.test(outFlat);
      if (!noteHasDisclosure && !textHasDisclosure) {
        errors.push(
          `Tradução ${key}: citação literal traduzida por assistente exige aviso explícito de tradução assistida.`,
        );
      }
    }

    const glossary = glossaries[entry.locale];
    if (glossary) {
      for (const term of glossary.entries) {
        const candidates = [term.pt, ...(term.aliasesPt ?? [])];
        if (!candidates.some((candidate) => termPattern(candidate).test(srcFlat))) continue;

        const hasOriginalPt = termPattern(term.pt).test(outFlat);
        for (const forbidden of term.forbiddenEn ?? []) {
          if (!termPattern(forbidden).test(outFlat)) continue;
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
          termPattern(term.en).test(outFlat) ||
          (term.policy.startsWith('keep-original') && hasOriginalPt);
        if (!preferredPresent) {
          const message = `Tradução ${key}: termo preferido do glossário ausente ("${term.pt}" -> "${term.en}").`;
          if (strictGlossary) errors.push(message);
          else warnings.push(message);
        }
      }
    }
  }

  return {
    checked: catalogue.entries.length,
    approved: approved.length,
    pending: pending.length,
    stale: stale.length,
    staleItems: stale,
    warnings,
    errors,
  };
}

async function main() {
  const strictGlossary = process.argv.includes('--strict-glossary');
  const graph = await readSourceGraph();
  const catalogue = await readTranslationCatalogue();
  const glossaries = {};
  for (const locale of catalogue.locales) {
    if (locale === catalogue.defaultLocale) continue;
    const glossary = await readTranslationGlossary(locale);
    if (glossary) glossaries[locale] = glossary;
  }
  const report = auditTranslations({ catalogue, graph, glossaries, strictGlossary });
  console.log(
    `Traduções auditadas: ${report.checked} (${report.approved} aprovadas, ${report.pending} pendentes, ${report.stale} stale); avisos=${report.warnings.length}, erros=${report.errors.length}.`,
  );
  for (const warning of report.warnings) console.warn(`[aviso] ${warning}`);
  for (const error of report.errors) console.error(`[erro] ${error}`);
  if (report.errors.length > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
