import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { sha256Hex } from '../content/r2-content.mjs';
import {
  backupSet,
  objectKey,
  pruneBackupObjects,
  restoreSet,
  scanDirectory,
} from './drafts-backup.mjs';

function memoryStorage() {
  const objects = new Map();
  const encodings = new Map();
  return {
    objects,
    encodings,
    puts: [],
    async existing() {
      return new Set(objects.keys());
    },
    async listObjects() {
      return [...objects.entries()]
        .filter(([key]) => key.startsWith('backup/objects/'))
        .map(([key, body]) => ({ key, size: body.byteLength }));
    },
    async put(key, body, _contentType, _cacheControl, options = {}) {
      this.puts.push(key);
      objects.set(key, Buffer.from(body));
      if (options.contentEncoding) encodings.set(key, options.contentEncoding);
    },
    async get(key) {
      return objects.get(key) ?? null;
    },
    async remove(keys) {
      for (const key of keys) objects.delete(key);
      return keys.length;
    },
  };
}

async function fixture() {
  const directory = await mkdtemp(join(tmpdir(), 'drafts-'));
  await mkdir(join(directory, 'nested'));
  await writeFile(join(directory, 'a.json'), '{"a":1}');
  await writeFile(join(directory, 'nested', 'b.json'), '{"b":2}');
  await writeFile(join(directory, 'copy.json'), '{"a":1}');
  return directory;
}

test('o backup é incremental e sobe cada hash uma vez', async () => {
  const directory = await fixture();
  const storage = memoryStorage();
  const first = await backupSet({ set: 'queues', directory, storage });
  assert.deepEqual([first.files, first.uploaded], [3, 2]);
  storage.puts.length = 0;
  const second = await backupSet({ set: 'queues', directory, storage });
  assert.equal(second.uploaded, 0);
  assert.deepEqual(storage.puts, ['backup/queues/index.json']);
});

test('o dry-run não grava nada', async () => {
  const directory = await fixture();
  const storage = memoryStorage();
  const result = await backupSet({ set: 'queues', directory, storage, dryRun: true });
  assert.equal(result.uploaded, 2);
  assert.equal(storage.puts.length, 0);
});

test('a restauração devolve os arquivos e rejeita objeto adulterado', async () => {
  const directory = await fixture();
  const storage = memoryStorage();
  await backupSet({ set: 'queues', directory, storage });
  const destination = await mkdtemp(join(tmpdir(), 'restore-'));
  await restoreSet({ set: 'queues', destination, storage });
  assert.equal(await readFile(join(destination, 'nested', 'b.json'), 'utf8'), '{"b":2}');
  storage.objects.set(objectKey(sha256Hex(Buffer.from('{"b":2}'))), Buffer.from('tampered'));
  await assert.rejects(() => restoreSet({ set: 'queues', destination, storage }), /integridade/);
});

test('um diretório ausente produz conjunto vazio', async () => {
  assert.deepEqual(await scanDirectory(join(tmpdir(), 'nao-existe-atlas')), []);
});

test('backup comprime payloads repetitivos e restaura legado sem gzip e objetos comprimidos', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'drafts-gzip-'));
  const bigText = JSON.stringify({ repeated: 'atlas-historia-politica-'.repeat(40) });
  await writeFile(join(directory, 'big.json'), bigText);
  const storage = memoryStorage();
  await backupSet({ set: 'queues', directory, storage });
  const bigKey = objectKey(sha256Hex(Buffer.from(bigText)));
  assert.equal(storage.encodings.get(bigKey), 'gzip');
  assert.ok(storage.objects.get(bigKey).byteLength < Buffer.byteLength(bigText));

  // Add an uncompressed legacy object and verify both restore identically.
  const legacyDir = await mkdtemp(join(tmpdir(), 'drafts-legacy-'));
  await writeFile(join(legacyDir, 'small.json'), '{"ok":1}');
  const legacySha = sha256Hex(Buffer.from('{"ok":1}'));
  storage.objects.set(objectKey(legacySha), Buffer.from('{"ok":1}'));
  storage.objects.set(
    'backup/runs/index.json',
    Buffer.from(JSON.stringify({ entries: { 'small.json': { sha256: legacySha, bytes: 8 } } })),
  );

  const destQueues = await mkdtemp(join(tmpdir(), 'restore-q-'));
  const destRuns = await mkdtemp(join(tmpdir(), 'restore-r-'));
  await restoreSet({ set: 'queues', destination: destQueues, storage });
  await restoreSet({ set: 'runs', destination: destRuns, storage });
  assert.equal(await readFile(join(destQueues, 'big.json'), 'utf8'), bigText);
  assert.equal(await readFile(join(destRuns, 'small.json'), 'utf8'), '{"ok":1}');
});

test('pruneBackupObjects remove apenas órfãos e preserva compartilhados entre sets', async () => {
  const queuesDir = await mkdtemp(join(tmpdir(), 'drafts-prune-q-'));
  const runsDir = await mkdtemp(join(tmpdir(), 'drafts-prune-r-'));
  await writeFile(join(queuesDir, 'shared.json'), '{"shared":true}');
  await writeFile(join(runsDir, 'shared.json'), '{"shared":true}');
  await writeFile(join(runsDir, 'only-run.json'), '{"run":1}');
  const storage = memoryStorage();
  await backupSet({ set: 'queues', directory: queuesDir, storage });
  await backupSet({ set: 'runs', directory: runsDir, storage });

  const orphanKey = objectKey('f'.repeat(64));
  storage.objects.set(orphanKey, Buffer.from('dead-data'));

  const dry = await pruneBackupObjects({ sets: ['queues', 'runs'], storage, dryRun: true });
  assert.equal(dry.removable, 1);
  assert.equal(dry.removed, 0);
  assert.ok(storage.objects.has(orphanKey));

  const applied = await pruneBackupObjects({ sets: ['queues', 'runs'], storage, dryRun: false });
  assert.equal(applied.removed, 1);
  assert.ok(!storage.objects.has(orphanKey));
  assert.equal((await storage.listObjects()).length, 2);
});
