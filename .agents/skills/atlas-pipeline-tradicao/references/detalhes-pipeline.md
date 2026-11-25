# Detalhes operacionais do pipeline de tradições

Referência complementar a [`../SKILL.md`](../SKILL.md), carregada sob demanda quando for preciso consultar pontos de montagem, método de estágio, tarifas ou lacunas.

## Pontos de montagem do estágio 12 (`registrationPoints`)

Os seis pontos em `scripts/tradicao/stages.mjs`:
- `published-ideologies.ts`
- `ideology-readings.ts`
- `public-readings.ts`
- `declaredDestinations` do E2E
- E2E do explorador
- Mapa do verbete

## Método do 12axes (só o método)

- Progresso numa fonte única (`STATE.json`), por estágio e por entidade.
- README autossuficiente para retomar em sessão nova (gerado).
- Orientação por tipo de entidade: dica por tipo na mensagem do pedido (`typeHints` em `prompts.mjs`), sem quebrar o cache do prompt fixo.
- Saída temporária e validação **antes** do merge: a extração grava em `generated/`; só a consolidação (estágio 6) toca `content/`.
- Relatórios de cobertura (`tradicao:coverage`) e catálogos processados **um tipo por vez**.

## Custo

Haiku 5.5: US$ 0,10 por MTok de entrada e US$ 0,50 de saída até 100 mil tokens por pedido; lote 50%; leitura de cache 0,1×, escrita de 1 hora 2×. O pensamento conta em `max_tokens` e é cobrado como saída. `--dry-run` imprime o esperado e o pior caso; o teto compara o pior caso, que é o máximo que a API pode cobrar por aqueles pedidos. Saída esperada é hipótese até a primeira medição. O custo real é a revisão humana, não a API.

## Lacunas conhecidas

Ver a seção "Quebrado ou manual" de `docs/architecture/FLUXO-DE-POPULACAO.md`.
