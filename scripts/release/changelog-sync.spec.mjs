import assert from 'node:assert/strict';
import test from 'node:test';

import { buildReleases } from './changelog-sync.mjs';

const curated = (version) => ({
  version,
  date: '01/11/2026',
  isoDate: '2026-11-01',
  title: `Curada ${version}`,
  summary: 'texto do leitor',
  curated: true,
  sections: [],
});

// 045d1937: entrada curada sem tag no clone (tag ainda não criada) não pode sumir do changelog.
test('preserva entrada curada sem tag e mantém a ordem semver decrescente', () => {
  const tags = [
    { tag: 'v0.18.0', date: '2026-11-10' },
    { tag: 'v0.16.0', date: '2026-10-01' },
  ];
  const existingByVersion = new Map([['v0.17.0', curated('v0.17.0')]]);
  const releases = buildReleases({
    tags,
    existingByVersion,
    logFor: () => 'feat(acervo): busca nova\nchore: arruma',
  });
  assert.deepEqual(
    releases.map((entry) => entry.version),
    ['v0.18.0', 'v0.17.0', 'v0.16.0'],
  );
  assert.equal(releases[1].title, 'Curada v0.17.0');
});

test('entrada não curada sem tag é descartada; tag gera seções a partir do log', () => {
  const releases = buildReleases({
    tags: [{ tag: 'v1.0.0', date: '2026-11-20' }],
    existingByVersion: new Map([['v0.9.0', { ...curated('v0.9.0'), curated: false }]]),
    logFor: () => 'feat(acervo): busca nova\nfix(ci): ignora',
  });
  assert.deepEqual(
    releases.map((entry) => entry.version),
    ['v1.0.0'],
  );
  assert.deepEqual(releases[0].sections, [
    { title: 'Novidades', items: [{ scope: 'Acervo', text: 'Busca nova.' }] },
  ]);
});
