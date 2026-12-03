import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, gzip } from 'node:zlib';

import { chooseEncoding, headersFor, parseRules, resolveRequest } from './infra/preview-server.mjs';

const root = resolve('dist/atlas/browser');
const contentRoot = resolve('generated/content-cache');
const port = Number(process.env.ATLAS_PREVIEW_PORT ?? 4305);
const host = process.env.ATLAS_PREVIEW_HOST ?? '127.0.0.1';
const rules = parseRules(await readFile(resolve(root, '_headers'), 'utf8'));

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};
// Keep the negotiated size without blocking requests for other assets on the first cache miss.
const compressors = { br: promisify(brotliCompress), gzip: promisify(gzip) };
const compressed = new Map();
const encode = (file, body, encoding) => {
  const key = `${encoding}:${file}`;
  if (!compressed.has(key)) {
    compressed.set(
      key,
      compressors[encoding](body).catch((error) => {
        compressed.delete(key);
        throw error;
      }),
    );
  }
  return compressed.get(key);
};
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let { file, isContent } = resolveRequest(pathname, { root, contentRoot });
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    const body = await readFile(file);
    const type = types[extname(file)] ?? 'application/octet-stream';
    const common = { ...headersFor(rules, pathname), 'Content-Type': type };
    const accepts = request.headers['accept-encoding'] ?? '';
    const encoding = chooseEncoding({ file, isContent, size: body.length, accepts });
    if (!encoding) {
      response.writeHead(200, common);
      response.end(body);
      return;
    }
    const encoded = await encode(file, body, encoding);
    response.writeHead(200, {
      ...common,
      'Content-Encoding': encoding,
      Vary: 'Accept-Encoding',
    });
    response.end(encoded);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});
server.listen(port, host, () => {
  console.log(`Preview local: http://${host}:${server.address().port}`);
});
