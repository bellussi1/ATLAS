import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import test from 'node:test';

import { chooseEncoding, resolveRequest } from './preview-server.mjs';

const root = resolve('/srv/dist');
const contentRoot = resolve('/srv/cache');

// 72c5965d: /content vem do cache do release, não do build.
test('/content/ é servido do cache do release e o resto do build', () => {
  assert.deepEqual(resolveRequest('/content/pointer.json', { root, contentRoot }), {
    file: resolve(contentRoot, 'pointer.json'),
    isContent: true,
  });
  assert.deepEqual(resolveRequest('/acervo/index.html', { root, contentRoot }), {
    file: resolve(root, 'acervo/index.html'),
    isContent: false,
  });
  assert.throws(
    () => resolveRequest('/content/../../etc/passwd', { root, contentRoot }),
    /invalid/,
  );
});

// 590b2e88: objetos do release vão como estão, sem brotli no caminho da primeira navegação.
test('conteúdo do release nunca é comprimido; o build é', () => {
  const accepts = 'gzip, deflate, br';
  const size = 5_000_000;
  assert.equal(chooseEncoding({ file: '/c/x.json', isContent: true, size, accepts }), '');
  assert.equal(chooseEncoding({ file: '/d/main.js', isContent: false, size, accepts }), 'br');
  assert.equal(chooseEncoding({ file: '/d/a.js', isContent: false, size: 10, accepts }), '');
  assert.equal(
    chooseEncoding({ file: '/d/a.js', isContent: false, size, accepts: 'gzip' }),
    'gzip',
  );
});
