// Montagem das entradas do changelog (`sync-changelog.mjs`) sem Git nem disco: o CLI injeta as
// tags, as entradas existentes e o log de cada intervalo.
const CATEGORY_MAP = new Map([
  ['feat', 'Novidades'],
  ['content', 'Conteúdo'],
  ['conteudo', 'Conteúdo'],
  ['perf', 'Desempenho e correções'],
  ['fix', 'Desempenho e correções'],
]);

const CATEGORY_ORDER = ['Novidades', 'Conteúdo', 'Desempenho e correções'];

const IGNORED_SCOPES = new Set([
  'ci',
  'build',
  'cache',
  'infra',
  'release',
  'rag',
  'media',
  'git',
  'test',
  'e2e',
  'lint',
  'chore',
  'docs',
  'referencias',
]);

function parseSemver(tag) {
  const match = tag.match(/^v(\d+)\.(\d+)\.(\d+)/);
  if (!match) return [0, 0, 0];
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function compareSemverDesc(a, b) {
  const pa = parseSemver(a.tag);
  const pb = parseSemver(b.tag);
  for (let i = 0; i < 3; i++) {
    if (pb[i] !== pa[i]) return pb[i] - pa[i];
  }
  return 0;
}

function formatDateBr(isoDate) {
  const [y, m, d] = isoDate.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

function capitalize(text) {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function parseCommitSubject(subject) {
  if (/^(Merge|Revert|fixup!)/i.test(subject)) return null;
  const match = subject.match(/^([a-z]+)(?:\(([^)]+)\))?!?:\s*(.+)$/);
  if (!match) return null;
  const [, type, rawScope, description] = match;
  const scope = rawScope?.trim().toLowerCase() ?? null;
  if (scope && IGNORED_SCOPES.has(scope)) return null;
  const category = CATEGORY_MAP.get(type);
  if (!category) return null;
  return {
    category,
    scope: scope ? capitalize(scope) : null,
    text: `${capitalize(description.trim())}.`,
  };
}

// Curated entries are kept as written, also when their tag does not exist (yet) in this clone.
export function buildReleases({ tags, existingByVersion, logFor }) {
  const releases = [];
  for (let i = 0; i < tags.length; i++) {
    const current = tags[i];
    const existing = existingByVersion.get(current.tag);
    if (existing?.curated) {
      releases.push(existing);
      continue;
    }

    const previous = tags[i + 1];
    const range = previous ? `${previous.tag}..${current.tag}` : current.tag;
    const logRaw = logFor(range);
    const grouped = new Map(CATEGORY_ORDER.map((c) => [c, []]));
    const seenTexts = new Set();

    for (const subject of logRaw.split(/\r?\n/).filter(Boolean)) {
      const parsed = parseCommitSubject(subject);
      if (!parsed) continue;
      const dedupeKey = `${parsed.category}:${parsed.text.toLowerCase()}`;
      if (seenTexts.has(dedupeKey)) continue;
      seenTexts.add(dedupeKey);
      grouped.get(parsed.category).push({
        scope: parsed.scope,
        text: parsed.text,
      });
    }

    const sections = CATEGORY_ORDER.map((title) => ({
      title,
      items: grouped.get(title),
    })).filter((section) => section.items.length > 0);

    releases.push({
      version: current.tag,
      date: formatDateBr(current.date),
      isoDate: current.date,
      title: existing?.title ?? `Versão ${current.tag}`,
      summary: existing?.summary ?? 'Atualizações publicadas nesta versão do ATLAS.',
      sections,
    });
  }

  const taggedVersions = new Set(tags.map((entry) => entry.tag));
  for (const [version, existing] of existingByVersion.entries()) {
    if (existing?.curated && !taggedVersions.has(version)) {
      releases.push(existing);
    }
  }
  releases.sort((a, b) => compareSemverDesc({ tag: a.version }, { tag: b.version }));
  return releases;
}
