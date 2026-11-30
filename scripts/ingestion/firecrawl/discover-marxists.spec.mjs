import assert from 'node:assert/strict';
import { test } from 'node:test';

import { discoverFromMarxists } from './discover.mjs';

const INDEX = 'https://www.marxists.org/archive/index.htm';

function serve(t, html) {
  t.mock.method(globalThis, 'fetch', async () => new Response(html, { status: 200 }));
}

const escape = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

test('a label escaped once is recovered exactly, even when it contains entity text (1e8198ee)', async (t) => {
  // Property over every label built from characters that interact with entity decoding:
  // escaping then discovering must give back the original text, never a double unescape.
  const alphabet = [
    '&',
    'l',
    't',
    ';',
    'a',
    'm',
    'p',
    '<',
    '>',
    '"',
    "'",
    'q',
    'u',
    'o',
    '#',
    '3',
    '9',
    'x',
  ];
  let seed = 7;
  const random = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
  const labels = ['AT&amp;T', 'x &lt; y', '&quot;Capital&quot;', 'Marx &amp;lt; Engels'];
  for (let i = 0; i < 200; i++) {
    const size = 3 + Math.floor(random() * 10);
    labels.push(
      `L${i} ${Array.from({ length: size }, () => alphabet[Math.floor(random() * alphabet.length)]).join('')}`,
    );
  }
  const html = labels
    .map((label, i) => `<a href="/archive/t${i}/index.htm">${escape(label)}</a>`)
    .join('\n');
  serve(t, html);
  const found = await discoverFromMarxists(INDEX, { limit: 1000 });
  const byUrl = new Map(found.map((item) => [item.url, item.title]));
  labels.forEach((label, i) => {
    const expected = label.replace(/\s+/g, ' ').trim();
    if (expected.length < 2 || expected.length > 140) return;
    assert.equal(byUrl.get(`https://www.marxists.org/archive/t${i}/index.htm`), expected, label);
  });
});

test('links that leave www.marxists.org are ignored', async (t) => {
  serve(
    t,
    [
      '<a href="https://www.marxists.org.evil.example/archive/index.htm">fake</a>',
      '<a href="https://evil.example/www.marxists.org/x/index.htm">fake</a>',
      '<a href="/archive/marx/index.htm">Marx</a>',
    ].join(''),
  );
  const found = await discoverFromMarxists(INDEX);
  assert.deepEqual(
    found.map((item) => item.url),
    ['https://www.marxists.org/archive/marx/index.htm'],
  );
});
