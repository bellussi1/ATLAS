Status: histórico
Data: 03/12/2026

# Investigação do LCP no ATLAS

## Diagnóstico

As três medições por rota da rodada anterior rodaram em processos separados. O preview aquecia apenas a home e, no primeiro acesso a cada outro documento, calculava Brotli e gzip de forma síncrona. Além disso, a porta do benchmark acionava a origem pública de conteúdo em vez do release local. Esses fatores impedem atribuir as quatro diferenças ao código da rodada anterior.

O preview passou a comprimir apenas no formato negociado e fora do event loop. Requisições concorrentes para o mesmo arquivo e formato compartilham o resultado. O comando `npm run perf -- --out relatorio.json` inicia um preview em porta dinâmica, fixa a origem do conteúdo no cache local, aquece cada rota fora das amostras e registra sete navegações em contextos novos, com LCP, FCP, TTFB e o elemento candidato ao LCP.

No teste de isolamento do servidor, cada execução abriu um preview novo com os mesmos arquivos e requisitou uma resposta pequena 150 ms após pedir o documento de `/grafos` em Brotli. Nos três pares alternados, a mediana de TTFB dessa resposta pequena passou de 1.682 para 6 ms, enquanto a do próprio documento passou de 1.829 para 1.797 ms. Os documentos comprimidos coincidiram byte a byte. O ganho observado é na concorrência do preview local.

## Comparação pareada no Chromium

| Rota                | Revisão `e48889a3` | Base `67a5ba19` | Build final | Mediana da diferença por par |
| ------------------- | -----------------: | --------------: | ----------: | ---------------------------: |
| `/`                 |             148 ms |          156 ms |      152 ms |                        −8 ms |
| `/leitura/marxismo` |             300 ms |          292 ms |      268 ms |                       −32 ms |
| `/mapa`             |             120 ms |          120 ms |      124 ms |                         0 ms |
| `/grafos`           |             212 ms |          212 ms |      212 ms |                        +4 ms |

Foram sete navegações por rota e build no mesmo processo Chromium, sem limitação artificial de CPU ou rede, com ordem alternada, contextos de 1.280 × 800 e cache do servidor aquecido. O candidato ao LCP foi coletado até 900 ms após `load`. Os três builds usaram o release `a834be9d…` e o ensaio bloqueou requisições externas para isolar a renderização local. O TTFB mediano ficou entre 3,3 e 3,9 ms. A última coluna calcula a mediana das diferenças entre o build final e a base dentro de cada rodada.

A piora anterior apareceu apenas na mediana da home nessa repetição entre as duas revisões históricas. A leitura melhorou em seis pares entre a base desta rodada e o build final e empatou em um. As faixas de mapa e grafo se sobrepõem e os deltas pareados alternam de sinal. Os candidatos ao LCP foram a palavra em destaque na home, o resumo da leitura, a atribuição cartográfica e o contador do grafo.

O SVG pré-renderizado do grafo ocupa 1.114.770 bytes brutos e teve o mesmo hash nos três builds. A comparação mantém os nós e ligações renderizados no HTML.

Uma execução adicional do comando do repositório, com requisições externas habilitadas, mediu respectivamente 156, 264, 128 e 216 ms no build final. O bundle inicial do Angular passou de 498,42 para 498,39 kB brutos, com 1,61 kB de folga em relação ao orçamento. O JS referenciado pela home ficou em 81,1 KiB em Brotli (81,0 KiB na base).

## Código da aplicação

Os elementos principais do cartaz da home mantêm o movimento e ficam visíveis desde o primeiro quadro. O catálogo mantém os 787 pares e a interpolação. Em 31 pares alternados de lotes, com 30 inicializações por lote e os dados JSON já carregados, a mediana da montagem do catálogo em Node passou de 0,674 ms para 0,478 ms.

O verbete reutiliza os blocos de obras, temas, influências e sequência de eventos. A leitura e a ficha de contexto compartilham o mesmo compilador de hipertexto. As comparações com a base cobriram 16 estados de DOM e 16.384 casos de hipertexto. Os scripts de release, SEO, CSP e analytics passaram a reutilizar a verificação dos artefatos e a descoberta de HTML. Cinco CLIs produziram saídas iguais em uma fixture com manifestos legados e atuais. Os arquivos resultantes foram comparados byte a byte.

No recorte de linhas não vazias em TS, JS, MJS, SCSS e HTML de `src/` e `scripts/`, sem specs, o total caiu de 96.721 para 96.580 (−141 linhas). A consolidação de templates, hipertexto e scripts removeu 187 linhas líquidas nesse recorte. A instrumentação e os ajustes de desempenho explicam as 46 linhas de diferença.
