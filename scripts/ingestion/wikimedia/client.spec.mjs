import assert from 'node:assert/strict';
import test from 'node:test';

import { getJson } from './client.mjs';

// 08f4bb09: a Wikimedia exige que clientes automatizados digam como contatá-los no User-Agent.
test('User-Agent das requisições Wikimedia informa um contato', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  let userAgent;
  globalThis.fetch = async (_url, init) => {
    userAgent = init.headers['User-Agent'];
    return new Response('{"ok":true}', { headers: { 'content-type': 'application/json' } });
  };
  await getJson('https://www.wikidata.org/wiki/Special:EntityData/Q9061.json');
  assert.match(userAgent, /^ATLAS educational project\/1\.0 \(.+; (https:\/\/\S+|\S+@\S+)\)$/);
});

// e3d22b85: miniaturas do Commons vêm de thumb.wikimedia.org; o host precisa passar pela trava.
test('getResource aceita o host de miniaturas e recusa hosts fora da Wikimedia', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  const seen = [];
  globalThis.fetch = async (url) => {
    seen.push(url);
    return new Response(new Uint8Array([1]), { headers: { 'content-type': 'image/png' } });
  };
  const { getResource } = await import('./client.mjs');
  const result = await getResource('https://thumb.wikimedia.org/a/b/c.png', 'image');
  assert.equal(result.contentType, 'image/png');
  await assert.rejects(getResource('https://thumb.example.org/c.png', 'image'), /não autorizada/);
  assert.deepEqual(seen, ['https://thumb.wikimedia.org/a/b/c.png']);
});
