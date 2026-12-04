Status: atual
Última verificação: 03/12/2026

# Contexto vivo do ATLAS

Estado corrente. [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md).

## Estado

- **Git:** refatoração local em `develop`. A investigação de LCP parte de `67a5ba19` e usa o release R2 fixado `a834be9d…`.
- **Conteúdo local:** 234 leituras listadas, 1.510 entidades e 4.331 relações no grafo canônico (após remoção de 4.761 `rel-graph-enrich-*` sintéticas e 8 reprovações na auditoria inicial com Ollama).
- **Navegação do grafo:** corrigido zoom/grab/pan em `KnowledgeNetworkComponent` (sem layout thrashing no `wheel`/`pointerDown`, culling por overscan, sensibilidade de zoom e limiar de drag ajustados).
- **Mapa:** arraste e roda agrupam atualizações de câmera por quadro. A abertura orienta a escolher um lugar e ajustar o período na linha do tempo.
- **Desempenho:** a home recebe quatro destaques compilados, e o catálogo conserva seus 234 cartões em chunk próprio. Os detalhes de itinerário carregam até três recomendações na hidratação. O grafo reaproveita variantes após o cálculo e o compilador monta a adjacência em uma passagem. Os rótulos do grafo têm candidatos de reserva para recortes densos.
- **Comparação com a base:** home 140,4 → 81,7 KiB JS em Brotli. HTML de itinerários 63,3 → 28,2 MB. Adjacência 255 → 3 ms.
- **Bundle comum:** 631,01 → 509,65 → 498,42 → 498,39 kB brutos. O catálogo agrupado conserva os 787 pares PT/EN. O grafo usa um índice por snapshot e reutiliza o espaçamento de cada grupo. [Medições de bundle e grafo](archive/2026-12/DESEMPENHO-ATLAS-2026-12-03.md).
- **LCP:** o preview comprime em paralelo e o benchmark mede sete navegações com cache do servidor aquecido e release local. O título na home fica visível desde o primeiro quadro. Na comparação pareada, a leitura de Marxismo foi de 292 para 268 ms, com variação menor nas outras três rotas. [Investigação e medições](archive/2026-12/INVESTIGACAO-LCP-2026-12-03.md).
- **Documentação:** o [índice](README.md) aponta para as referências vigentes de arquitetura, operação e design v2. O [guia de dados](architecture/DADOS-E-CARREGAMENTO.md) descreve os recortes e o estado de hidratação.

## Verificações

- Build com 2.171 rotas pré-renderizadas, 640 testes Angular, 306 de conteúdo e seis jornadas Chromium aprovadas. Lint, typecheck e links internos de 2.173 páginas aprovados. Três avisos de orçamento de SCSS permanecem.

## Pendências

- **Release #173:** RAG concluído. Conferência de evidência em execução; UI local e em origin/develop (624cc181).
- **Revisão humana:** dossiês e filas editoriais, leitura com leitor de tela (#13) e Ondas 50–52.
- **Leitura móvel:** investigar a intermitência do teste da barra de capítulos quando roda junto com a suíte.
- **Desempenho global:** as metas de 100× no portal e 50% menos código continuam abertas.
