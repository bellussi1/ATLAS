// Escada de extração leve para o corpus local do ATLAS:
// Degrau 1 (API pública / texto direto) -> Degrau 2 (JSON no HTML / HTML SSR) -> Degrau 3 (Firecrawl Local sob demanda).
// Nunca tenta contornar autenticação, bloqueios 403/WAF ou CAPTCHAs.

export const ATLAS_USER_AGENT =
  'ATLAS-Research/1.0 (+https://atlas.bellussi.dev; educational corpus extraction)';

const BLOCKED_STATUS_CODES = new Set([401, 403, 407, 451]);
const DEAD_STATUS_CODES = new Set([404, 410]);
const RETRYABLE_STATUS_CODES = new Set([429, 502, 503, 504]);

const CAPTCHA_OR_GATE_RE =
  /\b(captcha|recaptcha|hcaptcha|turnstile|cf-browser-verification|checking your browser|verify you are human|verifique que você é humano|attention required!\s*\|\s*cloudflare|enable cookies to continue)\b/i;
const SOFT_404_RE = /\b(404|not found|object not found|página não encontrada|page not found)\b/i;
const JS_SHELL_RE =
  /\b(enable javascript|you need to enable javascript|please turn javascript on|javascript is required|ative o javascript)\b/i;

const PT_STOPWORDS_RE =
  /\b(não|também|através|como|para|pelo|pela|pelos|pelas|dos|das|uma|são|foi|foram|entre|sobre|após|história|política|constituição|governo|estado|sociedade)\b/gi;
const PT_DIACRITICS_RE = /\b\p{L}*(?:ção|ções|ões|ães|ência|ância)\b/giu;
const EN_STOPWORDS_RE =
  /\b(the|and|with|from|that|this|which|were|been|their|have|between|about|after|history|political|government|constitution|state|society)\b/gi;

