Status: histórico
Última verificação: 27/11/2026

# Motion, Performance e Acessibilidade — Medições de Laboratório

Este registro separa **medições automatizadas de laboratório** (Chromium via Playwright em `e2e/quality.spec.ts`) de **auditorias manuais e de campo** ainda pendentes. Não declara conformidade WCAG integral.

## Resultados de laboratório (`27/11/2026`)

Ambiente: Chromium headless (`playwright.config.ts`, servidor local `npm run preview`).

| Verificação | Rotas / Viewports | Resultado observado | Referência |
| --- | --- | --- | --- |
| CLS + axe WCAG A/AA + alvos `>= 24px` | `/leitura/marxismo/`, `/leitura/liberalismo/` (`390px`, `1440px`) | Passou (`CLS < 0.1`, `0` violações axe, `0` alvos `< 24px`) | `#31` / `e2e/quality.spec.ts` |
| Reflow em zoom 200% | `/leitura/marxismo/`, `/leitura/liberalismo/` (`640x400`) | Passou (`0` overflow horizontal, `h1` visível) | `#31` / `e2e/quality.spec.ts` |
| INP de laboratório (4 interações rápidas) | `/leitura/marxismo/`, `/leitura/liberalismo/` (`1280x800`) | **`208 ms`** em ambas as rotas (limiar CWV "Bom": `< 200 ms`; teto do teste de regressão: `< 250 ms`) | `#31` / `e2e/quality.spec.ts` |
| Mídia visível e lightbox | `/leitura/marxismo/` (`375x812`, `1440x900`) | Sem overflow horizontal com lightbox aberto; imagens *above-the-fold* carregadas | `#33` / `e2e/quality.spec.ts` |

## Pendências de campo e auditoria manual

- **`#13` (Leitor de tela real):** pendente auditoria manual com NVDA ou VoiceOver em `/`, `/marxismo`, `/liberalismo`, `/rede` e um verbete.
- **`#31` (Campo / toque real):** pendente teste em aparelho Android ou iOS real e medição de rolagem em aparelho de baixo desempenho.
- **`#33` (Mídia completa):** pendente relatório por arquivo com dimensões, hash, status de licença e revisão de crop/ritmo visual do grid.
