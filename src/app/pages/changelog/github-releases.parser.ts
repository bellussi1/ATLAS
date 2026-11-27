import type { ChangelogItem, ChangelogRelease, ChangelogSection } from './changelog-data';

export interface GitHubReleaseDto {
  readonly tag_name: string;
  readonly name?: string | null;
  readonly body?: string | null;
  readonly published_at?: string | null;
  readonly created_at?: string | null;
  readonly draft?: boolean;
  readonly prerelease?: boolean;
  readonly html_url?: string;
}

function stripMarkdown(text: string): string {
  return text
    .replaceAll(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replaceAll(/\*\*([^*]+)\*\*/g, '$1')
    .replaceAll(/__([^_]+)__/g, '$1')
    .replaceAll(/`([^`]+)`/g, '$1')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

function formatDateBr(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

function cleanReleaseTitle(tag: string, rawName?: string | null): string {
  const trimmed = rawName?.trim() ?? '';
  if (!trimmed) return `Versão ${tag}`;
  const escapedTag = tag.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const withoutTag = trimmed
    .replace(new RegExp(`^${escapedTag}\\s*[—–:\\-|]?\\s*`, 'i'), '')
    .trim();
  return withoutTag || `Versão ${tag}`;
}

const SCOPE_ROUTE_MAP: Readonly<Record<string, string>> = {
  leituras: '/leituras',
  leitura: '/leituras',
  itinerários: '/itinerarios',
  itinerarios: '/itinerarios',
  grafo: '/grafos',
  grafos: '/grafos',
  mapa: '/mapa',
  acervo: '/acervo',
  busca: '/acervo',
  tema: '/grafos',
  changelog: '/changelog',
  'tema escuro': '/grafos',
  'mobile e svg': '/grafos',
};

function parseBulletItem(rawBullet: string): ChangelogItem | null {
  let working = rawBullet.trim();
  if (!working) return null;

  let scope: string | null = null;
  const scopeMatch = working.match(/^\*\*([^*:]+):?\*\*:?\s+(.+)$/);
  if (scopeMatch) {
    scope = scopeMatch[1].trim();
    working = scopeMatch[2].trim();
  }

  let route: string | undefined;
  const routeMatch = working.match(/\[[^\]]+\]\((\/[a-z0-9\-_/]*)\)/i);
  if (routeMatch && !routeMatch[1].startsWith('//')) {
    route = routeMatch[1];
  } else if (scope) {
    route = SCOPE_ROUTE_MAP[scope.toLowerCase()];
  }

  const text = stripMarkdown(working);
  if (!text) return null;

  return route ? { scope, text, route } : { scope, text };
}

function parseBody(
  body: string | null | undefined,
  tag: string,
): {
  summary: string;
  sections: ChangelogSection[];
} {
  const lines = (body ?? '').split(/\r?\n/);
  const introLines: string[] = [];
  const sections: { title: string; items: ChangelogItem[] }[] = [];
  let currentSection: { title: string; items: ChangelogItem[] } | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const headingMatch = line.match(/^#{2,3}\s+(.+)$/);
    if (headingMatch) {
      const title = stripMarkdown(headingMatch[1]);
      if (title) {
        currentSection = { title, items: [] };
        sections.push(currentSection);
      }
      continue;
    }

    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      const item = parseBulletItem(bulletMatch[1]);
      if (!item) continue;
      if (!currentSection) {
        currentSection = { title: 'Atualizações', items: [] };
        sections.push(currentSection);
      }
      currentSection.items.push(item);
      continue;
    }

    if (!currentSection) {
      introLines.push(stripMarkdown(line));
    }
  }

  const nonEmptySections = sections.filter((section) => section.items.length > 0);
  const summary =
    introLines.join(' ').trim() || `Atualizações publicadas na versão ${tag} do ATLAS.`;

  return { summary, sections: nonEmptySections };
}

function parseSemver(tag: string): [number, number, number] {
  const match = tag.match(/^v?(\d+)\.(\d+)\.(\d+)/);
  if (!match) return [0, 0, 0];
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function parseGitHubReleases(dtos: readonly GitHubReleaseDto[]): ChangelogRelease[] {
  const mapped = dtos
    .filter((dto) => !dto.draft && !dto.prerelease && Boolean(dto.tag_name?.trim()))
    .map((dto, index) => {
      const version = dto.tag_name.trim();
      const rawDate = (dto.published_at || dto.created_at || '').slice(0, 10);
      const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '1970-01-01';
      const { summary, sections } = parseBody(dto.body, version);

      const release: ChangelogRelease = {
        version,
        date: formatDateBr(isoDate),
        isoDate,
        title: cleanReleaseTitle(version, dto.name),
        summary,
        ...(dto.html_url ? { githubUrl: dto.html_url } : {}),
        sections,
      };
      return { release, index };
    });

  mapped.sort((a, b) => {
    const dateCmp = b.release.isoDate.localeCompare(a.release.isoDate);
    if (dateCmp !== 0) return dateCmp;

    const pa = parseSemver(a.release.version);
    const pb = parseSemver(b.release.version);
    for (let i = 0; i < 3; i++) {
      if (pb[i] !== pa[i]) return pb[i] - pa[i];
    }
    return a.index - b.index;
  });

  return mapped.map((entry) => entry.release);
}