function countTextWords(text) {
  const cleaned = (text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_`~|-]/g, ' ');
  return cleaned.trim().split(/\s+/).filter(Boolean).length;
}

function createLadderError(message, { blocked = false, terminal = false } = {}) {
  const err = new Error(message);
  err.blocked = blocked;
  err.terminal = terminal;
  return err;
}

function acceptLanguageHeader(expectedLanguage) {
  if (expectedLanguage === 'pt-BR') return 'pt-BR,pt;q=0.9,en;q=0.5';
  if (expectedLanguage === 'en') return 'en-US,en;q=0.9';
  if (expectedLanguage === 'es') return 'es,pt;q=0.7,en;q=0.5';
  if (expectedLanguage === 'fr') return 'fr,en;q=0.5';
  return 'pt-BR,pt;q=0.9,en;q=0.8';
}

/**
 * Detecta divergência clara entre o idioma do texto extraído e `expectedLanguage`
 * (`200` falso apontando para página no idioma errado).
 */
export function detectLanguageMismatch(text, expectedLanguage) {
  if (expectedLanguage !== 'pt-BR' && expectedLanguage !== 'en') {
    return { mismatch: false, detected: null };
  }
  const source = (text || '').trim();
  if (countTextWords(source) < 40) {
    return { mismatch: false, detected: null };
  }
  const ptScore =
    (source.match(PT_STOPWORDS_RE)?.length ?? 0) + (source.match(PT_DIACRITICS_RE)?.length ?? 0);
  const enScore = source.match(EN_STOPWORDS_RE)?.length ?? 0;

  if (expectedLanguage === 'pt-BR' && enScore >= 12 && enScore >= ptScore * 3) {
    return { mismatch: true, detected: 'en' };
  }
  if (expectedLanguage === 'en' && ptScore >= 12 && ptScore >= enScore * 3) {
    return { mismatch: true, detected: 'pt-BR' };
  }
  return { mismatch: false, detected: null };
}

/**
 * Classifica o corpo e metadados HTTP antes de aceitar um scrape ("200 também mente").
 * - `blocked`: exige parada imediata (401/403/451/CAPTCHA/WAF), sem escalar para browser.
 * - `needsBrowser`: indica casca vazia dependente de JS no cliente, segura para escalar ao Firecrawl Local.
 * - `error`: erro HTTP, soft-404 ou divergência de idioma.
 */
export function detectSoftErrorOrGate(content, metadata = {}) {
  const statusCode = Number(metadata?.statusCode ?? metadata?.status_code ?? 0);
  const words = countTextWords(content);

  if (BLOCKED_STATUS_CODES.has(statusCode)) {
    return {
      error: `Acesso bloqueado ou restrito (HTTP ${statusCode})`,
      blocked: true,
      terminal: true,
      needsBrowser: false,
    };
  }
  if (DEAD_STATUS_CODES.has(statusCode)) {
    return {
      error: `HTTP ${statusCode}`,
      blocked: false,
      terminal: true,
      needsBrowser: false,
    };
  }
  if (statusCode >= 400) {
    return {
      error: `HTTP ${statusCode}`,
      blocked: false,
      terminal: false,
      needsBrowser: false,
    };
  }

  const text = (content || '').trim();
  if (words < 250 && CAPTCHA_OR_GATE_RE.test(text)) {
    return {
      error: 'Barreira anti-bot ou CAPTCHA detectada no conteúdo',
      blocked: true,
      terminal: true,
      needsBrowser: false,
    };
  }
  if (words < 60 && SOFT_404_RE.test(text)) {
    return {
      error: 'Página 404 / Not Found detectada no conteúdo',
      blocked: false,
      terminal: false,
      needsBrowser: false,
    };
  }
  if (words < 60 && JS_SHELL_RE.test(text)) {
    return {
      error: null,
      blocked: false,
      terminal: false,
      needsBrowser: true,
    };
  }

  if (metadata?.expectedLanguage) {
    const langCheck = detectLanguageMismatch(text, metadata.expectedLanguage);
    if (langCheck.mismatch) {
      return {
        error: `Idioma divergente do esperado (${metadata.expectedLanguage}, detectado ${langCheck.detected})`,
        blocked: false,
        terminal: false,
        needsBrowser: false,
        languageMismatch: true,
      };
    }
  }

  return { error: null, blocked: false, terminal: false, needsBrowser: false };
}

const NAMED_HTML_ENTITIES = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

export function decodeHtmlEntities(input) {
  return (input || '').replace(/&(#x[0-9a-f]+|#\d+|nbsp|amp|lt|gt|quot|apos);/gi, (match, body) => {
    const lower = body.toLowerCase();
    if (lower in NAMED_HTML_ENTITIES) return NAMED_HTML_ENTITIES[lower];
    if (lower.startsWith('#x')) {
      const code = Number.parseInt(lower.slice(2), 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }
    const code = Number.parseInt(lower.slice(1), 10);
    return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
      ? String.fromCodePoint(code)
      : match;
  });
}

/**
 * Strips complete HTML tags iteratively and removes leftover angle brackets so malformed or
 * nested tag fragments (such as `<<script>script>`) cannot survive sanitization.
 */
function stripHtmlTags(input, replacement = ' ') {
  let out = input || '';
  let prev;
  do {
    prev = out;
    out = out.replace(/<[^>]+>/g, replacement);
  } while (out !== prev);
  return out.replace(/[<>]/g, replacement);
}

function stripNoiseHtml(html) {
  let out = html || '';
  let prev;
  do {
    prev = out;
    out = out
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(
        /<(script|style|noscript|template|svg|nav|header|footer|aside|form|iframe)\b[^>]*>[\s\S]*?<\/\1>/gi,
        ' ',
      );
  } while (out !== prev);
  return out;
}

function pickPrimaryHtmlRegion(cleanedHtml) {
  const patterns = [
    /<div[^>]+id=["']mw-content-text["'][^>]*>([\s\S]*?)<div[^>]+class=["'][^"']*printfooter/i,
    /<article\b[^>]*>([\s\S]*?)<\/article>/i,
    /<main\b[^>]*>([\s\S]*?)<\/main>/i,
    /<div[^>]+(?:id|role)=["'](?:content|main)["'][^>]*>([\s\S]*?)<\/div>\s*(?:<\/|$)/i,
    /<body\b[^>]*>([\s\S]*?)<\/body>/i,
  ];
  for (const re of patterns) {
    const m = re.exec(cleanedHtml);
    if (m?.[1] && countTextWords(stripHtmlTags(m[1])) >= 40) {
      return m[1];
    }
  }
  return cleanedHtml;
}

export function htmlToSimpleMarkdown(html) {
  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html || '');
  const title = titleMatch ? decodeHtmlEntities(stripHtmlTags(titleMatch[1], '')).trim() : null;

  const cleaned = stripNoiseHtml(html);
  const region = pickPrimaryHtmlRegion(cleaned);
  const withStructure = region
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, '\n\n# $1\n\n')
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n## $1\n\n')
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, '\n\n### $1\n\n')
    .replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, '\n\n#### $1\n\n')
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
    .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, '\n\n\uE000BQ\uE000 $1\n\n')
    .replace(/<(?:p|div|section|tr)\b[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n');

  const markdown = decodeHtmlEntities(
    stripHtmlTags(withStructure).replace(/\uE000BQ\uE000 /g, '> '),
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { title, markdown };
}

function findRichTextInJson(node) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const hit = findRichTextInJson(item);
      if (hit) return hit;
    }
    return null;
  }

  for (const field of ['articleBody', 'text', 'content']) {
    if (typeof node[field] === 'string' && countTextWords(node[field]) >= 60) {
      const headline =
        typeof node.headline === 'string'
          ? node.headline
          : typeof node.name === 'string'
            ? node.name
            : null;
      return {
        title: headline ? decodeHtmlEntities(headline).trim() : null,
        body: decodeHtmlEntities(stripHtmlTags(node[field])).trim(),
      };
    }
  }

  for (const value of Object.values(node)) {
    const hit = findRichTextInJson(value);
    if (hit) return hit;
  }
  return null;
}

export function extractEmbeddedJsonContent(html, { minWords = 60 } = {}) {
  const sources = [
    {
      sourceKind: 'json-ld',
      re: /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    },
    {
      sourceKind: 'next-data',
      re: /<script\b[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/gi,
    },
  ];
  for (const { sourceKind, re } of sources) {
    let match;
    while ((match = re.exec(html || '')) !== null) {
      try {
        const parsed = JSON.parse(match[1].trim());
        const rich = findRichTextInJson(parsed);
        if (rich && countTextWords(rich.body) >= minWords) {
          const heading = rich.title ? `# ${rich.title}\n\n` : '';
          return {
            title: rich.title,
            markdown: `${heading}${rich.body}`.trim(),
            sourceKind,
          };
        }
      } catch {
        // Ignora blocos JSON embutidos malformados
      }
    }
  }
  return null;
}

