Status: atual
Última verificação: 29/11/2026

# Design system do ATLAS

Acervo educacional público de história, política, economia e sociedade. Identidade "editorial geométrico v2": mesa de pesquisa, jornal e atlas editorial, modernismo suíço, fundidos com a gráfica popular brasileira e referência afro-brasileira (selos perfurados, carimbos, retícula, grão de papel, geometria expressiva e cores de pigmento com procedência).

Versão navegável (privada): https://claude.ai/artifact/RwpQfSC2ure8x1JisNe54t. Derivado do código real (`develop`, `9522c795`): `src/styles/tokens/_primitives.scss`, `_semantic.scss`, `src/styles/_materials.scss`, `src/styles.scss`, `src/app/shared/ui/*`. Alvo e regras: `.agents/skills/atlas-editorial-geometrico/` (SKILL.md, `references/sistema-visual.md`, `references/tokens.md`, `telas-aprovadas/`), `docs/design/PAGE_STANDARD.md`, `docs/design/GUIA-DE-VOZ.md`. Onde o código e a skill divergem, ver a seção **Divergências código vs. skill**.

## Três registros

Toda tela declara um registro. Família visual comum, intensidade diferente.

| Registro    | Onde                                                     | Caráter                                                         | Proibido                                                     |
| ----------- | -------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------ |
| **Leitura** | leituras, verbete, fontes, institucionais                | `color-canvas` claro, texto estável, cor só em suportes e ações | fundo escuro, grão sob texto corrido, selo em todo parágrafo |
| **Mesa**    | acervo, grafo, mapa, itinerários                         | neutra; a cor codifica famílias e seleção                       | cor decorativa competindo com a codificação                  |
| **Cartaz**  | home, aberturas de capítulo, header, footer, 404, perfis | denso, chapado; `surface-poster`, grão, mosaico                 | texto longo, dado fingido, loop automático                   |

Um cartaz pode entrar como faixa numa leitura (abertura de capítulo), nunca o contrário.

## Cor

Duas camadas. Primitivos `pig-*` nomeiam pigmentos (cal, tinta, terra, pau-brasil, urucum, ocre, mata, jenipapo, rosa); componentes leem só semânticos (`color-*`, `surface-stamp-*`, `seal-ink-*`, `surface-poster`).

