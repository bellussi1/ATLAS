Status: atual
Última verificação: 03/12/2026

# Contexto vivo do ATLAS

Estado corrente. [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md).

## Estado

- **Git:** refatoração local em `develop`. A investigação de LCP parte de `67a5ba19` e usa o release R2 fixado `a834be9d…`.
- **Conteúdo local:** 234 leituras, 1.510 entidades e 3.674 relações após a [auditoria local](archive/2026-12/AUDITORIA-RELACOES-2026-12-03.md).
- **Navegação:** atualizações do mapa por quadro e zoom do grafo com transformação direta durante o gesto. [Medições](archive/2026-12/GESTOS-GRAFO-MAPA-2026-12-03.md).
- **Comparação com a base:** JS referenciado no HTML inicial da home, 140,4 → 94,3 → 81,7 KiB em Brotli. HTML total de 146 itinerários, 63,3 → 28,2 MB brutos, com a mesma ordem de recomendações. Mediana da compilação da adjacência, 255 → 3 ms, com o mesmo conteúdo gerado (`60fb9661…`).
- **Bundle comum:** 631,01 → 509,65 → 498,42 → 498,39 kB brutos. O catálogo agrupado conserva os 787 pares PT/EN. O grafo usa um índice por snapshot e reutiliza o espaçamento de cada grupo. [Medições de bundle e grafo](archive/2026-12/DESEMPENHO-ATLAS-2026-12-03.md).
- **LCP:** o preview comprime em paralelo e o benchmark mede sete navegações com cache do servidor aquecido e release local. O título na home fica visível desde o primeiro quadro. Na comparação pareada, a leitura de Marxismo foi de 292 para 268 ms, com variação menor nas outras três rotas. [Investigação e medições](archive/2026-12/INVESTIGACAO-LCP-2026-12-03.md).
- **Documentação:** o [índice](README.md) aponta para as referências vigentes de arquitetura, operação e design v2. O [guia de dados](architecture/DADOS-E-CARREGAMENTO.md) descreve os recortes e o estado de hidratação.

## Verificações

- Build com 2.171 rotas pré-renderizadas, 640 testes Angular, 306 de conteúdo e seis jornadas Chromium aprovadas. Lint, typecheck e links internos de 2.173 páginas aprovados. Três avisos de orçamento de SCSS permanecem.

## Pendências

- **Release / CI:** validar as mudanças locais antes do PR `develop` → `master`. Publicação de conteúdo e release dependem de aprovação humana.
- **Revisão humana:** dossiês e filas editoriais, leitura com leitor de tela (#13) e Ondas 50–52.
- **Leitura móvel:** investigar a intermitência do teste da barra de capítulos quando roda junto com a suíte.
- **Desempenho global:** as metas de 100× no portal e 50% menos código continuam abertas.
