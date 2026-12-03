Status: histórico
Data: 03/12/2026

# Medições de desempenho do ATLAS

A comparação desta rodada usa a revisão `e48889a3` como base. Os builds usam o release R2 fixado `a834be9d…` e os testes rodam localmente em Windows com AMD Ryzen 5 5500. A compilação do conteúdo reproduziu o release local `60fb9661…`.

## Bundle

O total inicial reportado pelo Angular no build de produção caiu de 509,65 para 498,42 kB brutos (−11,23 kB, ou −2,20%). A margem em relação ao orçamento de 500 kB é de 1,58 kB. Desde a medição de 631,01 kB da rodada anterior, a redução acumulada é de 21,01%.

Os arquivos JS referenciados pela home passaram de 337,7 para 326,8 KiB brutos, de 93,6 para 92,7 KiB em gzip e de 81,7 para 81,0 KiB em Brotli. Ao incluir o CSS referenciado, o total em Brotli passou de 88,3 para 87,7 KiB. Esse recorte usa os arquivos declarados no HTML da home, enquanto o orçamento considera a lista de chunks iniciais do Angular.

## Carregamento no Chromium

| Rota                | LCP antes → depois | CLS antes → depois | Transferência antes → depois |
| ------------------- | ------------------ | ------------------ | ---------------------------- |
| `/`                 | 140 → 172 ms       | 0,005 → 0,005      | 355,2 → 354,6 KiB            |
| `/leitura/marxismo` | 280 → 312 ms       | 0,002 → 0,002      | 583,3 → 582,8 KiB            |
| `/mapa`             | 120 → 124 ms       | 0,002 → 0,002      | 603,6 → 603,0 KiB            |
| `/grafos`           | 200 → 224 ms       | 0 → 0              | 520,8 → 520,3 KiB            |

Medianas de três navegações em contextos novos por rota e por build, com viewport de 1280 × 800. Os valores de transferência vêm de Resource Timing e podem omitir recursos de outra origem. O LCP subiu nas quatro rotas desta amostra. A série é curta para determinar se a diferença se repete ou atribuí-la a alguma mudança. Para repetir a comparação em cada revisão, execute `npm run build` e depois `npm run perf -- --out relatorio.json`. [Script de medição](../../../scripts/metrics/perf.mjs)

A investigação posterior adotou o release local e aqueceu o preview fora das amostras. Os números acima registram o protocolo original. [Investigação do LCP](INVESTIGACAO-LCP-2026-12-03.md)

## Consultas ao acervo

| Operação                                  | Mediana antes | Mediana depois | Razão |
| ----------------------------------------- | ------------: | -------------: | ----: |
| Consultar 1.511 slugs                     |      85,54 ms |       0,146 ms |  586× |
| Consultar 1.511 coleções de origem por ID |      17,59 ms |       0,087 ms |  201× |

O microbenchmark em Node 24.15.0 usou as 1.510 entidades da projeção publicada, mais uma chave inexistente por lote. Foram nove amostras por estratégia, com ordem alternada e as mesmas respostas antes e depois. O cronômetro mede o lote inteiro, com o índice já montado. Construí-lo teve mediana de 0,428 ms em 21 amostras. O índice é compartilhado por identidade do grafo, inclusive entre instâncias do repositório no prerender. [Índice de entidades](../../../src/app/core/content/queries/knowledge-graph.ts)

## Layout de relações

O benchmark em Node 24.13.0 usou 1.508 nós, 8.143 arestas e 16 grupos. Calcular uma vez o espaçamento de cada grupo reduziu as visitas aos nós nessa etapa de 200.730 para 1.508, um fator de 133. A mediana da etapa isolada passou de 0,669 para 0,020 ms, cerca de 33×. Foram nove pares alternados de amostras, cada um com 120 repetições por implementação.

O layout completo teve mediana de 6,63 s antes e 6,69 s depois, em três pares de execuções. As faixas se sobrepõem. As coordenadas, dimensões e regiões foram idênticas. O portal normalmente recebe o layout pré-compilado no release. [Layout de rede](../../../src/app/core/content/queries/network-layout.ts)

## Volume de código e dados

Foram contadas linhas não vazias em arquivos TS, JS, MJS, SCSS e HTML de `src/` e `scripts/`, excluídos os specs. O total passou de 98.068 para 96.721 (−1,37%). Ao contar também as 1.660 linhas do novo JSON, o saldo é de 313 linhas a mais nesse recorte. O catálogo completo passou de 82.525 para 79.596 bytes na árvore de trabalho. Os 787 pares de mensagens e a interpolação em ambos os idiomas foram comparados com a base. [Catálogo de mensagens](../../../src/app/core/i18n/ui-messages.json)
