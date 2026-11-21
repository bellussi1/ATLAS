Status: atual
Última verificação: 21/11/2026

# Escopo atual: exploração, leituras contínuas, itinerários, mapa-múndi e novidades

Pedido posterior de 01/11/2026 ampliou o escopo para busca universal, catálogos, páginas permanentes, leituras contínuas, itinerários editoriais, mapa-múndi geopolítico e histórico de versões. As leituras e a mesa da Home seguem disponíveis.

**Rotas:** `/`, `/leituras`, `/leitura/:slug`, `/itinerarios`, `/itinerario/:slug`, `/acervo`, `/acervo/entidades`, `/acervo/ideologias`, `/acervo/pessoas`, `/acervo/obras`, `/acervo/fontes`, `/acervo/paises`, `/acervo/estados`, `/acervo/cidades`, `/acervo/locais`, `/acervo/regimes`, `/acervo/partidos`, `/acervo/instituicoes`, `/acervo/acontecimentos`, `/acervo/conceitos`, `/acervo/lugares`, `/verbete/:slug`, `/grafos`, `/mapa`, `/privacidade`, `/cookies` e `/changelog`. As antigas rotas top-level e de catálogo respondem 301 para os destinos atuais em `public/_redirects`. `/acervo/fontes#source-<id>` mantém o destino das referências.

**Leituras, itinerários e mapa-múndi:** estão publicados `/leituras` e os pacotes em `/leitura/:slug`, os percursos em `/itinerarios` e `/itinerario/:slug` (ver [Itinerários editoriais](../design/ITINERARIOS.md)) e o mapa-múndi em `/mapa` (ver [Mapa-múndi histórico e geopolítico](../design/MAPA-MUNDI.md)). Leituras marcadas com `unlisted: true` em `public-readings.ts` permanecem acessíveis por URL direta com `robots: noindex, follow`, fora do sitemap, da home e dos links automáticos.

- Busca e filtros usam `q`, `tipo` e `estado`; a página de detalhe permite voltar ao recorte anterior. Permalink e canonical não dependem desses parâmetros. IDs e slugs existentes preservados.
- `/conhecimento` e `/comparar` redirecionam para `/acervo`; `/grafo` e `/rede` redirecionam para `/grafos`.
- Endereços desconhecidos mostram "Página não encontrada" no próprio endereço, sem redirecionar para a home. Verbetes desconhecidos usam a mesma mensagem na SPA e não são gerados no prerender.

Verificações e limites: [Knowledge Explorer](../archive/2026-11/quality/KNOWLEDGE-EXPLORER.md).

**Rede:** geometria antecipada por coleção; filtros de tipo, família de relação, coleção e período (`anoDe`/`anoAte`); vizinhança de 1/2 saltos (`no`, `saltos`) com histórico do navegador; caminho mais curto entre dois verbetes (`de`/`para`). Fontes, direção, incerteza e lacunas seguem explícitas; a interface não calcula similaridade nem inventa causalidade. [Método e validação](../archive/2026-11/quality/REDE-E-COMPARADORES.md).

**Ampliação editorial:** dois países, dois recortes de regime, um partido, uma instituição, um acontecimento e uma obra, com fontes institucionais. Tipos `country` e `regime` têm contratos próprios, sem reclassificar automaticamente lugares, governos ou formações políticas antigas. Quatro narrativas têm tradução para inglês revisada pelo assistente, identificada como IA e sem revisão humana; o estado historiográfico segue pendente. Seletor de idioma e fallback valem para catálogos e registros, não para a interface inteira nem para os dossiês. [Contratos e validação](../archive/2026-11/quality/AMPLIACAO-EDITORIAL-E-IDIOMAS.md).
