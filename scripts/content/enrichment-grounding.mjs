// Conferência literal de citações dos rascunhos de enriquecimento contra o corpus local.

/** Accent-, case-, markdown- and whitespace-insensitive form used for literal matching. */
export function normalizeText(value) {
  return (
    String(value ?? '')
      .replace(/\[\[\d+\]\]\([^)]*\)/g, ' ')
      .replace(/\]\([^)]*\)/g, ']')
      .replace(/[[\]*_`]/g, ' ')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLocaleLowerCase('pt-BR')
      // Punctuation and quote styles vary between the model's copy and the markdown.
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  );
}

/**
 * A title (or any verified alias / EN translation) counts when its full normalized form
 * (minus a trailing parenthetical) appears in the quote.
 */
export function namesEntity(quote, title, aliases = []) {
  for (const candidate of [title, ...aliases]) {
    if (!candidate) continue;
    const bare = normalizeText(String(candidate).replace(/\s*\([^)]*\)\s*$/, ''));
    if (bare.length < 3) continue;
    const stem = bare.replace(/(s|es)$/, '');
    if (quote.includes(bare) || (stem.length >= 6 && quote.includes(stem))) return true;
  }
  return false;
}
