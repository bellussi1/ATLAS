# Gestos no grafo e no mapa

Cinco repetições por gesto e versão no Chromium, com ordens alternadas, janela de 1.280 × 800 e preferência por movimento reduzido. A comparação usa o portal publicado como base e o servidor Angular com configuração de produção para a versão local. O cronômetro começa após o carregamento. A roda recebe oito eventos de −35 px e o arraste percorre 145 × 70 px em 24 passos. A transformação do grafo ou os pixels do mapa mudaram em todas as repetições.

| Gesto            | P95 antes | P95 depois | Quadros acima de 25 ms antes |  Depois |
| ---------------- | --------: | ---------: | ---------------------------: | ------: |
| Zoom do grafo    |   83,3 ms |    83,3 ms |                       20/189 |  20/113 |
| Arraste do grafo |   33,3 ms |    16,8 ms |                        7/138 |   6/133 |
| Zoom do mapa     |   83,4 ms |    50,0 ms |                       43/114 |  42/112 |
| Arraste do mapa  |  100,0 ms |    50,0 ms |                      120/244 | 123/271 |

O intervalo mediano por quadro ficou entre 16,7 e 16,8 ms. O P95 mostra melhora nos dois arrastes e no zoom do mapa. O zoom do grafo continua apresentando quadros longos, e sua frequência aumentou nesta amostra. A comparação mistura ambientes de hospedagem e ocorreu com inferência local ativa. Os resultados descrevem a amostra no navegador.

## Comparação local após o ajuste do zoom

Dois builds de produção servidos pelo mesmo servidor estático local, em portas separadas e com o mesmo cache de conteúdo. A base foi o build de `67a5ba19`, anterior à rodada de gestos. Foram cinco repetições alternadas, com oito eventos de roda de −35 px e pausa programada de 24 ms entre eventos. A captura começa com a câmera em posição definida após a hidratação. O tempo da sequência é a soma dos intervalos registrados por `requestAnimationFrame` durante o envio dos gestos, incluindo a espera programada e o processamento do navegador.

| Zoom do grafo                                   |    Antes |   Depois |
| ----------------------------------------------- | -------: | -------: |
| Mediana da duração da sequência                 |   867 ms |   600 ms |
| Mediana do pior quadro por sequência            | 116,7 ms | 100,0 ms |
| Mediana de quadros acima de 25 ms por sequência |        4 |        3 |
| P95 de todos os quadros durante as sequências   |  66,8 ms |  99,9 ms |

A sequência terminou mais cedo, embora ainda haja quadros lentos. O zoom aplica a transformação diretamente durante a roda e atualiza a câmera no fim do gesto. As linhas de fundo somem durante o movimento e voltam ao parar. O arraste continuou funcional nas cinco repetições de cada versão, com duração mediana de 533 ms em ambos os builds.
