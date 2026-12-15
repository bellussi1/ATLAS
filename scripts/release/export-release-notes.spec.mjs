import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  formatReleaseBody,
  formatReleaseTitle,
  loadChangelogReleases,
} from './export-release-notes.mjs';

describe('export-release-notes', () => {
  it('links GitHub readers to the portal with the query and fragment intact', () => {
    const item = { text: 'Ver ficha', route: '/grafos?no=marx#fontes' };
    const body = formatReleaseBody({ summary: '', sections: [{ title: 'Grafo', items: [item] }] });
    assert.ok(body.includes('[Abrir](https://atlas.bellussi.dev/grafos?no=marx#fontes)'));
  });

  it('formats title and markdown body in the standard editorial changelog structure', () => {
    const entry = {
      version: 'v0.9.0',
      title: 'Internacionalização (i18n) completa',
      summary: 'Resumo curto da versão.',
      sections: [
        {
          title: 'Novidades',
          items: [
            { scope: 'Cabeçalho', text: 'Botão único com bandeira SVG.' },
            { scope: null, text: 'Ajuste geral.' },
          ],
        },
      ],
    };

    assert.equal(formatReleaseTitle(entry), 'v0.9.0 — Internacionalização (i18n) completa');
    assert.equal(
      formatReleaseBody(entry, 'v0.8.0'),
      [
        'Resumo curto da versão.',
        '',
        '## Novidades',
        '- **Cabeçalho:** Botão único com bandeira SVG.',
        '- Ajuste geral.',
        '',
        '**Full Changelog**: https://github.com/bellussi1/ATLAS/compare/v0.8.0...v0.9.0',
        '',
      ].join('\n'),
    );
  });

  it('loads curated releases from changelog-data.ts', async () => {
    const releases = await loadChangelogReleases();
    assert.ok(Array.isArray(releases) && releases.length > 0);
    assert.ok(releases.some((r) => r.version === 'v0.8.0'));
    assert.ok(releases.some((r) => r.version === 'v0.9.0'));
  });
});
