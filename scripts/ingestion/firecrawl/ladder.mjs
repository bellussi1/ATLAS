// Escada de extração leve para o corpus local do ATLAS:
// Degrau 1 (API pública / texto direto) -> Degrau 2 (JSON no HTML / HTML SSR) -> Degrau 3 (Firecrawl Local sob demanda).
// Nunca tenta contornar autenticação, bloqueios 403/WAF ou CAPTCHAs.

export const ATLAS_USER_AGENT =
  'ATLAS-Research/1.0 (+https://atlas.bellussi.dev; educational corpus extraction)';

const BLOCKED_STATUS_CODES = new Set([401, 403, 407, 451]);
const DEAD_STATUS_CODES = new Set([404, 410]);

const CAPTCHA_OR_GATE_RE =
  /\b(captcha|recaptcha|hcaptcha|turnstile|cf-browser-verification|checking your browser|verify you are human|verifique que você é humano|attention required!\s*\|\s*cloudflare|enable cookies to continue)\b/i;
const SOFT_404_RE = /\b(404|not found|object not found|página não encontrada|page not found)\b/i;
const JS_SHELL_RE =
  /\b(enable javascript|you need to enable javascript|please turn javascript on|javascript is required|ative o javascript)\b/i;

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

/**
 * Classifica o corpo e metadados HTTP antes de aceitar um scrape ("200 também mente").
 * - `blocked`: exige parada imediata (401/403/451/CAPTCHA/WAF), sem escalar para browser.
 * - `needsBrowser`: indica casca vazia dependente de JS no cliente, segura para escalar ao Firecrawl Local.
 * - `error`: erro HTTP ou soft-404.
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

  return { error: null, blocked: false, terminal: false, needsBrowser: false };
}

export function decodeHtmlEntities(input) {
  return (input || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    });
}

function stripNoiseHtml(html) {
  return (html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(
      /<(script|style|noscript|template|svg|nav|header|footer|aside|form|iframe)\b[^>]*>[\s\S]*?<\/\1>/gi,
      ' ',
    );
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
    if (m?.[1] && countTextWords(m[1].replace(/<[^>]+>/g, ' ')) >= 40) {
      return m[1];
    }
  }
  return cleanedHtml;
}

export function htmlToSimpleMarkdown(html) {
  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html || '');
  const title = titleMatch
    ? decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, '')).trim()
    : null;

  const cleaned = stripNoiseHtml(html);
  const region = pickPrimaryHtmlRegion(cleaned);

  const markdown = decodeHtmlEntities(
    region
      .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, '\n\n# $1\n\n')
      .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n## $1\n\n')
      .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, '\n\n### $1\n\n')
      .replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, '\n\n#### $1\n\n')
      .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
      .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, '\n\n> $1\n\n')
      .replace(/<(?:p|div|section|tr)\b[^>]*>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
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
        body: decodeHtmlEntities(node[field].replace(/<[^>]+>/g, ' ')).trim(),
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
  const ldRe = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = ldRe.exec(html || '')) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const rich = findRichTextInJson(parsed);
      if (rich && countTextWords(rich.body) >= minWords) {
        const heading = rich.title ? `# ${rich.title}\n\n` : '';
        return {
          title: rich.title,
          markdown: `${heading}${rich.body}`.trim(),
        };
      }
    } catch {
      // Ignora blocos JSON-LD malformados
    }
  }
  return null;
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
  { fetchImpl = fetch, timeoutMs = 20000, minWords = 60 } = {},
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
    const res = await fetchImpl(apiUrl, {
      headers: {
        accept: 'application/json',
        'user-agent': ATLAS_USER_AGENT,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const gate = detectSoftErrorOrGate('', { statusCode: res.status });
    if (gate.blocked) throw createLadderError(gate.error, gate);
    if (!res.ok) return null;

    const data = await res.json().catch(() => null);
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
    };
  }

  if (/\.(md|txt)$/i.test(parsed.pathname)) {
    const res = await fetchImpl(url, {
      headers: {
        accept: 'text/markdown, text/plain;q=0.9',
        'user-agent': ATLAS_USER_AGENT,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await res.text();
    const gate = detectSoftErrorOrGate(text, { statusCode: res.status });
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
    };
  }

  return null;
}

/**
 * Degrau 2: JSON embutido no HTML (JSON-LD com texto integral) seguido de HTML SSR limpo.
 * Retorna `null` para cascas vazias que dependem de JavaScript, liberando escalada para o Degrau 3.
 */
export async function tryHtmlExtraction(
  url,
  { fetchImpl = fetch, timeoutMs = 20000, minWords = 60 } = {},
) {
  const res = await fetchImpl(url, {
    headers: {
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'user-agent': ATLAS_USER_AGENT,
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const contentType = res.headers?.get?.('content-type') || '';
  if (contentType && !/html|xml|text/i.test(contentType)) {
    return null;
  }

  const html = await res.text();
  const rawGate = detectSoftErrorOrGate(html.replace(/<[^>]+>/g, ' '), {
    statusCode: res.status,
  });
  if (rawGate.blocked || rawGate.terminal) {
    throw createLadderError(rawGate.error, rawGate);
  }
  if (!res.ok || rawGate.error || rawGate.needsBrowser) {
    return null;
  }

  const embedded = extractEmbeddedJsonContent(html, { minWords });
  if (embedded) {
    const jsonGate = detectSoftErrorOrGate(embedded.markdown, { statusCode: res.status });
    if (jsonGate.blocked) throw createLadderError(jsonGate.error, jsonGate);
    if (!jsonGate.error && !jsonGate.needsBrowser) {
      return {
        tier: 'html-json',
        markdown: embedded.markdown,
        metadata: {
          title: embedded.title,
          statusCode: res.status,
          sourceKind: 'json-ld',
        },
      };
    }
  }

  const ssr = htmlToSimpleMarkdown(html);
  const ssrGate = detectSoftErrorOrGate(ssr.markdown, { statusCode: res.status });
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
  } = {},
) {
  if (strategy === 'ladder') {
    try {
      const apiHit = await tryPublicApi(url, { fetchImpl, timeoutMs, minWords });
      if (apiHit) return apiHit;
    } catch (err) {
      if (err?.blocked || err?.terminal) throw err;
      onWarning?.(`Degrau 1 (API) falhou em ${url}: ${err.message}`);
    }

    try {
      const htmlHit = await tryHtmlExtraction(url, { fetchImpl, timeoutMs, minWords });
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
  const scraped = await firecrawlScrape(url);
  return {
    tier: scraped.tier || 'firecrawl',
    markdown: scraped.markdown ?? '',
    metadata: scraped.metadata ?? {},
    links: scraped.links ?? [],
  };
}
