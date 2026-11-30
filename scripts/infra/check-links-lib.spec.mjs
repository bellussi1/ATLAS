import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import test from 'node:test';

import { checkDocuments, extractDocumentInfo } from './check-links-lib.mjs';

const root = resolve('/srv/dist');
const page = (html) => extractDocumentInfo(html);

function check({ pages, assets = {}, sourceAnchors = new Set() }) {
  const documents = new Map(
    Object.entries(pages).map(([path, html]) => [join(root, path), page(html)]),
  );
  const files = new Map(Object.entries(assets).map(([path, html]) => [join(root, path), html]));
  return checkDocuments({
    root,
    documents,
    sourceAnchors,
    isFile: async (target) => {
      if (!files.has(target)) throw new Error('ENOENT');
      return true;
    },
    readText: async (target) => files.get(target),
  });
}

// d456030c: /fontes é paginada; âncora de fonte do release vale mesmo fora da primeira página.
test('âncora de fonte publicada no release passa; fonte desconhecida continua erro', async () => {
  const pages = {
    'index.html': '<a href="/fontes#source-q42">a</a><a href="/fontes#source-nada">b</a>',
    'fontes/index.html': '<h1 id="topo">Fontes</h1>',
  };
  const errors = await check({ pages, sourceAnchors: new Set(['source-q42']) });
  assert.deepEqual(errors, [`${join(root, 'index.html')}: âncora /fontes#source-nada`]);
});

// 421414d2: âncora apontando para um ativo HTML fora do prerender também é conferida.
test('âncora inexistente em ativo HTML é erro; existente passa', async () => {
  const pages = {
    'index.html': '<a href="/docs/a.html#ok">a</a><a href="/docs/a.html#falta">b</a>',
  };
  const errors = await check({ pages, assets: { 'docs/a.html': '<p id="ok">x</p>' } });
  assert.deepEqual(errors, [`${join(root, 'index.html')}: âncora /docs/a.html#falta`]);
});

test('destino inexistente é erro de destino', async () => {
  const errors = await check({ pages: { 'index.html': '<a href="/sumiu">x</a>' } });
  assert.deepEqual(errors, [`${join(root, 'index.html')}: destino /sumiu`]);
});
