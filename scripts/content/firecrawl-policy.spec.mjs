import assert from 'node:assert/strict';
import { test } from 'node:test';

import { expectedPolicy, onDomain } from './firecrawl-policy.mjs';

test('a domain named anywhere but in the hostname does not set the policy (1e8198ee)', () => {
  const declared = 'restricted';
  for (const url of [
    'https://evil.example/wikipedia.org/wiki/X',
    'https://evil.example/?next=https://www.marxists.org/',
    'https://wikipedia.org.evil.example/wiki/X',
    'https://notwikipedia.org/wiki/X',
    'https://user:wikipedia.org@evil.example/',
    'https://evil.example/#planalto.gov.br',
  ])
    assert.equal(expectedPolicy({ url, usagePolicy: declared }), declared, url);
});

test('the domain itself and its subdomains set the policy', () => {
  assert.equal(expectedPolicy({ url: 'https://pt.wikipedia.org/wiki/X' }), 'open-reuse');
  assert.equal(expectedPolicy({ url: 'https://www.marxists.org/x' }), 'reference-only');
  assert.equal(expectedPolicy({ url: 'https://www2.camara.leg.br/x' }), 'open-reuse');
  assert.equal(onDomain('not a url', 'wikipedia.org'), false);
});
