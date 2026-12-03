import type { ContextTerm } from '@core/content/queries/context-vocabulary';

interface ContextTextPart {
  text: string;
  term?: ContextTerm;
}

/** Maximum linked terms in one paragraph; the context sheet is focused, so six is enough. */
const MAX_TERMS = 6;

/**
 * Compiles a case-insensitive matcher that keeps multi-word labels together and links each
 * record once per paragraph. Each caller controls which label wins and how many links to show.
 */
export function compileContextText(
  vocabulary: readonly ContextTerm[],
  precedence: 'first' | 'last',
): (text: string, limit: number) => ContextTextPart[] {
  const escaped = vocabulary
    .map((term) => term.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length);
  if (!escaped.length) return (text) => [{ text }];
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${escaped.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const byLabel = new Map<string, ContextTerm>();
  for (const term of vocabulary) {
    const label = term.label.toLocaleLowerCase('pt-BR');
    if (precedence === 'last' || !byLabel.has(label)) byLabel.set(label, term);
  }
  return (text, limit) => {
    const parts: ContextTextPart[] = [];
    const used = new Set<string>();
    let offset = 0;
    // matchAll clones the expression, so every paragraph starts at offset zero.
    for (const match of text.matchAll(pattern)) {
      const term = byLabel.get(match[0].toLocaleLowerCase('pt-BR'));
      if (!term || used.has(term.entityId) || used.size >= limit) continue;
      parts.push({ text: text.slice(offset, match.index) }, { text: match[0], term });
      used.add(term.entityId);
      offset = match.index + match[0].length;
    }
    parts.push({ text: text.slice(offset) });
    return parts;
  };
}

export function contextTextParts(
  text: string,
  vocabulary: readonly ContextTerm[],
): ContextTextPart[] {
  return compileContextText(vocabulary, 'last')(text, MAX_TERMS);
}
