import assert from 'node:assert/strict';
import test from 'node:test';
import {
  purgeProductionCache,
  readCacheConfig,
  verifyProductionVersion,
} from './production-cache.mjs';

test('the production purge sends exactly the ATLAS hostname', async () => {
  const config = readCacheConfig({
    CLOUDFLARE_CACHE_ZONE_ID: 'a'.repeat(32),
    CLOUDFLARE_CACHE_PURGE_TOKEN: 'example',
  });
  await purgeProductionCache(config, async (url, options) => {
    assert.equal(url, `https://api.cloudflare.com/client/v4/zones/${config.zoneId}/purge_cache`);
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, `Bearer ${config.token}`);
    assert.deepEqual(JSON.parse(options.body), { hosts: ['atlas.bellussi.dev'] });
    return Response.json({ success: true });
  });
});

test('missing configuration and Cloudflare API failures stop the deploy check', async () => {
  assert.throws(() => readCacheConfig({}), /CLOUDFLARE_CACHE_ZONE_ID/);
  assert.throws(
    () => readCacheConfig({ CLOUDFLARE_CACHE_ZONE_ID: 'a'.repeat(32) }),
    /CLOUDFLARE_CACHE_PURGE_TOKEN/,
  );
  for (const [status, success] of [
    [403, true],
    [200, false],
  ]) {
    await assert.rejects(
      purgeProductionCache({}, async () => Response.json({ success }, { status })),
      new RegExp(`HTTP ${status}`),
    );
  }
});

const footer = (version) =>
  `<footer><p _ngcontent-ng-c123 class="footer-version"><small>${version}</small></p></footer>`;

test('both canonical URLs must show the expected footer, with requests using the public cache', async () => {
  const calls = [];
  const results = await verifyProductionVersion('v0.27.0', {
    attempts: 2,
    delayMs: 0,
    request: async (url, options) => {
      calls.push(url);
      assert.equal(options.redirect, 'manual');
      assert.equal(options.headers, undefined);
      const version = calls.length === 2 ? 'v0.26.0' : 'v0.27.0';
      return new Response(`<main>v0.27.0</main>${footer(version)}`);
    },
  });
  const urls = ['https://atlas.bellussi.dev/', 'https://atlas.bellussi.dev/itinerarios/'];
  assert.deepEqual(calls, [...urls, ...urls]);
  assert.deepEqual(
    results,
    urls.map((url) => `${url} (HTTP 200, v0.27.0)`),
  );
});

test('a stale footer or redirect fails the verification', async () => {
  await assert.rejects(
    verifyProductionVersion('v0.27.0', {
      attempts: 1,
      request: async (url) =>
        url.endsWith('/itinerarios/')
          ? Response.redirect(`${url}?bypass=1`)
          : new Response(`<main>v0.27.0</main>${footer('v0.26.0')}`),
    }),
    /Esperava v0\.27\.0.*HTTP 200, v0\.26\.0.*HTTP 302/,
  );
});
