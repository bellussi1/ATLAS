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