/**
 * Converte `Retry-After` (segundos numéricos ou data HTTP) para milissegundos limitados a `maxMs`.
 */
export function parseRetryAfterMs(headerValue, nowMs = Date.now(), maxMs = 30000) {
  if (headerValue === null || headerValue === undefined) return null;
  const trimmed = String(headerValue).trim();
  if (!trimmed) return null;
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    return Math.min(maxMs, Math.max(0, Math.round(Number(trimmed) * 1000)));
  }
  const parsedMs = Date.parse(trimmed);
  if (Number.isFinite(parsedMs)) {
    return Math.min(maxMs, Math.max(0, parsedMs - nowMs));
  }
  return null;
}

/**
 * Executa `fetch` respeitando `Retry-After` e backoff exponencial com jitter apenas para
 * códigos transitórios (`429`, `502`, `503`, `504`); nunca repete `401`/`403`/`404`/`451`.
 */
export async function fetchWithRetry(
  url,
  init = {},
  {
    fetchImpl = fetch,
    timeoutMs = 20000,
    maxAttempts = 3,
    baseDelayMs = 800,
    maxDelayMs = 15000,
    sleepImpl = (ms) => new Promise((r) => setTimeout(r, ms)),
    randomImpl = Math.random,
    onWarning = null,
  } = {},
) {
  const attempts = Math.max(1, Number(maxAttempts) || 1);
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const res = await fetchImpl(url, {
      ...init,
      signal: init.signal ?? AbortSignal.timeout(timeoutMs),
    });
    if (!RETRYABLE_STATUS_CODES.has(res.status) || attempt + 1 >= attempts) {
      return res;
    }
    const expJitter = Math.round(baseDelayMs * 2 ** attempt * (0.75 + randomImpl() * 0.5));
    const retryAfter =
      parseRetryAfterMs(res.headers?.get?.('retry-after'), Date.now(), maxDelayMs) ?? 0;
    const delayMs = Math.min(maxMsSafe(maxDelayMs), Math.max(retryAfter, expJitter));
    onWarning?.(
      `HTTP ${res.status} em ${url}; aguardando ${delayMs}ms antes da tentativa ${attempt + 2}/${attempts}`,
    );
    await sleepImpl(delayMs);
  }
  throw new Error(`Tentativas esgotadas ao buscar ${url}`);
}

