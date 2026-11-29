import { isUnlistedReading } from '@core/content/editorial/public-readings';
import {
  companionOf,
  connectionsOf,
  ideologyReadings,
  MAX_READING_CONNECTIONS,
  MIN_READING_CONNECTIONS,
  paletteOf,
  readingPalette,
} from '@ideologies/data/ideology-readings';
import { publishedIdeologies } from '@ideologies/data/published-ideologies';
import type { IdeologyPage } from '@ideologies/models/ideology-page.schema';
import { ideologyPageSchema } from '@ideologies/models/ideology-page.schema';
import { ideologyDraft } from '@ideologies/utils/ideology-draft';

const draft = (slug: string, palette?: IdeologyPage['identity']['palette']) =>
  ideologyDraft({
    slug,
    title: slug,
    kind: 'tradicao',
    classificationNote: 'n',
    atlasId: 'a',
    palette,
  });

describe('ideology readings', () => {
  it('lists exactly the published sources, so a route never lacks content', () => {
    expect(ideologyReadings.map((r) => r.slug).sort()).toEqual(
      Object.keys(publishedIdeologies).sort(),
    );
  });

  it('prefers the page palette, keeps released ones and falls back to atlas', () => {
    expect(paletteOf(draft('anarquismo', 'anarquismo'))).toBe('anarquismo');
    expect(paletteOf(draft('liberalismo'))).toBe('liberal');
    expect(readingPalette('social-democracia')).toBe('social-democracia');
    expect(paletteOf(draft('desconhecida'))).toBe('atlas');
  });

  it('leads with the curated companion, not the next item in the catalogue', () => {
    expect(companionOf('marxismo')?.slug).toBe('liberalismo');
    expect(companionOf('liberalismo')?.slug).toBe('marxismo');
    expect(companionOf('social-democracia')?.slug).toBe('marxismo');
    expect(companionOf('anarquismo')?.slug).toBe('marxismo');
    expect(companionOf('inexistente')).toBeNull();
  });

  it('keeps three to five published, distinct connections with a relation and a reason', () => {
    const published = new Set(ideologyReadings.map((reading) => reading.slug));
    for (const reading of ideologyReadings) {
      expect(reading.connections.length).toBeGreaterThanOrEqual(3);
      expect(reading.connections.length).toBeLessThanOrEqual(5);
      const targets = reading.connections.map((connection) => connection.slug);
      expect(new Set(targets).size).toBe(targets.length);
      expect(targets).not.toContain(reading.slug);
      expect(targets.every((slug) => published.has(slug))).toBe(true);
      expect(reading.connections.filter((connection) => connection.lead)).toHaveLength(1);
      for (const connection of reading.connections) {
        expect(connection.reason.length).toBeGreaterThan(0);
        expect(connection.question.length).toBeGreaterThan(0);
        expect(['contraste', 'continuidade', 'divergencia', 'aprofundamento']).toContain(
          connection.relation,
        );
      }
      const listedCount = reading.connections.filter(
        (connection) => !isUnlistedReading(connection.slug),
      ).length;
      const resolved = connectionsOf(reading.slug);
      expect(resolved.length).toBeGreaterThanOrEqual(
        Math.min(listedCount, MAX_READING_CONNECTIONS),
      );
      expect(resolved.length).toBeLessThanOrEqual(MAX_READING_CONNECTIONS);
      expect(resolved.filter((connection) => !connection.derived).length).toBe(
        Math.min(listedCount, MAX_READING_CONNECTIONS),
      );
      expect(new Set(resolved.map((connection) => connection.slug)).size).toBe(resolved.length);
    }
  });

  it('tops up readings with fewer than three curated paths with derived ones, after them', () => {
    const derivedCount = ideologyReadings.reduce(
      (sum, reading) => sum + connectionsOf(reading.slug).filter((c) => c.derived).length,
      0,
    );
    expect(derivedCount).toBeGreaterThan(0);
    for (const reading of ideologyReadings) {
      const resolved = connectionsOf(reading.slug);
      const firstDerived = resolved.findIndex((connection) => connection.derived);
      if (firstDerived < 0) continue;
      expect(firstDerived).toBeLessThan(MIN_READING_CONNECTIONS);
      expect(resolved.length).toBeLessThanOrEqual(MIN_READING_CONNECTIONS);
      expect(resolved.slice(firstDerived).every((connection) => connection.derived)).toBe(true);
      for (const connection of resolved.slice(firstDerived)) {
        expect(connection.reason.length).toBeGreaterThan(0);
        expect(isUnlistedReading(connection.slug)).toBe(false);
      }
    }
  });

  it('accepts the same chapter contract for people, events, institutions, periods and concepts', () => {
    for (const kind of ['pessoa', 'acontecimento', 'instituicao', 'periodo', 'conceito'] as const) {
      const page = ideologyDraft({
        slug: `leitura-${kind}`,
        title: kind,
        kind,
        classificationNote: 'n',
        atlasId: 'a',
      });
      expect(ideologyPageSchema.safeParse(page).success).toBe(true);
    }
  });

  it('drops unpublished targets instead of rendering a broken route', () => {
    expect(connectionsOf('inexistente')).toEqual([]);
  });
});
