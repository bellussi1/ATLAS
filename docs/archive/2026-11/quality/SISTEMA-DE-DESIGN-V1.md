Status: histórico
Período: novembro de 2026

# Validação do primeiro sistema de design

A versão inicial reuniu foco, tipografia, espaçamento, contraste e movimento em tokens compartilhados. O antigo showroom `/sistema` exercitava os estados das primitivas. O [sistema de design v2](../../../design/DESIGN-SYSTEM.md) descreve a interface vigente.

## Evidências registradas

- O showroom, a home e o artigo com ficha contextual foram verificados em 320 CSS px sem overflow. A emulação de reflow também foi feita em 640 CSS px com DPR 2.
- Tab e Enter acionaram o disclosure e transferiram o foco para o destino do índice. A navegação por teclado mostrou contorno de foco de 3 px.
- Na home em 390 px, a consulta por Enter abriu `/acervo?q=evidencia` com cinco registros. Na antiga rede de evidências, Enter selecionou um nó e abriu o contexto.
- O Chrome reconheceu movimento reduzido e registrou `scroll-behavior: auto`. Na troca de página por ponteiro, a animação durou 200 ms.
- No tema inicial, o contraste medido foi 16,35:1 para texto principal sobre canvas, 7,24:1 para texto de apoio e 6,29:1 para ação e foco. O hover do botão secundário discreto passou de 1,74:1 para 13,47:1 durante a validação.
- O relatório de encerramento registrou 117 testes em nove arquivos, 37 rotas pré-renderizadas, lint e typecheck aprovados.

O registro cobre a interface daquela fase. O zoom nativo a 200% e o uso com leitores de tela ficaram sem verificação.
