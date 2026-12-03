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
