# Fluxo de branches e versões

`develop` recebe integrações por PR. `master` recebe releases e hotfixes por PR.

```mermaid
flowchart LR
  feature[feature ou fix] -->|PR| develop
  develop --> release[release/X.Y.Z]
  release -->|PR com merge commit| master
  master --> tag[vX.Y.Z e GitHub Release]
  master -->|PR de retorno| develop
  master --> hotfix[hotfix/X.Y.Z]
  hotfix -->|PR com merge commit| master
```

## Trabalho cotidiano

Criar `feature/*`, `fix/*`, `docs/*` ou `chore/*` a partir de `develop`.
Branches `claude/*` e `codex/*` seguem o mesmo fluxo de uma feature.
Usar Conventional Commits, como `feat(rede): adiciona busca` ou
`fix(content): valida digest`. Usar `!` ou `BREAKING CHANGE` para quebra de contrato.
Squash é opcional nas features. Preservar merge commit em release e hotfix.

```sh
git switch develop
git pull --ff-only
git switch -c feature/assunto
# implementar, verificar e criar commits
git push -u origin feature/assunto
gh pr create --base develop
```

## Release

A primeira versão é `0.1.0`. Depois, `feat` sugere minor, quebra de contrato
sugere major e os demais commits sugerem patch. É possível informar o incremento.
O comando exige branch limpa e atualiza package, lockfile e changelog.
Revisar as notas geradas antes do commit.

```sh
git switch develop
git pull --ff-only
git switch -c release/0.1.0
npm run release:prepare -- minor
git diff
git add package.json package-lock.json CHANGELOG.md
git commit -m "chore(release): prepara 0.1.0"
git push -u origin release/0.1.0
gh pr create --base master
```

O check `release-version` exige uma versão superior à última tag publicada,
sem reutilizar tags. Após o merge, o workflow cria tag e GitHub Release e abre
PR de `master` para `develop`. O bump ocorre na branch de release.
Para hotfix, partir de `master`, usar `hotfix/X.Y.Z` e seguir o mesmo procedimento.

## Ativação no GitHub

Aplicar a configuração somente após `verify` e `secrets` passarem e após a
aprovação do mantenedor para cada alteração. A configuração remota é separada
dos arquivos versionados.

1. Criar `develop` a partir de `master` e torná-la padrão.
2. Proteger ambas com PR obrigatório, `verify` e `secrets`, conversas resolvidas,
   sem force push ou exclusão. Em `master`, exigir também `release-version`.
3. Manter zero aprovações enquanto houver um só mantenedor. Com mais pessoas,
   aumentar para uma aprovação e invalidar aprovações após novos commits.
4. Permitir merge commit e habilitar no repositório a criação de PRs pelo
   GitHub Actions para o retorno de release.
5. Integrar estes workflows junto com a primeira release preparada. O workflow
   de publicação exige changelog, versão válida e a branch `develop` existente.

## Erros comuns

| Mensagem ou situação        | Ação                                                      |
| --------------------------- | --------------------------------------------------------- |
| Tag já existe               | Preparar uma versão superior                              |
| Versões divergentes         | Rodar o preparador e revisar package e lockfile           |
| Árvore suja                 | Finalizar os commits antes de preparar a release          |
| Branch com versão incorreta | Conferir o próximo SemVer e renomear a branch             |
| PR de retorno não abre      | Conferir a permissão de Actions e a existência de develop |
| Hotfix ausente em develop   | Fazer o PR de retorno antes da próxima release            |
