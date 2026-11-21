import { type GitHubReleaseDto, parseGitHubReleases } from './github-releases.parser';

describe('parseGitHubReleases', () => {
  it('filters drafts and prereleases and parses title, summary, sections, scopes and internal routes', () => {
    const dtos: GitHubReleaseDto[] = [
      {
        tag_name: 'v0.6.0-rc.1',
        name: 'Pre-release',
        prerelease: true,
        published_at: '2026-12-01T10:00:00Z',
      },
      {
        tag_name: 'v0.6.0-draft',
        name: 'Draft',
        draft: true,
        published_at: '2026-12-01T10:00:00Z',
      },
      {
        tag_name: 'v0.5.0',
        name: 'v0.5.0 — Novas leituras e espelho de mídia',
        published_at: '2026-11-21T20:27:00Z',
        html_url: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.5.0',
        body: [
          'Dezoito novas **leituras contínuas** e espelho próprio de imagens.',
          '',
          '## Conteúdo',
          '- **Leituras:** Novas páginas em [Leituras contínuas](/leituras).',
          '- **Itinerários:** Novo percurso [Escravidão e cidadania](/itinerarios).',
          '',
          '### Melhorias',
          '- Carregamento mais leve sem depender de host externo.',
        ].join('\n'),
      },
    ];

    const parsed = parseGitHubReleases(dtos);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]).toEqual({
      version: 'v0.5.0',
      date: '21/11/2026',
      isoDate: '2026-11-21',
      title: 'Novas leituras e espelho de mídia',
      summary: 'Dezoito novas leituras contínuas e espelho próprio de imagens.',
      githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.5.0',
      sections: [
        {
          title: 'Conteúdo',
          items: [
            {
              scope: 'Leituras',
              text: 'Novas páginas em Leituras contínuas.',
              route: '/leituras',
            },
            {
              scope: 'Itinerários',
              text: 'Novo percurso Escravidão e cidadania.',
              route: '/itinerarios',
            },
          ],
        },
        {
          title: 'Melhorias',
          items: [
            {
              scope: null,
              text: 'Carregamento mais leve sem depender de host externo.',
            },
          ],
        },
      ],
    });
  });

  it('groups bullets without headings under Atualizações and sorts newest first', () => {
    const dtos: GitHubReleaseDto[] = [
      {
        tag_name: 'v0.3.0',
        created_at: '2026-11-10T12:00:00Z',
        body: '- Correção de acessibilidade.',
      },
      {
        tag_name: 'v0.4.0',
        published_at: '2026-11-20T12:00:00Z',
        body: '',
      },
    ];

    const parsed = parseGitHubReleases(dtos);
    expect(parsed.map((r) => r.version)).toEqual(['v0.4.0', 'v0.3.0']);
    expect(parsed[0].title).toBe('Versão v0.4.0');
    expect(parsed[1].sections).toEqual([
      {
        title: 'Atualizações',
        items: [{ scope: null, text: 'Correção de acessibilidade.' }],
      },
    ]);
  });
});
