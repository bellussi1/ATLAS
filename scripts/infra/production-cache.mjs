import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const hostname = 'atlas.bellussi.dev';
const origin = `https://${hostname}`;
const routes = ['/', '/itinerarios/'];

export function readCacheConfig(env = process.env) {
  const zoneId = env.CLOUDFLARE_CACHE_ZONE_ID?.trim() ?? '';
  const token = env.CLOUDFLARE_CACHE_PURGE_TOKEN?.trim();
  if (!/^[a-f0-9]{32}$/i.test(zoneId)) {
    throw new Error('Defina CLOUDFLARE_CACHE_ZONE_ID com o ID da zona bellussi.dev.');
  }
  if (!token) throw new Error('Defina CLOUDFLARE_CACHE_PURGE_TOKEN.');
  return { zoneId, token };
}

export async function purgeProductionCache({ zoneId, token }, request = fetch) {
  const response = await request(
    `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ hosts: [hostname] }),
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    },
  );
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(`Cloudflare não confirmou o purge de ${hostname} (HTTP ${response.status}).`);
  }
}

async function inspectRoute(path, request) {
  const url = `${origin}${path}`;
  try {
    const response = await request(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status !== 200) return { url, status: response.status };
    const html = await response.text();
    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0];
    const version = footer?.match(
      /<p\b[^>]*\bclass="footer-version"[^>]*>\s*<small\b[^>]*>\s*([^<]+?)\s*<\/small>/i,
    )?.[1];
    return { url, status: response.status, version };
  } catch {
    return { url };
  }
}

function describe({ url, status, version }) {
  if (status === undefined) return `${url} (sem resposta)`;
  if (status !== 200) return `${url} (HTTP ${status})`;
  return `${url} (HTTP 200, ${version ?? 'versão ausente no rodapé'})`;
}

export async function verifyProductionVersion(
  expected,
  { request = fetch, attempts = 12, delayMs = 5_000 } = {},
) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const results = await Promise.all(routes.map((path) => inspectRoute(path, request)));
    if (results.every(({ version }) => version === expected)) return results.map(describe);
    if (attempt === attempts) {
      throw new Error(
        `Esperava ${expected}. Última tentativa: ${results.map(describe).join(', ')}.`,
      );
    }
    await wait(delayMs);
  }
}

export async function verifyDeployedVersion() {
  const { version } = JSON.parse(await readFile(new URL('../../package.json', import.meta.url)));
  for (const result of await verifyProductionVersion(`v${version}`)) console.log(result);
}

async function main(mode) {
  switch (mode) {
    case '--check-config':
      readCacheConfig();
      break;
    case '--purge-only':
      await purgeProductionCache(readCacheConfig());
      console.log(`Cloudflare aceitou o purge de ${hostname}.`);
      break;
    case '--verify-only':
      await verifyDeployedVersion();
      break;
    default:
      throw new Error('Use --check-config, --purge-only ou --verify-only.');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv[2]).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
