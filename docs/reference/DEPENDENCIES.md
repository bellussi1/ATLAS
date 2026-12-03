Status: referência
Última verificação: 02/12/2026

# Bibliotecas de interação e visualização

As dependências declaradas e as versões resolvidas ficam em [`package.json`](../../package.json) e [`package-lock.json`](../../package-lock.json).

| Necessidade                       | Implementação                                                                                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Aplicação e prerender             | Angular standalone, Signals, Router e SSR                                                                        |
| Contratos dos dados               | Zod no compilador de conteúdo e nos pontos de validação do repositório                                           |
| Diálogo, foco e restauração       | Angular CDK Dialog e controles HTML nativos                                                                      |
| Ícones                            | SVGs Lucide renderizados por `app-icon`, com [licença distribuída](../../public/licenses/lucide.txt)             |
| Curvas, escalas e layout do grafo | `d3-shape`, `d3-scale` e `d3-force`. O build calcula a geometria e a página reutiliza as coordenadas             |
| Globo histórico                   | Canvas e contornos Natural Earth carregados sob demanda                                                          |
| Tour guiado                       | `driver.js`. Siga o contrato de [consentimento e rolagem](../design/TOUR-GUIADO.md)                              |
| Movimento                         | CSS com tokens do [sistema de design](../design/DESIGN-SYSTEM.md). Respeitar a preferência de movimento reduzido |

O build produz a parte estática das leituras, incluindo fontes e alternativas textuais. Ao adotar um motor que dependa de DOM, canvas ou WebGL, inicialize-o no navegador, reserve espaço para o elemento e descarte instância e listeners ao sair da rota. Preserve controles nativos, foco, resumo textual e estados de falha.

## Checklist de adoção

- [ ] Necessidade observável e caso de uso com dados reais; verificar antes os componentes existentes e as APIs nativas.
- [ ] Compatibilidade com Angular 21, TypeScript strict, ESM e Node 24; evitar wrappers desnecessários.
- [ ] Documentação primária, manutenção, versão fixada pelo lockfile e caminho de remoção ou substituição.
- [ ] Licença do código e dos plugins; licenças de dados, mídia e tiles; avisos e atribuições mantidos.
- [ ] Custo recorrente de API, tiles, hospedagem e manutenção, incluindo limites gratuitos.
- [ ] Impacto no build: tamanho bruto e transferido; chunk inicial ou lazy; importar só os módulos usados.
- [ ] SSR, prerender e hidratação determinística; isolamento browser-only, cleanup e fallback quando necessário.
- [ ] Teclado, foco, leitores de tela, alternativa textual, contraste, toque, 320 px e movimento reduzido.
- [ ] Loading, erro e vazio; cliques rápidos; estabilidade de dimensões e scroll durante a seleção.
- [ ] Typecheck, lint, testes, build com prerender, E2E e links pertinentes; resultados e limitações reais registrados.
