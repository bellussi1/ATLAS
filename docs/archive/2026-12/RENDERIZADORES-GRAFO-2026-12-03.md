Status: histórico
Data: 03/12/2026

# Carga inicial e renderizadores do grafo

## Carga e caminhos

O release de referência é `fa8ce1e0…`. A projeção contém 1.508 nós e 2.911 arestas. A separação mantém o resumo, as ligações com proveniência e o layout na primeira carga. As três afirmações priorizadas por verbete passam para um dos 16 arquivos de detalhes consultados na seleção. Releases anteriores continuam usando as afirmações embutidas.

| Medição                               |       Antes |      Depois |
| ------------------------------------- | ----------: | ----------: |
| Pacote inicial bruto                  | 5.782.851 B | 4.604.022 B |
| Mesmo pacote comprimido em gzip local | 1.018.802 B |   781.232 B |
| Busca de caminhos, mediana em Node    |     8,75 ms |     6,07 ms |
| Busca de caminhos, P95 em Node        |    15,95 ms |    12,02 ms |

O arquivo de detalhes mediano tem 75.167 bytes brutos. No Chromium, em desktop e com Pixel 7 emulado, abrir o grafo fez zero pedidos de detalhes. Selecionar Karl Marx fez um pedido e exibiu três afirmações. A comparação direta com o release anterior confirmou igualdade das afirmações selecionadas de 1.508 nós, do layout e das 2.911 arestas. As 120 consultas pareadas com ordem alternada devolveram os mesmos caminhos e variantes com a fila de prioridade. O tempo em Node 24.13.0 mede a consulta em memória.

## Ensaio no Chromium

Cada renderizador recebeu a mesma topologia e as mesmas posições pré-calculadas. São três repetições de 90 quadros com a mesma sequência de pan e zoom, em ordens alternadas. O desktop usou viewport de 1.280 × 800 e DPR 1. O Pixel 7 emulado usou 412 × 839 e DPR 2,625. Os dois perfis rodaram no Chromium 159 com NVIDIA RTX 4060 identificada pelo navegador. A emulação replica viewport e densidade, mantendo a GPU do computador.

| Perfil          | SVG de referência, P95 | Canvas 2D, P95 | Sigma 4.0.6, P95 | Quadros acima de 25 ms, SVG / Canvas / Sigma |
| --------------- | ---------------------: | -------------: | ---------------: | -------------------------------------------: |
| Desktop         |                16,8 ms |        16,7 ms |          16,8 ms |                                    1 / 0 / 0 |
| Celular emulado |                16,8 ms |        16,8 ms |          16,7 ms |                                    0 / 0 / 0 |

O SVG é um protótipo de referência com arestas agrupadas, em vez da tela Angular completa. O ensaio mede a renderização da topologia sem rótulos e sem o custo dos painéis. O limite de atualização do monitor deixa as três soluções próximas de 16,7 ms. Com SwiftShader, Sigma excedeu 20 s para concluir 90 quadros em ambos os perfis. No mesmo ensaio por software, SVG e Canvas concluíram em desktop e celular emulado, com P95 de até 16,8 ms. O grafo de produção continua em SVG. Estes dados ainda não justificam uma migração.

### Reprodução

Compile o release local com `npm run build:local` e rode o ensaio com as dependências isoladas fora do projeto.

```powershell
npm install --prefix "$env:TEMP/atlas-render-lab" sigma@4.0.6 graphology@0.26.0
$env:ATLAS_RENDER_BACKEND = 'hardware'
node scripts/metrics/network-renderers.mjs "$env:TEMP/atlas-render-lab" "$env:TEMP/atlas-render.json"
```

O modo `hardware` usa ANGLE/D3D11 no Windows. Sem a variável, o script usa SwiftShader. Cada execução grava as amostras e os timeouts em JSON, por perfil e renderizador.


## Protótipo na página do grafo