- `pig-pau-brasil-700` (#B81D16) é o vermelho de texto, link, ação e foco (6,14:1 em papel). `pig-pau-brasil-500` é só superfície (tinta sobre ele 3,69:1).
- `pig-mata-500` aceita texto claro só grande (3,80:1); texto verde usa `pig-mata-700`.
- Proporção indicativa: leitura ≈ 70% papel · 20% tinta · 8% suporte · 2% ação; cartaz ≈ 50% fundo · 35% blocos · 10% texto claro · 5% ação.
- Categoria nunca só por cor: rótulo textual e forma acompanham (grafo e mapa usam forma + `stroke-dasharray`).
- Brasilidade vem da procedência e da gráfica, não de verde-amarelo, bandeira, fauna ou folclore. Evitar vermelho e verde lado a lado como par dominante; separar com ocre, papel, rosa ou jenipapo.
- Pares medidos (WCAG sRGB): tinta/cal-50 17,61 · jenipapo-700/cal-50 10,27 · tinta/ocre-500 10,14 · tinta/urucum-500 7,44 · tinta/rosa-500 6,74 · tinta/mata-500 5,29 · cal-50/pau-brasil-500 4,77 · cal-50/terra-900 15,89 · ocre-300/terra-900 11,69. Validados em `src/app/shared/ui/ui-contrast.spec.ts`.

## Tipografia

- **Zilla Slab** (400, 400 itálico, 600, 700) — `--font-primary`: texto corrido, interface e títulos de leitura.
- **Archivo** variável (wght 100–900, wdth 62–125) — `--font-numeric` / `--font-display-contrast`: display de cartaz (900, wdth 110–125, tracking −0,02em), números grandes reais e datados, rótulos em versalete condensado (wdth 75, caixa alta, tracking +0,12em).
- Não há mono real: `--font-mono` aponta para Zilla; metadados usam Archivo condensada.
- Escala: `--text-micro` 11 · caption 12 · meta 13 · small 14 · compact 15 · body 16 · subhead 17 · lead clamp(18–22) · section clamp(24–36) · page clamp(32–76) · display clamp(40–112) px.
- Caixa normal na interface. Negrito no corpo não, para não se confundir com termo navegável.

## Espaço e grade

Escala `space-1…16` (4, 8, 12, 16, 24, 32, 48, 64 px). Container `--grid-max` 90rem com `--grid-gutter` clamp(1rem, 5vw, 5rem) alinha header, breadcrumbs, páginas e footer. Medidas de texto: `--measure-reading` 72ch, `--measure-index` 90ch, `--measure-profile` 60ch. Camadas `--z-base 0 · raised 10 · dropdown 20 · sticky 30 · overlay 50 · top 60`.

## Materiais e geometria

- **Selo perfurado** (`app-stamp`): moldura de objeto citável (card de registro, porta de catálogo, leitura, itinerário, parada). Papel chapado em tons 500, furos redondos com vão = diâmetro (`--perforation-size` 0,625rem). A perfuração usa `mask`; foco e sombra ficam no elemento pai (`outline`, `filter: drop-shadow`). Nunca em layout, formulário, aviso ou bloco de texto.
- **Carimbo** (`app-seal`): estado editorial em texto real ("Revisão editorial pendente", "Conferido por IA"), borda dupla, Archivo condensada, rotação −1,5°. Nunca sugere revisão humana inexistente.
- **Porta/atalho**: amostra de pigmento à esquerda com glifo, rótulo em papel, borda de tinta, sombra deslocada; sem perfuração (home).
- **Sombra sólida deslocada** em tinta: 3, 5, 8 px. Sem sombra difusa. Raio padrão 0.
- **Retícula** (`.atlas-halftone`, célula 6 px) e **grão** (`.atlas-grain`, opacidade 0,14): só cartaz, decorativos, nunca sob texto, desligados em print e forced-colors.
- **Fio**: linha que liga peças com relação real (`poster-loom`).
- **Mosaico** (`app-geometric-mosaic`) e **marca editorial**: SVG original determinístico por `seed`, `aria-hidden`, não codificam dado.
- Sem ilustração figurativa, mascote ou símbolo cultural com significado próprio (Adinkra, grafismos indígenas, emblemas religiosos).

## Iconografia

`app-icon` (Lucide via `@lucide/angular`, traço 2,25 px); marcadores em pseudo-elemento usam `--icon-mask-chevron-right|chevron-down|arrow-right`. Proibido caractere como ícone (`→ × › ▾ + −`). `kind-icon` geométrico com rótulo para tipos de registro. Ícone sozinho leva `label`.

Marca: assinatura tipográfica ATLAS com ponto vermelho, em `public/brand/` (`atlas-logo.svg`, `-inverse`, `-mono`, `-white`, `atlas-symbol.svg`, favicon). Não recriar em CSS, deformar nem animar.

## Estados e acessibilidade

- Foco: `outline 3px solid var(--color-focus)` com offset 3 px em `button, a, summary`; `--color-focus-on-dark` (#FFD400) sobre cartaz e no tema terra.
- Alvos de ~44 px (`--control-min-size`). Sem estouro em 375/768/1366, reflow em 320.
- Vazio e erro: `not-found-message`, superfícies `color-{info,success,warning,danger}-surface` com texto do mesmo nome; mensagem em voz neutra, com próximo caminho.
- Não declarar WCAG integral sem auditoria.

## Motion

`--ease-out` cubic-bezier(.2,.7,.2,1); 120 (fast) · 180 (seleção) · 240 (standard) · 480 ms (slow); stagger 60 ms. `appReveal` revela uma vez; View Transitions entre rotas. Reduced motion é imediato (51 blocos `prefers-reduced-motion` no SCSS). Não mover texto em leitura, sem loop automático, hover não muda o fluxo, nenhuma mudança de layout após input.

## Padrão de página (V4)

Leituras de ideologia/tradição seguem `PAGE_STANDARD.md` e reutilizam `IdeologyPageComponent` / `IdeologyBlockComponent` / `IdeologyAtlasComponent`: contrato canônico de 12 capítulos, índice lateral fixo, pergunta-guia, hipertexto (termo interativo é botão/link com pista persistente; `KnowledgeTextComponent` + `KnowledgeContextComponent` em CDK Dialog), timeline, grafo de vertentes, argumentação (defender, criticar, responder, limitar), fontes e licenças no fim. Mesa: índice, ficha selecionada, trecho, contexto e continuidade; selecionar atualiza tudo junto. Rejeitado: dashboard de números, sequência de cards iguais, rótulos numerados decorativos.

## Voz

PT-BR, terceira pessoa, neutra e direta (`GUIA-DE-VOZ.md`). A prosa fala do assunto, nunca do projeto: sem "ATLAS", "nós", "plataforma", "Wikipédia", "rascunho", "extraído por IA", ids internos. Atribuir teses ("Marx sustenta"); fato, interpretação e controvérsia distintos. Fontes e licença ficam na área de fontes; estado editorial vira carimbo. Relação = frase + natureza + incerteza + revisão + fonte. Rótulos de ação concretos: "Explorar leituras", "Abrir o grafo", "Seguir itinerários".

## Divergências código vs. skill

Levantadas em 29/11/2026 contra `develop` `9522c795`. Nenhuma foi corrigida aqui.

1. **Tema escuro global.** A skill diz "não existe modo escuro global: o fundo escuro é superfície de cartaz". O código tem `dark-theme-tokens` ativado por `data-theme='dark'` ou `prefers-color-scheme: dark` (`_semantic.scss`, `core/theme/theme.service.ts`), o que põe leituras em fundo terra.
2. **Registros não existem no código.** `[data-register]` e `_registers.scss` não foram criados; nenhum `data-register` em `src/`. O registro é implícito por página.
3. **Tokens-alvo ausentes.** `--surface-page`, `--text-primary`, `--text-accent`, `--font-text`, `--font-display`, `--font-label` e `--space-24` (tokens.md) não existem; o código usa `--font-primary`, `--font-numeric`, `--font-display-contrast`.
4. **Hex literais em componentes.** A skill exige só tokens semânticos; `stamp.component.scss` (`#4a4640`, `#0000`), `geometric-mosaic` e `card-carousel` ainda têm hex.
5. **Cores fora da paleta de pigmentos.** Estados (`info/success/warning/danger`), `color-moss`, `color-violet`, `color-steel`, `color-archive` (teal antigo) e `color-tradition-stone` têm valores próprios, não derivados de `pig-*`; a skill diz que o teal saiu.
6. **`--text-on-stamp` no cartaz.** tokens.md pede texto cal sobre selos no cartaz (exceto ocre); o código usa tinta em todos os registros, e o tema terra só troca o selo cal.
7. **Fontes órfãs.** `public/fonts` ainda traz IBM Plex Mono e Source Serif 4 sem uso em `src/` (peso morto e licenças a manter).
8. **Tailwind configurado e vazio.** `tailwind.config.cjs` tem `theme.extend: {}`: não expõe tokens, então qualquer utilitário Tailwind usa a paleta padrão, fora do sistema.
9. **`--font-mono` → Zilla**, coerente com a skill, mas o nome engana; o mesmo vale para `--color-teal-paper` (hoje mata).
10. **Globo do mapa** desenha cores fixas no canvas (registrado em tokens.md), fora dos tokens e do tema.
