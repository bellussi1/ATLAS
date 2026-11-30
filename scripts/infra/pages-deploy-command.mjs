// Como o `pages-deploy.mjs` dispara o wrangler, sem executar nada: devolve os argumentos do spawnSync.
// Windows cannot spawn a .cmd without a shell; quote arguments so paths with spaces survive.
const quote = (value) => (/[\s"&|<>^]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);

export function npxInvocation(command, platform = process.platform) {
  if (platform === 'win32')
    return [`npx.cmd ${command.map(quote).join(' ')}`, { stdio: 'inherit', shell: true }];
  return ['npx', command, { stdio: 'inherit' }];
}
