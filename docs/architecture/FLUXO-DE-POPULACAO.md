Status: atual
Última verificação: 03/12/2026

# Fluxo de população e extração

A [skill do pipeline](../../.agents/skills/atlas-pipeline-tradicao/SKILL.md) reúne a sequência, os comandos e as portas dos estágios. A [implementação das portas](../../scripts/tradicao/stages.mjs) define as condições executáveis. Use `npm run tradicao -- <slug> --status` para conferir o estágio do seu checkout.

A consolidação alimenta os verbetes do acervo no próximo `content:build`. O dossiê montado do grafo exige edição e registro nos [pontos de montagem](../../.agents/skills/atlas-pipeline-tradicao/references/detalhes-pipeline.md#pontos-de-montagem-do-estágio-12-registrationpoints) antes de integrar o catálogo. A publicação no R2 depende de aprovação humana.

## O que o extrator entrega

Por entidade, em `extracts/<id>.json` (`contract: rich-v1`, revisão `assistant`, URL, revisão do artigo e licença CC BY-SA):

- `oneLine` (≤ 140, hover) e `summary` (≤ 600, folha lateral);
- `sections` com citação literal: origem, ideias centrais, contexto, controvérsias, bibliografia;
- `glossary` com termos e apelidos pt/en, que viram `aliases` para ligar palavras-chave;
- `dates`, `claims`, `relations`, além de `rejected` (o que as travas tiraram, com motivo) e `counts`.

## Travas das relações

Uma relação só vira aresta se passar por todas, nesta ordem (`guards.mjs`, `wiki-drafts-to-collections.mjs`):

1. Tipo da lista fechada e direção declarada (`entidade-para-alvo` ou `alvo-para-entidade`).
2. Citação literal do que o modelo leu, com ao menos 20 caracteres e 3 palavras. Só tipografia é normalizada.
3. Alvo nomeado na própria citação; verbo compatível com o tipo; voz passiva coerente com a direção.
4. Segunda passada: o modelo lê o parágrafo e responde `confirma`, `inverte` ou `nao-sustenta`. Só `confirma` fica; silêncio é rejeição. Seções, datas e afirmações passam por conferência igual, contra a citação e o parágrafo.
5. Alvo com QID, resolvido pelos links do artigo, presente no grafo. Sem isso fica no relatório do conversor, não vira palpite.

A aresta guarda a citação como evidência, a fonte Wikipedia e `editorialStatus: pending`. Rótulo do Wikidata (P737, P1142) vira `associated_with`, com aviso de que não documenta influência.

## Consolidação parcial de um verbete

O modo completo reconstrói todas as coleções que têm rascunhos. Para enriquecer um verbete isolado sem tocar nos outros, use:

```bash
node scripts/content/wiki-drafts-to-collections.mjs --partial --only <id-ou-arquivo> --dry-run
node scripts/content/wiki-drafts-to-collections.mjs --partial --only <id-ou-arquivo>
```

O modo parcial:

- lê todas as coleções existentes e **não remove** nenhum registro;
- funde o rascunho pelo QID; se a entidade não tiver QID, anexa o QID pelo título;
- acrescenta fontes, evidências, citações, afirmações, revisões, arestas e licenças;
- deduplica por ID, então rodar duas vezes não duplica;
- só grava as coleções alteradas e mantém os arquivos antigos;
- relata quantos registros foram adicionados, quantos já existiam e quais relações ficaram pendentes.

O modo completo continua sendo o certo para uma tradição inteira. O modo parcial é o certo para um verbete isolado ou para um lote pequeno. Nenhum dos dois publica: `content:publish` continua humano.

## Controle de custo

- `--dry-run` não chama a API: mostra tokens e dólares, esperado e pior caso. Tokens são estimados por 2,7 caracteres por token, do lado que superestima; a saída esperada é hipótese até a primeira medição.
- `--max-usd` aborta (saída 3) antes do primeiro pedido se o **pior caso** não couber: todo `max_tokens`, toda escrita de cache. Lote enviado não para no meio, então o teto vem antes. `--max-total-usd` (padrão 10) soma todo `STATE.json` do checkout.
- Lote por padrão (50%); prompt fixo com cache de 1 hora, marcado só com 3 pedidos ou mais; o prompt da segunda passada está abaixo do mínimo cacheável e não leva marca.
- Retomada: lote aberto é reaproveitado; resposta paga fica crua em `responses/` antes de qualquer análise; falha só volta com `--retry-failed`; envio interrompido antes de registrar o lote para e pede conferência, para não pagar duas vezes.
- `generated/pipeline/<slug>/STATE.json` é a fonte única: estágios, passadas por entidade, lotes e razão de gasto. Cada braço da avaliação tem o seu em `generated/eval/<id>/<braço>/`.

## Avaliação e regra de decisão

`run` executa a amostra em Haiku 5.5 `low` e `medium`. `reguard` reaplica as travas às respostas já pagas, sem API, reaproveitando vereditos; relação que só agora passa fica à espera da segunda passada e não vai para a conferência nem para o grafo. `report` mede citações e relações rejeitadas e gera `revisao.md` e `revisao.json`, com toda relação aceita e dois itens de texto por artigo, sem marca. A pessoa marca `ok`, e pode conferir uma configuração só, com `pending --arm` e `marks --file`, que traz as marcas item a item sem substituir o arquivo principal. `false` é erro do modelo: o trecho não sustenta o item. `true` com nota começando por `FONTE:` é erro da fonte: o item repete fielmente um artigo errado. Esse erro não conta para os 5% e vai para `correcoes-fonte.json`, para a revisão editorial; citação literal não detecta erro do próprio artigo. `score` calcula o erro restante do modelo:

- abaixo de 5% em relações e em texto, no braço mais barato que passar: Haiku fica (`haiku-fica`);
- texto abaixo de 5% e relações acima nos dois: só relações sobe, para Sonnet 5.5, com `--relation-model` (`so-relacoes-sobe`). Isso troca o modelo da segunda passada; a proposta das relações continua no Haiku, então uma cobertura ruim de relações pede outra medição;
- texto acima nos dois: revisar prompt e travas (`revisar-prompt`), sem fixar modelo;
- menos de 40 itens conferidos por braço: `insuficiente`.

A [escolha versionada](../../scripts/tradicao/model-choice.json) usa Haiku 5.5 `medium` para extração e Sonnet 5.5 `low` para verificar relações. A [avaliação inicial](../archive/2026-11/editorial/EXTRACAO-TRADICOES-AVALIACAO-INICIAL.md) registra a rodada anterior.

## Leitura montada do grafo (estágio 8)

`npm run tradicao:reading -- <slug> --dry-run` inspeciona uma leitura. Para a coleção de ideologias principais, use `npm run tradicao:reading -- --all --dry-run`. A coleção usa uma [lista de candidatos curada](../../scripts/ingestion/wiki-extract/candidates/ideologias-principais.json).

`scripts/tradicao/reading.mjs` monta o dossiê de 12 capítulos sem redigir nada: cada capítulo reúne afirmações, seções e relações que já estão no grafo, com a fonte e a passagem citada.

| Capítulo                                      | Vem de                                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------------- |
| O que é?                                      | resumo e, se houver, a posição política descrita pela fonte                                   |
| Origens, Princípios                           | seções "Origem" e "Ideias centrais", uma afirmação por item, com a classificação da afirmação |
| Conceitos                                     | nomes alternativos (parcial: sem termos de glossário)                                         |
| Épocas                                        | afirmações com data (cronologia) e "Contexto"                                                 |
| Pensadores, Correntes, Experiências, Conexões | relações da ideologia, separadas pelo tipo do outro registro                                  |
| Debates                                       | "Controvérsias" e alegações contestadas (parcial: sem defesa nem resposta)                    |
| Leituras                                      | seção "Bibliografia" (parcial: sem edição nem nível)                                          |
| Fontes                                        | a fonte citada                                                                                |

- Sem conteúdo, o capítulo fica `pending`, com o motivo em `gap` e sem blocos. Nada é preenchido por inferência.
- Texto ao leitor: "o artigo" vira "o verbete"; frases de processo saem (`readerProse`). Revisão de IA fica `rascunho`, `published: false`.
- Leituras geradas levam a assinatura "Leitura montada do grafo" em `identity.signature` e podem ser regeradas; páginas escritas à mão nunca são sobrescritas.
- Relatório por leitura (completos, parciais, pendentes): `generated/readings/<atlas>.md` e `.json`.
- Fica de fora de propósito: pergunta, ponte e prosa de ligação (passada paga e separada, estágio 9). Rota e registro em `published-ideologies` continuam decisão humana.

## Quebrado ou manual

- **Capturas antigas sem `links` e `targets`.** Atualize com `node scripts/wiki-extract.mjs fetch <slug> --candidates --refresh` para resolver QIDs dos links. Consulte a [ingestão reproduzível](INGESTAO-REPRODUZIVEL.md) para restaurar e verificar corpos em um novo checkout.
- **Colisão de coleção.** A configuração `social-democracy` da ingestão Wikimedia usa o mesmo ID `atlas-social-democracia` da coleção de rascunhos. Confira o destino antes de executar.
- **Glossário gerado.** `glossary.json` permanece saída do pipeline. A interface resolve termos e hovers pelo vocabulário do grafo e usa `discoveryMetadata.description` no verbete.
- **Recusas do extrator.** O estado registra a falha da chamada, sem substituição automática de modelo.
