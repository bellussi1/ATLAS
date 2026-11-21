Status: atual
Última verificação: 21/11/2026

# Uso do OpenBot no ATLAS

Guia prático para usar o [OpenBot](https://openbot.run/) (workspace local-first para equipes de agentes de IA, gratuito para uso pessoal, educacional e não comercial em modelo *Bring Your Own Plan/Key* com Ollama, Claude Code, OpenCode e Gemini) sem violar a governança do repositório.

## Quando vale a pena

- **Sim:** tarefas contínuas em segundo plano, triagem de filas RAG/enriquecimento com Ollama local, geração de rascunhos de devlog fora do Git e monitoramento read-only de produção/desempenho.
- **Não:** edição concorrente dos mesmos arquivos de produto por vários agentes ao mesmo tempo, ou automação com `git push`, `content:publish`, `infra:mirror-media` ou remoção de dados.

## Perfis isolados recomendados

Cada perfil deve operar em uma worktree própria (ou em diretório local ignorado), respeitando `AGENTS.md`:

| Perfil | Escopo permitido | Worktree / pasta | Travas obrigatórias |
| --- | --- | --- | --- |
| `atlas-rag-triage` | Rodar `npm run enrich:once`, revisar filas em `experiments/rag/eval/queues/` com Ollama local (`qwen3`/`gemma2`) e gerar resumos de lacunas | Worktree dedicada `rag-triage` | Nunca rodar `content:publish`, `git push` ou aprovar `ok: true` humano |
| `atlas-devlog` | Ler `git log` recente e gerar rascunhos de posts/carrosséis em `docs/social/linkedin/` e `docs/social/linkedin/devlog/` | Diretório local ignorado pelo `.gitignore` | Nunca publicar direto no LinkedIn sem revisão de texto e PDF |
| `atlas-qa` | Rodar `npm run infra:doctor`, `npm run perf`, `npm run check:links` e auditorias de acessibilidade | Leitura apenas na árvore principal | Somente leitura; abre relatório sem editar produto |

## Regras para todos os perfis

1. Carregar `AGENTS.md`, `docs/ACTIVE_CONTEXT.md` e `docs/agents/PROMPT-SYSTEM.md` no prompt inicial de cada agente.
2. Manter **no máximo 1 agente editando** por conjunto de arquivos/worktree.
3. Proibir explicitamente `git push`, `git add -A`, `npm run content:publish`, `npm run infra:mirror-media` e `rm -rf`.
