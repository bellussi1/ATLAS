Status: atual
Última verificação: 03/12/2026

# Contexto vivo do ATLAS

Estado corrente. [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md).

## Estado

- **Git:** `develop` reúne os commits das branches locais e das seis worktrees. A migração para Sigma entrou em `86b197d5`.
- **Conteúdo:** a v0.26.0 fixa o release `41c9f539…`, com 1.510 entidades e 5.676 relações. O lote intermediário de 7.879 relações está em `78d4e64e`. [Revisão](archive/2026-12/REVISAO-RELACOES-V0.26.0.md).
- **Grafo:** afirmações sob demanda e fila de prioridade nos caminhos. Sigma.js em `/grafos`, com formas por tipo, rótulos compactos no celular e sugestões contextualizadas. [Ensaio SVG, Canvas e Sigma](archive/2026-12/RENDERIZADORES-GRAFO-2026-12-03.md).
- **Comparação com a base:** JS referenciado no HTML inicial da home, 140,4 → 94,3 → 81,7 KiB em Brotli. HTML total de 146 itinerários, 63,3 → 28,2 MB brutos, com a mesma ordem de recomendações. Mediana da compilação da adjacência, 255 → 3 ms, com o mesmo conteúdo gerado (`60fb9661…`).
- **Bundle comum:** 631,01 → 509,65 → 498,42 → 498,39 kB brutos. O catálogo agrupado conserva os 787 pares PT/EN. O grafo usa um índice por snapshot e reutiliza o espaçamento de cada grupo. [Medições de bundle e grafo](archive/2026-12/DESEMPENHO-ATLAS-2026-12-03.md).
- **LCP:** o preview comprime em paralelo e o benchmark mede sete navegações com cache do servidor aquecido e release local. O título na home fica visível desde o primeiro quadro. Na comparação pareada, a leitura de Marxismo foi de 292 para 268 ms, com variação menor nas outras três rotas. [Investigação e medições](archive/2026-12/INVESTIGACAO-LCP-2026-12-03.md).
- **Documentação:** o [índice](README.md) aponta para as referências vigentes de arquitetura, operação e design v2. O [guia de dados](architecture/DADOS-E-CARREGAMENTO.md) descreve os recortes e o estado de hidratação.
- **Grafo interativo:** o painel do verbete abre uma vista 3D sob demanda de até 18 ligações filtradas. O 2D preserva a câmera ao voltar e ancora roda e pinça. O Acervo fica no menu Seções.

## Verificações

- 3D e gestos: 65 unitários e quatro jornadas Chromium aprovados. Preview em loopback e IPv4 da LAN.
- Build com 2.171 rotas pré-renderizadas, 640 testes Angular, 306 de conteúdo e seis jornadas Chromium aprovadas. Lint, typecheck e links internos de 2.173 páginas aprovados. Três avisos de orçamento de SCSS permanecem.

## Pendências

- **Revisão humana:** dossiês e filas editoriais, leitura com leitor de tela (#13) e Ondas 50–52.
- **Gesto no grafo:** ajustes locais após v0.26.0. [Medições](archive/2026-12/INTERACAO-DO-GRAFO-2026-12-03.md).
- **Leitura móvel:** investigar a intermitência do teste da barra de capítulos quando roda junto com a suíte.
- **Desempenho global:** as metas de 100× no portal e 50% menos código continuam abertas.
