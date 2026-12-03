Status: atual
Última verificação: 03/12/2026

# Contexto vivo do ATLAS

Estado corrente. [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md).

## Estado

- **Git:** trabalho local em `develop`, com base em `2646a8f5`. `origin/master` aponta para `d9009143` (`v0.25.5`). O snapshot local `generated/release-summary.json` ainda se refere à `v0.24.0`.
- **Conteúdo local:** 234 leituras listadas, 1.510 entidades e 9.100 relações no grafo canônico. A projeção pública usada no benchmark de interação tem 1.508 nós e 8.143 arestas visíveis.
- **Desempenho:** a home recebe quatro destaques compilados, e o catálogo conserva seus 234 cartões em chunk próprio. Os detalhes de itinerário carregam até três recomendações na hidratação. O grafo reaproveita variantes após o cálculo e o compilador monta a adjacência em uma passagem. Os rótulos do grafo têm candidatos de reserva para recortes densos.
- **Comparação com a base:** JS referenciado no HTML inicial da home, 140,4 → 94,3 → 81,7 KiB em Brotli. HTML total de 146 itinerários, 63,3 → 28,2 MB brutos, com a mesma ordem de recomendações. Mediana da compilação da adjacência, 255 → 3 ms, com o mesmo conteúdo gerado (`60fb9661…`).
- **Segunda rodada:** o bundle comum caiu de 631,01 para 509,65 kB brutos. O tour carrega ao visitar uma rota compatível, os ícones usam SVG direto e o catálogo mantém 787 chaves com textos PT/EN pareados. As etapas de caminho mostram a relação e a procedência disponível.
- **Documentação:** o [índice](README.md) aponta para as referências vigentes de arquitetura, operação e design v2. O [guia de dados](architecture/DADOS-E-CARREGAMENTO.md) descreve os recortes e o estado de hidratação.

## Verificações

- Primeira rodada: build com 2.171 rotas pré-renderizadas, 638 testes Angular, 306 testes de conteúdo, lint e typecheck aprovados. Links internos conferidos em 2.173 páginas estáticas. No Chromium, 70 jornadas passaram de primeira e o teste da barra de capítulos no mobile passou na repetição.

- Segunda rodada: build com 2.171 rotas, 639 testes Angular, lint, checagem de tipos e links. As 42 jornadas de grafo, itinerários e idiomas passaram em execuções complementares. Cinco jornadas do grafo foram repetidas no build com o ajuste móvel.

## Pendências

- **Release / CI:** validar as mudanças locais antes do PR `develop` → `master`. Publicação de conteúdo e release dependem de aprovação humana.
- **Revisão humana:** dossiês e filas editoriais, leitura com leitor de tela (#13) e Ondas 50–52.
- **Leitura móvel:** investigar a intermitência do teste da barra de capítulos quando roda junto com a suíte.
