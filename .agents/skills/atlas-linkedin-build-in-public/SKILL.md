---
name: atlas-linkedin-build-in-public
description: Planejar, redigir, gerar carrosséis (carrossel.pdf e 4 JPGs 1080x1350), validar e publicar com aprovação humana a série build-in-public do ATLAS no LinkedIn a cada 3 dias, no melhor horário BRT.
---

# ATLAS LinkedIn — Build in Public (a cada 3 dias)

Skill para preparar, validar e publicar (mediante aprovação humana) a série de engenharia e conteúdo do ATLAS no LinkedIn, mantendo o tom do Post 00 e o formato de carrossel em PDF (`Documento`).

## 1. Cadência e janela de publicação

- **Cadência:** semanas alternadas em dias úteis — **Seg/Qua/Sex** e **Ter/Qui** (08:30 BRT).
- **Janelas recomendadas (BRT):** **08:30–10:00** e **11:30–13:30** (monitoradas via Cloudflare Web Analytics).
- **Regra de ouro:** a preparação (`prepare.mjs` e `schedule.mjs --write`) pode rodar automaticamente; a publicação (`--publish`) **nunca** roda sem aprovação humana explícita.

## 2. Fontes de verdade

Ler antes de redigir ou atualizar qualquer post:

1. `docs/social/linkedin/README.md` — regras de ambiente, formato de Documento e API.
2. `docs/social/linkedin/calendario.md` — datas, campanhas UTM e ordem da pauta.
3. `docs/social/linkedin/posts/00-lancamento-referencia.md` — referência de voz e estrutura.
4. Números enviados no brief do orquestrador ou `generated/release-summary.json` (não reler `docs/ACTIVE_CONTEXT.md` nem `content-pointer.json`).
5. `docs/social/linkedin/metricas.md` — leitura de cliques/visitas por campanha UTM via Cloudflare Web Analytics.

## 3. Regras de tom e estrutura (`post.txt`)

Alinhado ao Post 00:

- Primeira pessoa natural de quem construiu o projeto, situando o ATLAS em 1 linha para quem chega agora.
- Evidência concreta em cada post (print real da produção, tabela de rede/benchmark ou decisão de arquitetura).
- Transparência honesta sobre escopo ou estado editorial, sem autodepreciação.
- **Proibido:** emojis, clichês performáticos ("bora", "concorda?"), frases picotadas artificiais, estruturas binárias ("X não é Y"), travessões (`—`) no texto visível e "Link na descrição".
- **3 links explícitos ao final do texto:**
  1. Produção com **barra final antes da query UTM**: `https://atlas.bellussi.dev/<rota>/?utm_source=linkedin&utm_medium=social&utm_campaign=<campanha>`
  2. Link limpo da issue ou documento no GitHub (sem UTM): `https://github.com/bellussi1/ATLAS/...`
  3. Portfólio (sem UTM): `https://bellussi.dev/`
- **Carrossel:** no LinkedIn, 4 `.jpg` soltos viram grade 2×2; subir sempre `carrossel.pdf` como **Documento** (`1 de 4` .. `4 de 4`). Os JPGs (`1080 × 1350`, `4:5`) servem para conferência visual rápida.

## 4. Fluxo de execução

Execute a partir da raiz `c:\Users\Bellussi\Documents\Workspace\ATLAS`:

1. **(Quando houver mudança visual ou nova tela em produção)** atualizar capturas:
   ```bash
   node docs/social/linkedin/capture-assets.mjs
   ```
2. **Preparar o próximo post** (seleciona o próximo não publicado no calendário, regenera `carrossel.pdf` e JPGs e roda a checagem):
   ```bash
   node docs/social/linkedin/prepare.mjs
   ```
3. **Inspeção visual obrigatória:** abrir os 4 JPGs (`1080 × 1350`) gerados em `docs/social/linkedin/posts/<pasta>/imagens/` e conferir cortes de texto, alinhamento, contraste e hierarquia antes de avançar ou pedir aprovação humana.
4. **Atualizar pauta local** (`pauta.md` e `pauta.json` ignorados pelo git):
   ```bash
   node docs/social/linkedin/schedule.mjs --write
   ```
5. **Dry-run obrigatório** (valida texto, 3 links, barra final + UTM, PDF e monta o payload sem enviar nada):
   ```bash
   node docs/social/linkedin/publish.mjs --post <pasta> --dry-run
   ```
6. **Publicação (somente após aprovação humana explícita):**
   Carregar `C:\Users\Bellussi\.atlas\linkedin.env` na sessão (sem imprimir nem gravar no repositório) e rodar:
   ```powershell
   node docs/social/linkedin/publish.mjs --post <pasta> --publish
   ```
   O URN retornado fica salvo em `docs/social/linkedin/posts/<pasta>/publicacao.json`. Em seguida, registrar a publicação em `docs/social/linkedin/metricas.md`.

## 5. Segurança e credenciais

- Credenciais (`LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_AUTHOR_URN`) ficam **exclusivamente** em `C:\Users\Bellussi\.atlas\linkedin.env` (ou variáveis de ambiente da sessão).
- **Nunca** gravar, logar ou commitar tokens no repositório, em `post.txt`, em `ACTIVE_CONTEXT.md` ou em logs.
- **Nunca** usar automação de browser desassistida para logar ou postar no LinkedIn pessoal; usar a API oficial (`publish.mjs`) ou upload manual assistido pelo autor com os arquivos gerados.
