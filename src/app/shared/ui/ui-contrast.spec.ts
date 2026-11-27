import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const tokenFiles = ['src/styles/tokens/_primitives.scss', 'src/styles/tokens/_semantic.scss'];
const primitiveContent = readFileSync(resolve(process.cwd(), tokenFiles[0]), 'utf8');
const semanticContent = readFileSync(resolve(process.cwd(), tokenFiles[1]), 'utf8');

function extractDeclarations(css: string): Map<string, string> {
  return new Map(
    [...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  );
}

const darkBlockMatch = semanticContent.match(/@mixin dark-theme-tokens\s*\{([\s\S]*?)\n\}/);
const lightSection = darkBlockMatch
  ? semanticContent.slice(0, darkBlockMatch.index)
  : semanticContent;
const lightDeclarations = extractDeclarations(`${primitiveContent}\n${lightSection}`);
const darkDeclarations = new Map([
  ...lightDeclarations,
  ...extractDeclarations(darkBlockMatch?.[1] ?? ''),
]);

/** Follows `var(--x)` references until a six-digit hex colour, so semantic tokens resolve to primitives. */
function resolveToken(
  declarations: Map<string, string>,
  name: string,
  seen = new Set<string>(),
): string | undefined {
  const value = declarations.get(name);
  if (!value || seen.has(name)) return undefined;
  if (/^#[\da-fA-F]{6}$/.test(value)) return value;
  const reference = value.match(/^var\(--([\w-]+)\)$/);
  return reference ? resolveToken(declarations, reference[1], new Set(seen).add(name)) : undefined;
}

function buildTokens(declarations: Map<string, string>): Record<string, string> {
  return Object.fromEntries(
    [...declarations.keys()].flatMap((name) => {
      const value = resolveToken(declarations, name);
      return value ? [[name, value]] : [];
    }),
  );
}

const tokens = buildTokens(lightDeclarations);
const darkTokens = buildTokens(darkDeclarations);

function luminance(color: string): number {
  const channels = color.match(/[\da-f]{2}/gi)!.map((value) => parseInt(value, 16) / 255);
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe('semantic design token contrast', () => {
  const pairs: readonly [string, string, number][] = [
    ['color-ink', 'color-canvas', 4.5],
    ['color-ink', 'color-teal-paper', 4.5],
    ['color-ink', 'color-ochre-paper', 4.5],
    ['color-ink', 'color-rose-paper', 4.5],
    ['color-on-strong-surface', 'color-indigo', 4.5],
    ['color-ochre-paper', 'color-indigo', 3],
    ['color-ink', 'color-surface', 4.5],
    ['color-ink', 'color-surface-raised', 4.5],
    ['color-ink', 'color-surface-subtle', 4.5],
    ['color-ink-muted', 'color-canvas', 4.5],
    ['color-ink-muted', 'color-surface', 4.5],
    ['color-ink-muted', 'color-surface-raised', 4.5],
    ['color-ink-muted', 'color-surface-subtle', 4.5],
    ['color-accent', 'color-canvas', 4.5],
    ['color-accent', 'color-surface', 4.5],
    ['color-accent', 'color-surface-raised', 4.5],
    ['color-accent', 'color-surface-subtle', 4.5],
    ['color-focus', 'color-surface', 3],
    ['color-focus', 'color-surface-raised', 3],
    ['color-border-strong', 'color-surface-raised', 3],
    ['color-info', 'color-info-surface', 4.5],
    ['color-success', 'color-success-surface', 4.5],
    ['color-warning', 'color-warning-surface', 4.5],
    ['color-danger', 'color-danger-surface', 4.5],
    ['color-on-strong-surface', 'color-accent', 4.5],
    ['color-on-strong-surface', 'color-accent-hover', 4.5],
    ['color-on-strong-surface', 'color-cartographic', 4.5],
    ['color-on-strong-surface', 'color-archive', 4.5],
    ['color-ink', 'color-orange-paper', 4.5],
    ['color-ochre-strong', 'color-canvas', 3],
    ['color-tradition-rose', 'color-canvas', 4.5],
    ['color-tradition-stone', 'color-canvas', 4.5],
    ['color-tradition-ochre', 'color-canvas', 4.5],
    ['color-tradition-moss', 'color-canvas', 4.5],
    ['color-violet', 'color-canvas', 4.5],
    ['color-indigo', 'color-canvas', 4.5],
    ['color-info', 'color-canvas', 4.5],
    // Relation families draw lines over paper: every family colour keeps 3:1.
    ['color-steel', 'color-canvas', 3],
    ['color-moss', 'color-canvas', 3],
    ['color-accent', 'color-canvas', 3],
    ['color-border-strong', 'color-canvas', 3],
    ['text-on-stamp-cal', 'surface-stamp-cal', 4.5],
    ['text-on-stamp', 'surface-stamp-ocre', 4.5],
    ['text-on-stamp', 'surface-stamp-mata', 4.5],
    ['text-on-stamp', 'surface-stamp-rosa', 4.5],
    ['text-on-stamp', 'surface-stamp-urucum', 4.5],
    ['text-on-stamp-vermelho', 'surface-stamp-vermelho', 4.5],
    ['text-on-stamp-jenipapo', 'surface-stamp-jenipapo', 4.5],
    ['text-on-poster', 'surface-poster', 4.5],
    ['text-accent-on-poster', 'surface-poster', 4.5],
    // Poster register pairs, guarded before the first poster component ships.
    ['pig-cal-50', 'pig-terra-900', 4.5],
    ['pig-ocre-300', 'pig-terra-900', 4.5],
    ['pig-urucum-300', 'pig-terra-900', 4.5],
    ['pig-mata-300', 'pig-terra-900', 4.5],
    ['pig-rosa-300', 'pig-terra-900', 4.5],
    ['pig-cal-50', 'pig-pau-brasil-500', 4.5],
    ['pig-cal-50', 'pig-mata-700', 4.5],
    ['pig-cal-50', 'pig-jenipapo-700', 4.5],
    ['pig-tinta-900', 'pig-ocre-500', 4.5],
    ['pig-tinta-900', 'pig-mata-300', 4.5],
  ];

  it.each(pairs)(
    'light: %s on %s meets its documented contrast minimum',
    (foreground, background, minimum) => {
      expect(tokens[foreground]).toBeDefined();
      expect(tokens[background]).toBeDefined();
      expect(contrast(tokens[foreground], tokens[background])).toBeGreaterThanOrEqual(minimum);
    },
  );

  it.each(pairs)(
    'dark: %s on %s meets its documented contrast minimum',
    (foreground, background, minimum) => {
      expect(darkTokens[foreground]).toBeDefined();
      expect(darkTokens[background]).toBeDefined();
      expect(contrast(darkTokens[foreground], darkTokens[background])).toBeGreaterThanOrEqual(
        minimum,
      );
    },
  );
});