function maxMsSafe(value) {
  return Math.max(0, Number(value) || 0);
}

/**
 * Interpreta diretivas de `robots.txt` segundo correspondência de maior prefixo (RFC 9309),
 * priorizando o bloco específico do user-agent quando presente e depois `*`.
 */
export function parseRobotsTxt(text, userAgent = ATLAS_USER_AGENT) {
  const uaToken = String(userAgent)
    .split(/[\/\s]/)[0]
    .toLowerCase();
  const blocks = [];
  let current = null;
  let seenDirective = false;

  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const clean = rawLine.split('#')[0].trim();
    if (!clean) {
      if (current && seenDirective) {
        current = null;
        seenDirective = false;
      }
      continue;
    }
    const colon = clean.indexOf(':');
    if (colon <= 0) continue;
    const field = clean.slice(0, colon).trim().toLowerCase();
    const value = clean.slice(colon + 1).trim();

    if (field === 'user-agent') {
      if (!current || seenDirective) {
        current = { agents: [], rules: [], crawlDelaySec: null };
        blocks.push(current);
        seenDirective = false;
      }
      if (value) current.agents.push(value.toLowerCase());
      continue;
    }

    if (!current) continue;
    seenDirective = true;
    if (field === 'allow' || field === 'disallow') {
      if (value === '' && field === 'disallow') continue;
      if (value) current.rules.push({ type: field, path: value });
    } else if (field === 'crawl-delay') {
      const sec = Number(value);
      if (Number.isFinite(sec) && sec >= 0) {
        current.crawlDelaySec = sec;
      }
    }
  }

  const specificBlocks = blocks.filter((b) =>
    b.agents.some((a) => a !== '*' && (a === uaToken || uaToken.startsWith(a))),
  );
  const activeBlocks =
    specificBlocks.length > 0 ? specificBlocks : blocks.filter((b) => b.agents.includes('*'));

  const rules = activeBlocks.flatMap((b) => b.rules);
  let crawlDelayMs = 0;
  for (const b of activeBlocks) {
    if (b.crawlDelaySec !== null) {
      crawlDelayMs = Math.max(crawlDelayMs, Math.min(10000, Math.round(b.crawlDelaySec * 1000)));
    }
  }

  const isAllowed = (pathname = '/') => {
    const targetPath = String(pathname || '/');
    let best = null;
    for (const rule of rules) {
      if (!targetPath.startsWith(rule.path)) continue;
      if (
        !best ||
        rule.path.length > best.path.length ||
        (rule.path.length === best.path.length && rule.type === 'allow')
      ) {
        best = rule;
      }
    }
    return best ? best.type !== 'disallow' : true;
  };

  return { isAllowed, crawlDelayMs };
}

/**
 * Cacheia e verifica `robots.txt` por origem antes de extrair URLs do domínio.
 */