A rota `/grafos` usa SVG. A rota `/grafos?renderizador=sigma` carrega Sigma.js sob demanda. Os links no painel Legenda e filtros alternam os modos na mesma página. Os dois usam a câmera, o recorte, a seleção e a camada de rótulos do ATLAS. O SVG mantém as formas por tipo e as setas das relações. O protótipo usa círculos e linhas WebGL, apresenta as arestas com maior densidade visual e volta ao SVG se WebGL falhar.

O build gera 2.171 rotas estáticas. O pacote sob demanda do Sigma tem 449,98 kB brutos e 92,06 kB de transferência estimada pelo Angular. O total inicial do build ficou em 500,99 kB brutos, 988 bytes acima do aviso de 500 kB.

### Medição na aplicação

Quatro repetições alternadas por modo e perfil, com 1.508 verbetes e 4.092 ligações. No Pixel 7 emulado, a opção de ocultar verbetes sem ligação foi desativada. O Chromium usou a RTX 4060 via ANGLE/D3D11 nos dois perfis. O arrasto e a roda foram injetados pelo Playwright e os toques e a pinça pelo Chrome DevTools Protocol. A primeira resposta mede a mediana do tempo até mudar a transformação compartilhada da câmera. O P95 mede o intervalo entre callbacks de quadro durante o gesto. A câmera foi reenquadrada antes de cada sequência de zoom.


| Perfil | Gesto | Primeira resposta SVG / Sigma | P95 SVG / Sigma | Quadros acima de 32 ms SVG / Sigma |
| --- | --- | ---: | ---: | ---: |
| Desktop | Arrasto | 9,8 / 16,8 ms | 33,3 / 49,9 ms | 9/132 · 8/127 |
| Desktop | Roda | 30,2 / 30,4 ms | 16,8 / 16,8 ms | 5/171 · 5/166 |
| Desktop | Arrasto + roda | 12,9 / 12,5 ms | 16,8 / 16,8 ms | 6/205 · 5/210 |
| Pixel 7 emulado | Arrasto | 33,6 / 33,8 ms | 33,2 / 16,8 ms | 5/81 · 4/93 |
| Pixel 7 emulado | Pinça | 64,7 / 64,3 ms | 16,8 / 16,8 ms | 3/76 · 4/96 |
| Pixel 7 emulado | Arrasto + pinça | 33,0 / 33,2 ms | 16,8 / 16,8 ms | 4/96 · 3/128 |

No desktop, o SVG teve menor latência e melhor P95 de arrasto. No perfil móvel emulado, Sigma melhorou o P95 de arrasto com a primeira resposta praticamente igual. O P95 de zoom foi igual nos dois perfis, inclusive durante o arrasto. O ganho observado no perfil móvel ainda depende de confirmação em hardware de celular.


## Leitura da vizinhança

A vista Sigma usa a opacidade das ligações para reduzir o cruzamento visual no fundo e um contorno de seleção ancorado à camada de rótulos. A ficha abre com título, definição e ações, antes da imagem. No celular, a legenda e a ficha usam o mesmo espaço em momentos distintos e a seleção é preservada.

**Para onde seguir** apresenta até três vizinhos distintos, a partir de relações históricas ou de ação registradas como declaradas ou editoriais que ofereçam uma explicação. Relações com URL de fonte têm precedência. O painel mostra a justificativa e o nome da fonte quando disponível. A alteração reaproveita as relações do acervo e não altera o conjunto de dados.

## Migração para Sigma

`/grafos` usa Sigma como renderizador único de nós e ligações. A camada de texto continua separada, e os alvos de foco são controles HTML. Dez silhuetas distinguem as categorias e as relações direcionadas em destaque recebem setas. No celular, menos nomes concorrem pelo espaço; a seleção e a leitura dos rótulos continuam ancoradas à câmera.

Na validação da migração, duas rodadas por perfil com 1.508 verbetes e 4.092 ligações tiveram P95 de 16,8 ms no arrasto com zoom em desktop e Pixel 7 emulado. O arrasto isolado teve P95 de 50,0 ms no desktop e 16,8 ms no perfil móvel. Os dois perfis usaram Chromium com RTX 4060. O bundle da tela e do renderizador juntos passou de 126,30 kB para 124,78 kB de transferência estimada pelo Angular.
