import './register-source-modules.mjs';
import assert from 'node:assert/strict';
import { mkdtemp, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { readSourceGraph, writeSourceGraph } from './source-graph.mjs';

// 5621b099: regravar uma coleção alterada não pode deixar o shard antigo órfão no diretório.
test('writeSourceGraph poda shards de coleção que o manifesto não referencia', async () => {
  const graph = await readSourceGraph();
  const directory = await mkdtemp(join(tmpdir(), 'atlas-source-prune-'));
  await writeSourceGraph(graph, { directory });
  graph.atlases[0].title = `${graph.atlases[0].title} (revisto)`;
  const manifest = await writeSourceGraph(graph, { directory });
  const files = (await readdir(join(directory, 'collections'))).sort();
  assert.deepEqual(files, manifest.collections.map((item) => item.file.split('/')[1]).sort());
});
