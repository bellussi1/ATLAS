---
name: atlas-editorial-geometrico
description: Projetar e revisar a identidade, o design system e as interações do ATLAS: três registros (leitura, mesa, cartaz), selos perfurados, carimbos, linguagem de jornal/editorial, geometria informacional, brasilidade e referência afro-brasileira, retícula e cores vivas (pigmentos). Usar em telas, componentes, tokens, leitura e exploração do ATLAS; não aplicar esta identidade a outros projetos.
---

# ATLAS editorial geométrico · v2 (19/11/2026)

Direção artística do ATLAS, aprovada pelo responsável do projeto. O produto é um acervo educacional público de história, política, economia e sociedade. Toda interface abre uma descoberta compreensível e um próximo caminho.

A v2 funde a base aprovada (mesa de pesquisa, modernismo suíço, jornal e atlas editorial, museografia digital) com a gramática da gráfica popular brasileira e referência afro-brasileira: selos perfurados, carimbos, retícula de impressão, grão de papel, geometria expressiva e cores vivas com procedência territorial. A versão anterior, com o histórico datado das rodadas de outubro e novembro, está em `docs/archive/2026-11/skill-editorial-geometrico-v1.md`.

## 1. Fontes de verdade

1. Tokens e componentes reais em `src/styles.scss` e `src/app/shared/ui` mandam no que existe hoje.
2. Esta skill define o alvo. Os tokens de pigmento (`--pig-*`) e os registros só passam a existir quando a migração os implementar; até lá, não referenciá-los no código.
3. `references/` traz os detalhes: [paleta e tokens](references/tokens.md), [o que as referências de 11/2026 acrescentaram](references/referencias-2026-11.md), [contrato de exploração](references/ideology-interaction.md) e [telas aprovadas por registro](references/telas-aprovadas/README.md).
4. Imagens de referência são inspiração, nunca ativos. Não copiar peças, lettering, ilustrações ou símbolos de terceiros. As peças da Feira Afro ficam em `references/feira-afro/` (fora do git); antes de desenhar selo, cor ou retícula, abrir as imagens e comparar o resultado renderizado com elas.

## 2. Três registros

Cada tela declara um registro. Família visual comum, intensidade diferente.

| Registro    | Onde                                                               | Caráter                                                           | Proibido                                                     |
| ----------- | ------------------------------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------ |
| **Leitura** | leituras, verbete, fontes, páginas institucionais                  | papel claro, texto estável, cor só em suportes e ações            | fundo escuro, grão sob texto corrido, selo em todo parágrafo |
| **Mesa**    | acervo, grafo, mapa, itinerários                                   | neutra; a cor codifica famílias e seleção                         | cor decorativa que concorra com a codificação                |
| **Cartaz**  | home, aberturas de capítulo, header, footer, 404, perfis de pessoa | denso, chapado, pode usar faixas escuras de terra, grão e mosaico | texto longo, dado fingido, loop automático                   |

Um registro cartaz pode aparecer como faixa dentro de uma tela de leitura (abertura de capítulo), mas não o contrário. Não existe modo escuro global: o fundo escuro é superfície de cartaz.

## 3–9. Sistema visual

Paleta, tipografia, materiais, geometria, composição, interação e marca estão em [`references/sistema-visual.md`](references/sistema-visual.md). **Leia antes de escrever ou alterar CSS, tokens ou composição**; para só revisar uma tela contra o aceite, as seções 10 e 11 bastam.

## 10. Nunca

- Copiar peças, lettering, ilustrações ou paletas exatas de referências de terceiros.
- Afirmar dado, relação, data, licença ou revisão humana inexistentes; números grandes sem fonte.
- Comunicar categoria só por cor; usar `pau-brasil-500` ou `mata-500` para texto corrido.
- Fundo escuro em registro de leitura; grão sob texto.
- Ilustração figurativa ou símbolo cultural como ornamento.
- Declarar conformidade WCAG integral sem auditoria.

## 11. Checklist de aceite de UI

1. Registro declarado e respeitado.
2. Só tokens semânticos no componente (sem hex, sombra, raio ou z-index literais).
3. Pares de contraste cobertos por `ui-contrast.spec.ts`.
4. Foco visível de 3 px não cortado por máscara; alvos de ~44 px; operação por teclado e toque.
5. Reduced motion imediato; nenhuma mudança de layout após input.
6. Sem estouro em 375, 768 e 1366 px; reflow em 320 px.
7. Licença e tratamento de imagem registrados na área de fontes.
8. Composição comparada com esta skill e com `references/telas-aprovadas/`. Gate de inspeção visual: abrir o PNG/JPG renderizado da tela alterada antes de concluir; em mudanças visuais relevantes, fazer a conferência em sessão limpa ou subagente separado (recebendo apenas a referência e a captura) para evitar viés de auto-revisão.
9. `lint`, `typecheck`, `test`, `build` e E2E pertinentes executados e relatados.
