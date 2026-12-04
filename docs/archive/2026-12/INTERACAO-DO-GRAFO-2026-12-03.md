Status: histórico
Data: 03/12/2026

# Arrasto e zoom na tela do grafo

O ensaio usou o preview estático e o mesmo release local com 1.508 nós publicados no recorte. No Chromium, foram simulados três gestos em sequência: arrasto na visão inicial, zoom pela roda ou pinça e novo arrasto após ampliar. O Pixel 7 foi emulado, usando o hardware do computador.

Uma captura no desktop registrou um recálculo de estilo de 147 ms envolvendo 3.404 elementos. Os 34 eventos de movimento ocuparam 12,8 ms somados nos handlers. O custo dominante estava no recálculo de estilos da cena SVG. Laços de captura no trackpad e no mouse físicos podem ter latências diferentes das amostras sintéticas.

| Gesto             | P95 desktop, base | P95 desktop, camada HTML | P95 móvel, base | P95 móvel, camada HTML |
| ----------------- | ----------------: | -----------------------: | --------------: | ---------------------: |
| Arrasto           |          200,0 ms |                 183,3 ms |        100,0 ms |               149,9 ms |
| Zoom              |          116,6 ms |                 100,0 ms |         66,7 ms |                33,4 ms |
| Arrasto após zoom |           50,0 ms |                  50,0 ms |         33,3 ms |                50,0 ms |

São sondagens curtas, realizadas no mesmo computador com outras tarefas locais em execução. Elas mostram resultados mistos. A camada HTML mantém a superfície de interação parada, transforma o desenho SVG em uma camada própria e deixa os rótulos em coordenadas de tela. No gesto de roda durante um arrasto, a câmera passa a usar a transformação mais recente como origem para que o movimento seguinte preserve a escala. O protótipo em Canvas para o arrasto foi descartado após aumentar os quadros lentos no perfil móvel.

## Rótulos durante o gesto

O teste antes da correção viu o desenho variar 65 px na horizontal e 35 px na vertical, com o rótulo selecionado parado. No build corrigido, o rótulo acompanha as duas coordenadas enquanto o botão está pressionado. A regressão também aplica a roda sem soltar e verifica o arrasto seguinte.

A janela do desenho passa a ser recalculada quando o movimento expõe uma área que o recorte anterior ainda não cobre. Em nova amostra curta, o P95 de zoom no desktop foi de 100,0 para 83,3 ms e o arrasto após zoom ficou em 50,0 ms. O arrasto inicial de desktop oscilou perto de 183 ms. Ainda há quadros lentos, especialmente no começo do gesto.

## Ajustes após a v0.26.0

O grafo evita mudanças de estilo por nó no início do movimento e usa a câmera em andamento quando a pinça ganha ou perde um dedo. O ensaio Chromium alternou o build da v0.26.0 e o candidato local em quatro rodadas por perfil, com o mesmo recorte completo de 1.508 verbetes e 4.092 ligações no grafo.

| Perfil e gesto                           | P95 antes | P95 depois | Quadros acima de 32 ms |
| ---------------------------------------- | --------: | ---------: | ---------------------- |
| Desktop, arrasto inicial                 |   50,0 ms |    50,0 ms | 9/85 → 9/136           |
| Desktop, zoom durante o arrasto          |   16,8 ms |    16,8 ms | 4/122 → 8/197          |
| Pixel 7 emulado, arrasto inicial         |   33,4 ms |    16,8 ms | 6/108 → 4/86           |
| Pixel 7 emulado, pinça durante o arrasto |   16,8 ms |    16,8 ms | 4/108 → 4/99           |

A mediana até a primeira atualização da câmera no arrasto passou de 20,3 para 14,0 ms no desktop e de 30,9 para 32,3 ms no Pixel 7 emulado. A amostra é curta e apresentou variação entre rodadas.
