import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  compareVersions,
  inferBump,
  nextVersion,
  parseVersion,
  verifyVersion,
} from './version.mjs';

test('calcula SemVer e a primeira release', () => {
  assert.equal(nextVersion('0.0.0', 'patch'), '0.1.0');
  assert.equal(nextVersion('0.4.9', 'patch'), '0.4.10');
  assert.equal(nextVersion('0.4.9', 'minor'), '0.5.0');
  assert.equal(nextVersion('0.4.9', 'major'), '1.0.0');
  assert.equal(compareVersions('1.10.0', '1.9.99'), 1);
  for (const version of ['1.2', '01.2.3', 'v1.2.3', '1.2.3-beta'])
    assert.throws(() => parseVersion(version));
});

test('interpreta Conventional Commits com escopo e breaking change', () => {
  assert.equal(inferBump(['fix(ci): corrige']), 'patch');
  assert.equal(inferBump(['feat(rede): expande']), 'minor');
  assert.equal(inferBump(['feat(api)!: altera']), 'major');
  assert.equal(inferBump(['fix: muda\n\nBREAKING CHANGE: contrato']), 'major');
});

test('bloqueia versão repetida, regressiva ou tag existente', () => {
  assert.throws(() => verifyVersion('1.0.0', '1.0.0', []));
  assert.throws(() => verifyVersion('0.9.0', '1.0.0', []));
  assert.throws(() => verifyVersion('1.1.0', '1.0.0', ['v1.1.0']));
  assert.doesNotThrow(() => verifyVersion('0.1.0', undefined, []));
});

test('CLI prepara os três arquivos, verifica o lock e recusa tag repetida', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'atlas-release-'));
  const git = (...args) => execFileSync('git', args, { cwd, stdio: 'pipe' });
  const cli = fileURLToPath(new URL('./version.mjs', import.meta.url));
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { cwd, stdio: 'pipe' });
  await writeFile(join(cwd, 'package.json'), JSON.stringify({ version: '0.0.0' }));
  await writeFile(
    join(cwd, 'package-lock.json'),
    JSON.stringify({ version: '0.0.0', packages: { '': { version: '0.0.0' } } }),
  );
  git('init', '-b', 'release/0.1.0');
  git('config', 'user.name', 'Release Test');
  git('config', 'user.email', 'release@example.invalid');
  git('add', '.');
  git('commit', '-m', 'feat: primeira entrega');
  run('prepare');
  const pkg = JSON.parse(await readFile(join(cwd, 'package.json'), 'utf8'));
  const lock = JSON.parse(await readFile(join(cwd, 'package-lock.json'), 'utf8'));
  assert.equal(pkg.version, '0.1.0');
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages[''].version, pkg.version);
  assert.match(
    await readFile(join(cwd, 'CHANGELOG.md'), 'utf8'),
    /## 0\.1\.0\s+- feat: primeira entrega/,
  );
  run('check');
  git('tag', 'v0.1.0');
  assert.throws(() => run('check'));
});
