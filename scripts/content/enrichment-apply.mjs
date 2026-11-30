// Saídas do `apply-enrichment-drafts.mjs` sem disco: o que reescrever depois de aplicar os rascunhos.

// Afirmações sozinhas só tocam o grafo; relation-categories muda só quando há relação nova.
export function writesFor(tally) {
  return {
    sourceGraph: Boolean(tally.relations || tally.claims),
    relationDecisions: tally.relations > 0,
  };
}
