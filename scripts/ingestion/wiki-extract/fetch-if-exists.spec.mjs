import assert from 'node:assert/strict';
import test from 'node:test';

import { fetchArticleIfExists } from './article.mjs';

// b800a02e: título inexistente pula só o candidato; outra falha continua derrubando o lote.
test('título inexistente devolve null; outras falhas propagam', async () => {
  const missing = async (lang, title) => {
    throw new Error(`Artigo inexistente: ${lang}:${title}`);
  };
  assert.equal(await fetchArticleIfExists('en', 'Nope', null, missing), null);
  const broken = async () => {
    throw new Error('HTTP 503');
  };
  await assert.rejects(fetchArticleIfExists('pt', 'X', null, broken), /HTTP 503/);
  const ok = async (lang, title) => ({ url: `${lang}/${title}` });
  assert.deepEqual(await fetchArticleIfExists('pt', 'X', null, ok), { url: 'pt/X' });
});
