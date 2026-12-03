Status: histórico
Período: novembro de 2026

# Auditoria de movimento da antiga mesa de pesquisa

A revisão cobriu a troca de ficha da home e a abertura da prévia de leitura. A equipe adotou opacidade na abertura do diálogo, pulsação de escala discreta apenas no clique e cancelamento da animação anterior nas seleções sucessivas. Teclado e movimento reduzido mantiveram resposta imediata.

## Evidências registradas

- A seleção por ponteiro usou 180 ms. A pressão do controle usou 140 ms e a abertura da prévia, 200 ms.
- Duas seleções rápidas resultaram em uma animação ativa de 180 ms com `cubic-bezier(0.23, 1, 0.32, 1)`.
- Enter mostrou a ficha com zero animações e foco de 3 px. A seleção móvel com movimento reduzido também teve zero animações.
- Em 390 e 320 px, a largura do documento coube na viewport.
- O relatório registrou 93 testes em cinco arquivos, 36 rotas pré-renderizadas, lint, typecheck e `git diff --check` aprovados.

A auditoria se limitou às interações daquela versão da home. O frame rate em aparelho móvel físico ficou sem medição.
