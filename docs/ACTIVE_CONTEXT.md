Status: atual
Última verificação: 15/12/2026

# Contexto vivo do ATLAS

Estado corrente. [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md).

## Estado

- **Apresentação pública:** os READMEs em inglês e português explicitam a missão educacional e o papel das fontes na leitura crítica.
- **Produção:** [v0.28.0](https://github.com/bellussi1/ATLAS/releases/tag/v0.28.0) no Pages, PR #178, merge `b1f489fd`. R2 `c5a30d54…` com 1.510 entidades, 5.677 relações, 235 leituras e 146 itinerários.
- **Grafo:** Sigma.js em `/grafos`, com ficha de leitura e alvos móveis de 44 px. A abertura do verbete tem prioridade sobre a sincronização de `?no=`. [Ensaio SVG, Canvas e Sigma](archive/2026-12/RENDERIZADORES-GRAFO-2026-12-03.md).
- **Auditoria:** [14/12](archive/2026-12/AUDITORIA-ATLAS-2026-12-14.md). 2.024 fontes, 21 isolados. Arestas do AI-5, Ivete Vargas e Prebisch corrigidas. Hayek → Keynes documentado em Economica (1931).
- **Busca e leitura:** nomes e aliases separados, retorno a Lugares, contagem por camada e recomendações com direção histórica. 22 leituras sem entrada no índice de recomendações. [Medições anteriores](archive/2026-12/DESEMPENHO-ATLAS-2026-12-03.md).
- **Entrega:** o mapa deixou de antecipar o pacote de leituras. O diagnóstico de saúde conta as coleções do manifesto validado do release. [Investigação de LCP](archive/2026-12/INVESTIGACAO-LCP-2026-12-03.md).
- **Itinerários:** entrada e próxima parada em destaque. No celular, índice recolhível. Desvios, contexto e fontes sob demanda. Âncoras validadas no build e período da Constituinte (1987–1988) corrigido em PT/EN.
- **[Graphify](../experiments/rag/README.md#graphify-local):** piloto offline com 5.617 relações citadas, 39 comunidades Leiden e fila de revisão. MCP por stdio.

## Verificações

- **15/12:** build com 2.171 rotas, typecheck, ESLint e Prettier dos arquivos alterados, 25 testes unitários e 232 E2E com seis workers passaram. INP de laboratório em Marxismo 152 ms e Liberalismo 112 ms. A animação da ficha usa keyframes globais para evitar recálculo de estilos ao fechar. O menu responde à largura disponível. CI do PR aprovado. Conferidos o R2, o changelog e a versão no domínio.

## Pendências

- **Dependências:** alerta #17 em css-what via Beasties no build do Angular. Acompanhar atualização compatível.
- **Revisão humana:** dossiês e filas editoriais, leitura com leitor de tela (#13) e Ondas 50–52.
- **Gesto no grafo:** acompanhar os gestos em telas pequenas. [Medições](archive/2026-12/INTERACAO-DO-GRAFO-2026-12-03.md).
- **Leitura móvel:** investigar a intermitência do teste da barra de capítulos quando roda junto com a suíte.
- **Cobertura editorial local:** 738 capítulos parciais em 234 leituras listadas. Entre 146 itinerários, 17 não têm bibliografia própria e 80 de 810 paradas em 26 roteiros não têm referência direta.
