// Public content delivery for the atlas-public bucket. It replaces the rate-limited r2.dev host
// without changing the content contract: the same immutable c/<sha256>.json and m/<sha256>.<ext>
// keys, plus the mutable pointer.json and the raw/<sha256>.bin responses replayed by ingestion.
// The browser never talks to the S3 endpoint.
const ARTIFACT = /^\/c\/[a-f0-9]{64}\.json$/;
const RAW = /^\/raw\/[a-f0-9]{64}\.bin$/;
const MEDIA = /^\/m\/[a-f0-9]{64}\.(?:jpe?g|png|webp|gif|svg)$/;
const ALLOWED = new Set(['GET', 'HEAD', 'OPTIONS']);
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Expose-Headers': 'ETag, Content-Length, Content-Encoding',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  Vary: 'Accept-Encoding',
};

function failure(status, headers = {}) {
  return new Response(null, { status, headers: { ...CORS, ...headers } });
}

export default {
  async fetch(request, env, ctx) {
    if (!ALLOWED.has(request.method)) return failure(405, { Allow: 'GET, HEAD, OPTIONS' });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    const url = new URL(request.url);
    const path = url.pathname;
    const pointer = path === '/pointer.json';
    if (!pointer && !ARTIFACT.test(path) && !RAW.test(path) && !MEDIA.test(path))
      return failure(404);

    const cacheable = !pointer && request.method === 'GET';
    const edgeCache = typeof caches !== 'undefined' ? caches.default : null;
    const cacheKey =
      cacheable && edgeCache ? new Request(url.origin + path, { method: 'GET' }) : null;
    if (cacheKey && edgeCache) {
      const cached = await edgeCache.match(cacheKey);
      if (cached) return cached;
    }

    const key = path.slice(1);
    const object =
      request.method === 'HEAD'
        ? await env.PUBLIC_CONTENT.head(key)
        : await env.PUBLIC_CONTENT.get(key);
    if (!object) return failure(404);

    const headers = new Headers(CORS);
    object.writeHttpMetadata(headers);
    headers.set('ETag', object.httpEtag);
    headers.set(
      'Cache-Control',
      pointer ? 'public, max-age=0, must-revalidate' : 'public, max-age=31536000, immutable',
    );
    if (!headers.has('Content-Type'))
      headers.set(
        'Content-Type',
        MEDIA.test(path) || RAW.test(path) ? 'application/octet-stream' : 'application/json',
      );
    // Some clients do not transparently decode a gzip object served with Content-Encoding. The
    // content contract hashes the original JSON, so deliver the decoded bytes and drop the header.
    let response;
    if (request.method === 'GET' && headers.get('Content-Encoding') === 'gzip') {
      headers.delete('Content-Encoding');
      headers.delete('Content-Length');
      response = new Response(object.body.pipeThrough(new DecompressionStream('gzip')), {
        headers,
      });
    } else {
      response = new Response(request.method === 'HEAD' ? null : object.body, { headers });
    }
    if (cacheKey && edgeCache) {
      ctx?.waitUntil?.(edgeCache.put(cacheKey, response.clone()));
    }
    return response;
  },
};
