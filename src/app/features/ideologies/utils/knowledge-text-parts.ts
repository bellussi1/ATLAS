import { terms } from '@ideologies/data/knowledge-vocabulary';
import { type KnowledgeTerm, type TextPart } from '@ideologies/models/knowledge-term';
import { compileContextText } from '@shared/ui/knowledge-context/context-text-parts';

/**
 * A reading renders every paragraph with the same vocabulary. Building the alternation and the
 * lookup table once per vocabulary turns a per-paragraph cost into a per-page one.
 */
const compiledCache = new WeakMap<
  readonly KnowledgeTerm[],
  ReturnType<typeof compileContextText>
>();

export function knowledgeTextParts(
  text: string,
  vocabulary: readonly KnowledgeTerm[] = terms,
): TextPart[] {
  let split = compiledCache.get(vocabulary);
  if (!split) {
    split = compileContextText(vocabulary, 'first');
    compiledCache.set(vocabulary, split);
  }
  return split(text, 4);
}
