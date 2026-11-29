import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { totalSpent } from './state.mjs';

const state = (usd) => JSON.stringify({ spend: { usd } });

// 373b2cfd: arquivos soltos ao lado das pastas (relatórios, README) não podem entrar na soma.
test('totalSpent soma só STATE.json de diretórios e ignora arquivos soltos', async () => {
  const root = await mkdtemp(join(tmpdir(), 'atlas-state-'));
  await mkdir(join(root, 'generated/pipeline/marxismo'), { recursive: true });
  await writeFile(join(root, 'generated/pipeline/marxismo/STATE.json'), state(1.5));
  await writeFile(join(root, 'generated/pipeline/README.md'), '# notas');
  await mkdir(join(root, 'generated/eval/rodada-1/haiku'), { recursive: true });
  await writeFile(join(root, 'generated/eval/rodada-1/haiku/STATE.json'), state(0.25));
  await writeFile(join(root, 'generated/eval/rodada-1/revisao.md'), '# revisão');
  await writeFile(join(root, 'generated/eval/resumo.json'), '{}');
  assert.equal(await totalSpent(root), 1.75);
});

test('totalSpent é zero quando não há pipeline nem avaliação', async () => {
  assert.equal(await totalSpent(await mkdtemp(join(tmpdir(), 'atlas-state-empty-'))), 0);
});
