import assert from 'node:assert/strict';
import test from 'node:test';

import { captureSchema } from './raw.mjs';

/** Gerador determinístico (mulberry32): a mesma semente reproduz a falha. */
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (next, chars) => chars[Math.floor(next() * chars.length)];
const letters = 'abcdefghijklmnopqrstuvwxyz';
const tail = `${letters}0123456789-`;

function slug(next) {
  let out = pick(next, letters);
  for (let i = Math.floor(next() * 24); i > 0; i -= 1) out += pick(next, tail);
  return out;
}

const tradition = captureSchema.shape.tradition;

// 91813d5e: slugs de tradição com dígitos (ex.: socialismo-sec-19) eram recusados pela captura.
test('toda slug minúscula que começa por letra é aceita como tradição, com ou sem dígitos', () => {
  const next = random(91813);
  for (let run = 0; run < 2000; run += 1) {
    const value = slug(next);
    assert.ok(tradition.safeParse(value).success, value);
  }
  assert.ok(tradition.safeParse('socialismo-sec-19').success);
});

test('slug que começa por dígito, hífen ou maiúscula continua recusada', () => {
  const next = random(7);
  for (let run = 0; run < 500; run += 1) {
    const rest = slug(next);
    for (const head of [pick(next, '0123456789'), '-', pick(next, 'ABCXYZ')])
      assert.equal(tradition.safeParse(head + rest).success, false, head + rest);
  }
});
