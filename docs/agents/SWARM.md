Status: atual
Última verificação: 01/12/2026

# Orquestração de agentes no ATLAS (`/swarm`, `/boost`, `/teamwork`)

Guia sob demanda para dividir trabalho entre agentes sem inflar `AGENTS.md` nem `GEMINI.md` (que devem permanecer estáveis para cache).

## 1. Quando usar cada primitiva

| Formato da tarefa                   | Usar           | Motivo                                            |
| ----------------------------------- | -------------- | ------------------------------------------------- |
| Edição pequena ou acoplada          | Agente único   | Swarm adiciona custo e latência sem ganho         |
| Tarefa lateral isolada (pesquisa)   | Subagente      | Contexto limpo, devolve resumo                    |
| Bug difícil, intermitente ou race   | `/boost`       | Reproduz com teste falhando, corrige e reverifica |
| Muitos arquivos separáveis em lanes | `/swarm`       | Workers com dono claro + `@verifier` no quadro    |
| Mesmos passos repetidos em lote     | `run_workflow` | `parallel()` / `pipeline()` em Python             |
| Frente multi-etapa (horas/dias)     | `/teamwork`    | Marcos curtos com gate de auditoria               |

## 2. Lanes naturais do ATLAS

Se duas lanes precisarem tocar no mesmo arquivo, mescle as lanes antes de liberar escrita.

| Lane      | Caminhos principais | Verificação principal                           |
| --------- | ------------------- | ----------------------------------------------- |
| `app`     | `src/app/**`        | `npm test`, `npm run typecheck`, `npm run lint` |
| `content` | `content/**`        | `npm run test:content`, `npm run check:links`   |
| `scripts` | `scripts/**`        | `npm run test:ingestion`, `npm run lint`        |
| `e2e`     | `e2e/**`            | `npm run test:e2e`                              |
| `docs`    | `docs/**`           | `npm run format -- --check <arquivos>`          |

Para validação completa de integração: `npm run build`.

## 3. Fluxo em 2 etapas para `/swarm`

1. **Swarm 1 — Mapeamento (read-only):** ninguém edita nem instala nada. Cada worker lê sua área, lista arquivos que tocaria, 3 riscos e dependências. Se houver sobreposição de arquivo entre lanes, mescle antes da etapa 2.
2. **Swarm 2 — Execução:** mantenha de 2 a 5 workers ativos e aposente os que terminarem. Todo brief deve conter:
   - `OWNS`: caminhos permitidos
   - `MUST NOT TOUCH`: caminhos proibidos
   - `DONE MEANS`: comando exato + critério de aprovação
   - `REPORT`: `@verifier [done]` + caminhos relativos + linha 1-based + saída real do comando

## 4. Regras do `@verifier`

- Rodar em modelo diferente dos workers.
- Abrir todo arquivo citado na linha indicada ("sem caminho e linha, sem aprovação").
- Rerodar o comando da lane e colar o resultado real.
- Rejeitar `"funciona agora"` sem output, testes pulados ou enfraquecidos, `any` novo ou lint silenciado.
- Após 2 rodadas de rejeição na mesma lane, parar e acionar o coordenador.

## 5. Travas rígidas (`NEVER`)

- Nunca executar `git push`, `deploy`, `merge`, `tag`, `npm run content:publish` ou `npm run release --apply` sem autorização explícita.
- Nunca instalar pacotes ou editar lockfiles sem autorização.
- Nunca tocar em `~/.atlas/r2.env`, segredos ou credenciais.
- Nunca editar fora da própria lane.
- Nunca deletar testes nem declarar pronto sem saída real de comando.

## 6. Prompts prontos

```text
/boost fix [BUG]. Reproduza com um teste falhando primeiro, corrija e reverifique com [COMANDO].
```

```text
/swarm review PR [#]: @arch @a11y @tests em modo read-only, uma lente por worker. @verifier descarta qualquer achado sem caminho e linha.
```

```text
/teamwork [OBJETIVO]. Marcos curtos com gate de auditoria entre etapas; pedir minha confirmação antes do próximo marco.
```
