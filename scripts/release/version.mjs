import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function parseVersion(version) {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version);
  if (!match) throw new Error(`Versão SemVer inválida: ${version}`);
  return match.slice(1).map(Number);
}

export function compareVersions(left, right) {
  const a = parseVersion(left);
  const b = parseVersion(right);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return Math.sign(a[i] - b[i]);
  return 0;
}

export function inferBump(messages) {
  if (messages.some((message) => /BREAKING CHANGE:|^\w+(?:\([^)]*\))?!:/m.test(message)))
    return 'major';
  return messages.some((message) => /^feat(?:\([^)]*\))?:/m.test(message)) ? 'minor' : 'patch';
}

export function nextVersion(version, bump) {
  const parts = parseVersion(version);
  const index = ['major', 'minor', 'patch'].indexOf(bump);
  if (index < 0) throw new Error('Use major, minor ou patch.');
  if (version === '0.0.0') return '0.1.0';
  parts[index]++;
  for (let i = index + 1; i < 3; i++) parts[i] = 0;
  return parts.join('.');
}

export function verifyVersion(version, previous, tags) {
  parseVersion(version);
  if (!previous && version !== '0.1.0') throw new Error('A primeira release deve ser 0.1.0.');
  if (tags.includes(`v${version}`)) throw new Error('A tag desta versão já existe.');
  if (compareVersions(version, previous ?? '0.0.0') <= 0)
    throw new Error('A versão deve superar a última release.');
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

async function main() {
  const [command, requestedBump] = process.argv.slice(2);
  if (!['prepare', 'check'].includes(command)) throw new Error('Use prepare ou check.');
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
  const tags = git('tag', '--list', 'v*').split('\n').filter(Boolean);
  const releases = tags.filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag));
  releases.sort((a, b) => compareVersions(b.slice(1), a.slice(1)));
  const previous = releases[0];
  if (command === 'check') {
    verifyVersion(pkg.version, previous?.slice(1), tags);
    if (lock.version !== pkg.version || lock.packages[''].version !== pkg.version)
      throw new Error('package.json e package-lock.json têm versões diferentes.');
    const changelog = await readFile('CHANGELOG.md', 'utf8');
    if (!changelog.includes('## ' + pkg.version + '\n'))
      throw new Error('Notas desta versão ausentes no changelog.');
    console.log(`Versão ${pkg.version} pronta para release.`);
    return;
  }
  const branch = git('branch', '--show-current');
  if (!/^(release|hotfix)\//.test(branch))
    throw new Error('Prepare em release/X.Y.Z ou hotfix/X.Y.Z.');
  if (git('status', '--porcelain'))
    throw new Error('Finalize as alterações locais antes de preparar.');
  const messages = git('log', '--format=%B%x00', previous ? `${previous}..HEAD` : 'HEAD')
    .split('\0')
    .map((message) => message.trim())
    .filter(Boolean);
  const version = nextVersion(pkg.version, requestedBump ?? inferBump(messages));
  verifyVersion(version, previous?.slice(1), tags);
  if (branch.split('/')[1] !== version)
    throw new Error(`Use a branch release/${version} ou hotfix/${version}.`);
  const changelog = await readFile('CHANGELOG.md', 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return '# Histórico de versões\n';
    throw error;
  });
  const notes = messages.map((message) => `- ${message.split('\n')[0]}`).join('\n');
  pkg.version = version;
  lock.version = version;
  lock.packages[''].version = version;
  await writeFile('package.json', `${JSON.stringify(pkg, null, 2)}\n`);
  await writeFile('package-lock.json', `${JSON.stringify(lock, null, 2)}\n`);
  await writeFile(
    'CHANGELOG.md',
    changelog.replace(/^(# [^\n]+\n)/, `$1\n## ${version}\n\n${notes}\n`),
  );
  console.log(`Release ${version} preparada. Revise o diff, faça commit e abra o PR para master.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
