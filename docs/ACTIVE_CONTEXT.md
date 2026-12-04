Status: atual
Última verificação: 04/12/2026

# Contexto vivo do ATLAS

Estado corrente. [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md).

## Estado

- **Git:** `develop` reúne os commits das branches locais e das seis worktrees. A migração para Sigma entrou em `86b197d5`.
- **Produção:** v0.27.0 publicada no Pages (`0222accb`). Conteúdo `bc4a4a48…` com 1.510 entidades e 5.676 relações. [Revisão](archive/2026-12/REVISAO-RELACOES-V0.26.0.md).
- **Grafo:** Sigma.js em `/grafos`, com ficha de leitura e alvos móveis de 44 px. A abertura do verbete tem prioridade sobre a sincronização de `?no=`. [Ensaio SVG, Canvas e Sigma](archive/2026-12/RENDERIZADORES-GRAFO-2026-12-03.md).
- **Comparação com a base:** JS referenciado no HTML inicial da home, 140,4 → 94,3 → 81,7 KiB em Brotli. HTML total de 146 itinerários, 63,3 → 28,2 MB brutos, com a mesma ordem de recomendações. Mediana da compilação da adjacência, 255 → 3 ms, com o mesmo conteúdo gerado (`60fb9661…`).
- **Bundle comum:** 631,01 → 509,65 → 498,42 → 498,39 kB brutos. O catálogo agrupado conserva os 787 pares PT/EN. O grafo usa um índice por snapshot e reutiliza o espaçamento de cada grupo. [Medições de bundle e grafo](archive/2026-12/DESEMPENHO-ATLAS-2026-12-03.md).
- **LCP:** o preview comprime em paralelo e o benchmark mede sete navegações com cache do servidor aquecido e release local. O título na home fica visível desde o primeiro quadro. Na comparação pareada, a leitura de Marxismo foi de 292 para 268 ms, com variação menor nas outras três rotas. [Investigação e medições](archive/2026-12/INVESTIGACAO-LCP-2026-12-03.md).
- **Itinerários:** entrada e próxima parada em destaque. No celular, índice recolhível. Desvios, contexto e fontes sob demanda. Âncoras validadas no build e período da Constituinte (1987–1988) corrigido em PT/EN.
- **Grafo interativo:** o painel do verbete abre uma vista 3D sob demanda de até 18 ligações filtradas. O 2D preserva a câmera ao voltar e ancora roda e pinça. O Acervo fica no menu Seções.

## Verificações

- Build com 2.171 rotas pré-renderizadas e SCSS do grafo dentro de 25 kB. A correção da navegação passou em 46 testes do componente e nos 30 cenários Chromium do grafo.

## Pendências

- **Revisão humana:** dossiês e filas editoriais, leitura com leitor de tela (#13) e Ondas 50–52.
- **Gesto no grafo:** ajustes locais após v0.26.0. [Medições](archive/2026-12/INTERACAO-DO-GRAFO-2026-12-03.md).
- **Cache da home:** a URL sem parâmetros ainda servia v0.26.0 após o deploy da v0.27.0.
- **Leitura móvel:** investigar a intermitência do teste da barra de capítulos quando roda junto com a suíte.
- **Cobertura editorial:** 738 capítulos parciais em 234 leituras listadas. Entre 146 itinerários, 18 não têm bibliografia própria e 84 de 810 paradas em 27 roteiros não têm referência direta.