export function createRobotsGuard({
  fetchImpl = fetch,
  timeoutMs = 8000,
  userAgent = ATLAS_USER_AGENT,
} = {}) {
  const originCache = new Map();

  async function loadPolicy(origin) {
    try {
      const res = await fetchImpl(`${origin}/robots.txt`, {
        headers: {
          'user-agent': userAgent,
          accept: 'text/plain,*/*;q=0.5',
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status === 401 || res.status === 403) {
        return { isAllowed: () => false, crawlDelayMs: 0, status: 'forbidden' };
      }
      if (res.status === 404 || res.status === 410 || !res.ok) {
        return { isAllowed: () => true, crawlDelayMs: 0, status: 'missing' };
      }
      const contentType = res.headers?.get?.('content-type') || '';
      const body = await res.text();
      if (/html/i.test(contentType) && !/user-agent\s*:/i.test(body)) {
        return { isAllowed: () => true, crawlDelayMs: 0, status: 'non-robots' };
      }
      return { ...parseRobotsTxt(body, userAgent), status: 'ok' };
    } catch {
      return { isAllowed: () => true, crawlDelayMs: 0, status: 'missing' };
    }
  }

  return {
    async check(url) {
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        return { allowed: false, crawlDelayMs: 0, reason: `URL inválida: ${url}` };
      }
      let promise = originCache.get(parsed.origin);
      if (!promise) {
        promise = loadPolicy(parsed.origin);
        originCache.set(parsed.origin, promise);
      }
      const policy = await promise;
      if (policy.status === 'forbidden') {
        return {
          allowed: false,
          crawlDelayMs: 0,
          reason: `Acesso bloqueado ao consultar robots.txt em ${parsed.origin}`,
        };
      }
      const targetPath = `${parsed.pathname}${parsed.search}`;
      const allowed = policy.isAllowed(targetPath);
      return {
        allowed,
        crawlDelayMs: policy.crawlDelayMs ?? 0,
        reason: allowed ? null : `Bloqueado por robots.txt (${parsed.origin}${parsed.pathname})`,
      };
    },
  };
}

/**
 * Limita concorrência e espaçamento temporal por host, permitindo paralelismo entre
 * domínios distintos sem sobrecarregar um mesmo servidor.
 */
export function createHostScheduler({
  maxPerHost = 1,
  minDelayMs = 350,
  jitterMs = 200,
  sleepImpl = (ms) => new Promise((r) => setTimeout(r, ms)),
  randomImpl = Math.random,
  nowImpl = Date.now,
} = {}) {
  const limit = Math.max(1, Number(maxPerHost) || 1);
  const hosts = new Map();

  function getHostState(hostname) {
    let state = hosts.get(hostname);
    if (!state) {
      state = { active: 0, queue: [], nextAvailableAt: 0 };
      hosts.set(hostname, state);
    }
    return state;
  }

  return {
    async schedule(url, fn, { crawlDelayMs = 0 } = {}) {
      let hostname = 'default';
      try {
        hostname = new URL(url).hostname.toLowerCase();
      } catch {
        hostname = 'default';
      }
      const state = getHostState(hostname);
      if (state.active >= limit) {
        await new Promise((resolve) => state.queue.push(resolve));
      }
      state.active += 1;
      try {
        const waitMs = state.nextAvailableAt - nowImpl();
        if (waitMs > 0) {
          await sleepImpl(waitMs);
        }
        const spacingMs =
          Math.max(Number(minDelayMs) || 0, Number(crawlDelayMs) || 0) +
          Math.round(randomImpl() * (Number(jitterMs) || 0));
        state.nextAvailableAt = nowImpl() + spacingMs;
        return await fn();
      } finally {
        state.active -= 1;
        const next = state.queue.shift();
        if (next) next();
      }
    },
  };
}

function convertMediaWikiExtractToMarkdown(title, extract) {
  const lines = [`# ${title}`, ''];
  for (const rawLine of (extract || '').split(/\r?\n/)) {
    const m = /^(={2,4})\s*(.+?)\s*\1\s*$/.exec(rawLine);
    if (m) {
      const hashes = '#'.repeat(Math.min(m[1].length, 4));
      lines.push('', `${hashes} ${m[2].trim()}`, '');
    } else {
      lines.push(rawLine);
    }
  }
  return lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Degrau 1: APIs públicas oficiais (MediaWiki Action API para Wikipedia/Wikisource)
 * ou arquivos de texto/Markdown diretos.
 */
export async function tryPublicApi(
  url,
  {
    fetchImpl = fetch,
    timeoutMs = 20000,
    minWords = 60,
    expectedLanguage = null,
    sleepImpl,
    randomImpl,
    maxAttempts = 3,
    baseDelayMs = 800,
    onWarning = null,
  } = {},
) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (
    /^(?:[a-z-]+\.)?(wikipedia|wikisource)\.org$/i.test(parsed.hostname) &&
    parsed.pathname.startsWith('/wiki/')
  ) {
    const rawTitle = parsed.pathname.slice('/wiki/'.length);
    if (!rawTitle || /^(Especial|Special|Categoria|Category|Ficheiro|File):/i.test(rawTitle)) {
      return null;
    }
    const decodedTitle = decodeURIComponent(rawTitle).replace(/_/g, ' ');
    const apiUrl = `https://${parsed.hostname}/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(decodedTitle)}`;
    const res = await fetchWithRetry(
      apiUrl,
      {
        headers: {
          accept: 'application/json',
          'accept-language': acceptLanguageHeader(expectedLanguage),
          'user-agent': ATLAS_USER_AGENT,
        },
      },
      { fetchImpl, timeoutMs, maxAttempts, baseDelayMs, sleepImpl, randomImpl, onWarning },
    );
    const gate = detectSoftErrorOrGate('', { statusCode: res.status });
    if (gate.blocked) throw createLadderError(gate.error, gate);
    if (!res.ok) return null;

    let rawText = '';
    let data = null;
    if (typeof res.text === 'function') {
      rawText = await res.text();
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
    } else if (typeof res.json === 'function') {
      data = await res.json().catch(() => null);
      rawText = data ? JSON.stringify(data) : '';
    }
    const page = data?.query?.pages?.[0];
    if (!page || page.missing || typeof page.extract !== 'string') return null;

    const markdown = convertMediaWikiExtractToMarkdown(page.title || decodedTitle, page.extract);
    if (countTextWords(markdown) < minWords) return null;
    return {
      tier: 'api',
      markdown,
      metadata: {
        title: page.title || decodedTitle,
        statusCode: res.status,
        sourceKind: 'mediawiki-api',
      },
      raw: {
        body: rawText,
        contentType: res.headers?.get?.('content-type') || 'application/json; charset=utf-8',
        extension: 'json',
        fetchedAt: new Date().toISOString(),
        statusCode: res.status,
        sourceUrl: apiUrl,
      },
    };
  }

  if (/\.(md|txt)$/i.test(parsed.pathname)) {
    const res = await fetchWithRetry(
      url,
      {
        headers: {
          accept: 'text/markdown, text/plain;q=0.9',
          'accept-language': acceptLanguageHeader(expectedLanguage),
          'user-agent': ATLAS_USER_AGENT,
        },
      },
      { fetchImpl, timeoutMs, maxAttempts, baseDelayMs, sleepImpl, randomImpl, onWarning },
    );
    const text = await res.text();
    const gate = detectSoftErrorOrGate(text, { statusCode: res.status, expectedLanguage });
    if (gate.blocked || gate.terminal) throw createLadderError(gate.error, gate);
    if (!res.ok || gate.error || countTextWords(text) < minWords) return null;

    return {
      tier: 'api',
      markdown: text.trim(),
      metadata: {
        title: null,
        statusCode: res.status,
        sourceKind: 'direct-text',
      },
      raw: {
        body: text,
        contentType: res.headers?.get?.('content-type') || 'text/plain; charset=utf-8',
        extension: parsed.pathname.toLowerCase().endsWith('.md') ? 'md' : 'txt',
        fetchedAt: new Date().toISOString(),
        statusCode: res.status,
        sourceUrl: url,
      },
    };
  }

  return null;
}

/**
 * Degrau 2: JSON embutido no HTML (JSON-LD / __NEXT_DATA__ com texto integral) seguido de HTML SSR limpo.
 * Retorna `null` para cascas vazias que dependem de JavaScript, liberando escalada para o Degrau 3.
 */
export async function tryHtmlExtraction(
  url,
  {
    fetchImpl = fetch,
    timeoutMs = 20000,
    minWords = 60,
    expectedLanguage = null,
    sleepImpl,
    randomImpl,
    maxAttempts = 3,
    baseDelayMs = 800,
    onWarning = null,
  } = {},
) {
  const res = await fetchWithRetry(
    url,
    {
      headers: {
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': acceptLanguageHeader(expectedLanguage),
        'user-agent': ATLAS_USER_AGENT,
      },
    },
    { fetchImpl, timeoutMs, maxAttempts, baseDelayMs, sleepImpl, randomImpl, onWarning },
  );
  const contentType = res.headers?.get?.('content-type') || '';
  if (contentType && !/html|xml|text/i.test(contentType)) {
    return null;
  }

  const html = await res.text();
  const rawGate = detectSoftErrorOrGate(stripHtmlTags(html), {
    statusCode: res.status,
  });
  if (rawGate.blocked || rawGate.terminal) {
    throw createLadderError(rawGate.error, rawGate);
  }
  if (!res.ok || rawGate.error || rawGate.needsBrowser) {
    return null;
  }

  const rawPayload = {
    body: html,
    contentType: contentType || 'text/html; charset=utf-8',
    extension: 'html',
    fetchedAt: new Date().toISOString(),
    statusCode: res.status,
    sourceUrl: url,
  };

  const embedded = extractEmbeddedJsonContent(html, { minWords });
  if (embedded) {
    const jsonGate = detectSoftErrorOrGate(embedded.markdown, {
      statusCode: res.status,
      expectedLanguage,
    });
    if (jsonGate.blocked) throw createLadderError(jsonGate.error, jsonGate);
    if (!jsonGate.error && !jsonGate.needsBrowser) {
      return {
        tier: 'html-json',
        markdown: embedded.markdown,
        metadata: {
          title: embedded.title,
          statusCode: res.status,
          sourceKind: embedded.sourceKind,
        },
        raw: rawPayload,
      };
    }
  }

  const ssr = htmlToSimpleMarkdown(html);
  const ssrGate = detectSoftErrorOrGate(ssr.markdown, {
    statusCode: res.status,
    expectedLanguage,
  });
  if (ssrGate.blocked) throw createLadderError(ssrGate.error, ssrGate);
  if (ssrGate.error || ssrGate.needsBrowser || countTextWords(ssr.markdown) < minWords) {
    return null;
  }

  return {
    tier: 'html-ssr',
    markdown: ssr.markdown,
    metadata: {
      title: ssr.title,
      statusCode: res.status,
      sourceKind: 'html-ssr',
    },
    raw: rawPayload,
  };
}

/**
 * Executa a escada de extração: só escala para o degrau seguinte (e mais custoso)
 * quando o degrau anterior não resolve ou devolve casca vazia.
 */
export async function extractWithLadder(
  url,
  {
    strategy = 'ladder',
    fetchImpl = fetch,
    firecrawlScrape,
    timeoutMs = 20000,
    minWords = 60,
    onWarning = null,
    expectedLanguage = null,
    robotsGuard = null,
    hostScheduler = null,
    sleepImpl,
    randomImpl,
    maxAttempts = 3,
    baseDelayMs = 800,
  } = {},
) {
  let crawlDelayMs = 0;
  if (robotsGuard) {
    const verdict = await robotsGuard.check(url);
    crawlDelayMs = verdict.crawlDelayMs ?? 0;
    if (!verdict.allowed) {
      throw createLadderError(verdict.reason || `Bloqueado por robots.txt (${url})`, {
        blocked: true,
        terminal: true,
      });
    }
  }

  const runScheduled = (fn) =>
    hostScheduler ? hostScheduler.schedule(url, fn, { crawlDelayMs }) : fn();

  if (strategy === 'ladder') {
    try {
      const apiHit = await runScheduled(() =>
        tryPublicApi(url, {
          fetchImpl,
          timeoutMs,
          minWords,
          expectedLanguage,
          sleepImpl,
          randomImpl,
          maxAttempts,
          baseDelayMs,
          onWarning,
        }),
      );
      if (apiHit) return apiHit;
    } catch (err) {
      if (err?.blocked || err?.terminal) throw err;
      onWarning?.(`Degrau 1 (API) falhou em ${url}: ${err.message}`);
    }

    try {
      const htmlHit = await runScheduled(() =>
        tryHtmlExtraction(url, {
          fetchImpl,
          timeoutMs,
          minWords,
          expectedLanguage,
          sleepImpl,
          randomImpl,
          maxAttempts,
          baseDelayMs,
          onWarning,
        }),
      );
      if (htmlHit) return htmlHit;
    } catch (err) {
      if (err?.blocked || err?.terminal) throw err;
      onWarning?.(`Degrau 2 (HTML) falhou em ${url}: ${err.message}`);
    }
  }

  if (typeof firecrawlScrape !== 'function') {
    throw new Error(
      `Extração leve não resolveu e nenhum scraper Firecrawl foi fornecido para ${url}`,
    );
  }
  const scraped = await runScheduled(() => firecrawlScrape(url));
  return {
    tier: scraped.tier || 'firecrawl',
    markdown: scraped.markdown ?? '',
    metadata: scraped.metadata ?? {},
    links: scraped.links ?? [],
    raw: scraped.raw ?? null,
  };
}
