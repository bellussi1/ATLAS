import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildPopularity, mergeCloudflare, normalizeRoute } from './sync.mjs';

test('normalizes trailing slashes and query strings', () => {
  assert.equal(normalizeRoute('/leitura/marxismo/?utm=x'), '/leitura/marxismo');
  assert.equal(normalizeRoute('/'), '/');
});

test('merges views and visitors per canonical route from Cloudflare', () => {
  const cloudflare = {
    data: {
      viewer: {
        accounts: [
          {
            rumPageloadEventsAdaptiveGroups: [
              {
                count: 240,
                sum: { visits: 150 },
                dimensions: { requestPath: '/leitura/marxismo/' },
              },
              {
                count: 300,
                sum: { visits: 210 },
                dimensions: { requestPath: '/acervo' },
              },
              {
                count: 45,
                sum: { visits: 30 },
                dimensions: { requestPath: '/acervo/pessoas' },
              },
              {
                count: 900,
                sum: { visits: 600 },
                dimensions: { requestPath: '/' },
              },
            ],
          },
        ],
      },
    },
  };
  const routes = mergeCloudflare({}, cloudflare);
  assert.deepEqual(routes['/leitura/marxismo'], { visitors: 150, views: 240, clicks: 0 });
  assert.deepEqual(routes['/acervo/pessoas'], { visitors: 30, views: 45, clicks: 0 });
  assert.equal(routes['/acervo'], undefined);
  assert.equal(routes['/'], undefined);
});

test('builds a dated snapshot', () => {
  const data = buildPopularity(
    {
      data: {
        viewer: {
          accounts: [
            {
              rumPageloadEventsAdaptiveGroups: [
                {
                  count: 10,
                  sum: { visits: 8 },
                  dimensions: { requestPath: '/verbete/brasil' },
                },
              ],
            },
          ],
        },
      },
    },
    new Date('2026-11-17T12:00:00Z'),
  );
  assert.equal(data.generatedAt, '2026-11-17');
  assert.equal(data.windowDays, 30);
  assert.equal(data.source, 'cloudflare');
  assert.deepEqual(data.routes['/verbete/brasil'], { visitors: 8, views: 10, clicks: 0 });
});
