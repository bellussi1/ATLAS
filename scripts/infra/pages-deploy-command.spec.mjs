import assert from 'node:assert/strict';
import test from 'node:test';

import { npxInvocation } from './pages-deploy-command.mjs';

const command = [
  '--yes',
  'wrangler@latest',
  'pages',
  'deploy',
  'C:\Meus Projetos\dist',
  '--branch',
  'main',
];

// a2de0104: no Windows o .cmd só roda com shell, e caminho com espaço precisa de aspas.
test('Windows chama npx.cmd por shell com o caminho entre aspas', () => {
  const [line, options] = npxInvocation(command, 'win32');
  assert.equal(options.shell, true);
  assert.equal(
    line,
    'npx.cmd --yes wrangler@latest pages deploy "C:\Meus Projetos\dist" --branch main',
  );
});

test('fora do Windows os argumentos vão sem shell', () => {
  assert.deepEqual(npxInvocation(command, 'linux'), ['npx', command, { stdio: 'inherit' }]);
});
