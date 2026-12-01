// Regras puras do preview local (`scripts/preview.mjs`): cabeçalhos do `_headers`, rota do arquivo
// e codificação da resposta. Ficam aqui para os testes não abrirem porta nem lerem o build.
import { extname, resolve, sep } from 'node:path';

// Mirrors the subset of `_headers` that Pages implements: path blocks, splats and placeholders.
const toPattern = (pattern) =>
  new RegExp(
    '^' +
      pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*')
        .replace(/:[a-zA-Z]\w*/g, '[^/]+') +
      '$',
  );
export function parseRules(text) {
  const rules = [];
  let current;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (/^\s/.test(raw)) {
      const separator = line.indexOf(':');
      if (!current || separator < 0) continue;
      const name = line.slice(0, separator).trim();
      const value = line.slice(separator + 1).trim();
      current.headers[name] = current.headers[name] ? `${current.headers[name]}, ${value}` : value;
    } else {
      current = { patterns: line.split(/\s+/).map(toPattern), headers: {} };
      rules.push(current);
    }
  }
  return rules;
}
export const headersFor = (rules, pathname) => {
  const result = {};
  for (const rule of rules)
    if (rule.patterns.some((pattern) => pattern.test(pathname)))
      Object.assign(result, rule.headers);
  return result;
};

// The app reads its content from /content (see src/index.html): it comes from the release cache
// that content:fetch fills, as Pages serves it from R2 in production. Anything else is the build.
export function resolveRequest(pathname, { root, contentRoot }) {
  const isContent = pathname.startsWith('/content/');
  const base = isContent ? contentRoot : root;
  const relative = isContent ? pathname.slice('/content'.length) : pathname;
  const file = resolve(base, '.' + relative);
  if (file !== base && !file.startsWith(base + sep)) throw new Error('invalid path');
  return { file, isContent };
}

const compressible = new Set(['.html', '.js', '.css', '.json', '.svg', '.xml', '.txt']);
// Release objects are served as stored, as R2 does; brotli on a multi-megabyte bundle takes
// tens of seconds and stalls the first navigation that waits for it.
export function chooseEncoding({ file, isContent, size, accepts }) {
  const canCompress = !isContent && compressible.has(extname(file)) && size > 1024;
  if (!canCompress) return '';
  if (/\bbr\b/.test(accepts)) return 'br';
  if (/\bgzip\b/.test(accepts)) return 'gzip';
  return '';
}
