# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The project rules, architecture, and editorial and design constraints live in `AGENTS.md`. They are imported here and are binding:

@AGENTS.md

Also read `docs/architecture/ARCHITECTURE.md` before creating or moving code, and `docs/design/PAGE_STANDARD.md` for ideology/tradition pages.

## Economia de contexto

- Comece por `docs/ACTIVE_CONTEXT.md` e atualize-o ao encerrar a frente; ele é o handoff entre sessões.
- Busca ampla (muitos arquivos ou diretórios) vai para um subagente `Explore`; traga só o resumo.
- Leia arquivos grandes por trecho (`offset`/`limit`) e use `head_limit` no Grep.
- Não repita leituras de arquivos já lidos na mesma sessão.
- Ao mudar de assunto, sugira uma nova sessão em vez de continuar a atual.

Comandos e checagens: tabela em `AGENTS.md` (seção "Desenvolvimento e verificações").
