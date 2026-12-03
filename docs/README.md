Status: atual
Última verificação: 03/12/2026

# Documentação do ATLAS

Comece pelo [contexto vivo](ACTIVE_CONTEXT.md) para conferir o estado, as verificações e as pendências do projeto. O [contrato do projeto](../AGENTS.md) reúne as regras. O [sistema de prompt](agents/PROMPT-SYSTEM.md) indica quais instruções e skills usar em cada tarefa.

## Produto e engenharia

- [Escopo atual](product/ESCOPO-ATUAL.md) para rotas e limites do produto.
- [Arquitetura](architecture/ARCHITECTURE.md) para camadas e dependências, [dados e carregamento](architecture/DADOS-E-CARREGAMENTO.md) para projeções, manifestos e cache.
- [Decisões](DECISIONS.md), [dependências](reference/DEPENDENCIES.md) e [perfis OpenBot](agents/OPENBOT.md) para referências técnicas e de agentes.

## Conteúdo e acervo

- [Fluxo de população](architecture/FLUXO-DE-POPULACAO.md) para extração, consolidação e montagem a partir do grafo.
- [Ingestão reproduzível](architecture/INGESTAO-REPRODUZIVEL.md) para capturas Wikimedia, hashes e replay.
- [Firecrawl e RAG](architecture/FLUXO-FIRECRAWL.md) para descoberta, corpus local e rascunhos. Consulte também o [ADR-001](architecture/ADR-001-BUSCA-SEMANTICA-E-RAG.md) e os [experimentos](../experiments/rag/README.md).
- [Padrão de páginas](design/PAGE_STANDARD.md) para as leituras, [guia de voz](design/GUIA-DE-VOZ.md) para texto e atribuição e [conferência editorial](reference/CONFERENCIA-EDITORIAL.md) para a revisão.
- [Imagens de abertura](design/IMAGENS-DE-ABERTURA.md), [revisão de capítulos](design/REVISAO-DE-CAPITULOS.md) e [selo de revisão por IA](quality/SELO-REVISAO-IA.md).

## Design e navegação

- [Sistema de design](design/DESIGN-SYSTEM.md) para identidade, componentes e acessibilidade.
- [Tipos](design/GRAFO-TIPOS.md) e [rótulos](design/GRAFO-ROTULOS.md) do grafo, [auditoria de UX do grafo e mapa](design/GRAFO-MAPA-UX.md) e [mapa-múndi](design/MAPA-MUNDI.md).
- [Itinerários](design/ITINERARIOS.md), [retenção de leitura](design/READING_RETENTION.md) e [tour guiado](design/TOUR-GUIADO.md).

## Operação

- [Produção](operations/PRODUCAO.md) para CI, release, Cloudflare Pages e R2.
- [Métricas](operations/METRICAS.md) para audiência, proveniência e popularidade.
- [LinkedIn](social/linkedin/README.md) para a série de desenvolvimento do projeto.

## Pesquisa e histórico

- [Plano de expansão Haiku e Sonnet](research/PLANO-EXPANSAO-HAIKU-SONNET-2026-11.md) e [gold set](research/gold-set-2026-11/README.md).
- [Linha de base](research/EXPANSAO-BASELINE-2026-11.md), [calibração da Onda 1](research/ONDA1-CALIBRACAO-2026-11.md), [expansão de relações](research/EXPANSAO-RELACOES-2026-11.md) e [auditoria dos verbetes](research/AUDITORIA-VERBETES-2026-11.md).
- [Arquivo de novembro de 2026](archive/2026-11/README.md) para diagnósticos, medições, revisões, planos executados e histórico do contexto vivo.

Atualize a referência do assunto quando houver mudança durável. Registre o estado corrente no contexto vivo e guarde resultados datados em `archive/<ano-mês>/`. Ao mover documentos, confira os links relativos. `npm run check:links` verifica os links do site após o build.
