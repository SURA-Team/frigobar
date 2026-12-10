# Plano de implementação: Novo visual com seções (Frigobar e MIX 24)

**Branch**: `005-novo-visual-secoes` | **Data**: 2026-12-10 | **Spec**: [spec.md](spec.md)
**Entrada**: especificação em `specs/005-novo-visual-secoes/spec.md`; telas do Figma "Frigobar
Andrade Hotéis", página "Spec 005 — Explorações de layout (mobile)".

## Resumo

A página passa a ser montada por **seções** (Frigobar em lista, MIX 24 em grade com faixa da
marca), com o visual do Figma: cabeçalho à esquerda, topo fixo com campo de busca sempre visível e
chips agrupados por seção com estado ativo que acompanha a rolagem, cards em lista e em grade com
"Ver os N itens", detalhe em painel que sobe da base e bloco final de informações com negrito.

Tecnicamente: `catalog.json` ganha `secoes[]` (lista plana, como `selos[]`), a categoria aponta
para a seção pelo `id` (`secao`) e ganha `nomeCurto` e `descricao`; o item ganha
`disponibilidade`. A derivação (`src/content/derive.ts`) agrupa as categorias exibidas por seção e
resolve as cores (com texto de contraste automático) em variáveis CSS por seção. Os componentes
são reescritos sobre o CSS existente (container queries, sem dependência nova). O painel ganha a
lista "Seções" e o widget `secao` (mesma mecânica do widget `selo`, lendo o rascunho). O conteúdo
publicado é migrado para o novo formato.

## Contexto técnico

**Linguagem/versão**: TypeScript 5.9, React 19, Node 24 LTS
**Dependências principais**: Vite 7, Zod 4 (só no build e no painel), Decap CMS 3.x, lucide-react
**Armazenamento**: arquivos JSON versionados em `content/` + mídia em `public/uploads/`
**Testes**: Vitest + Testing Library (unidade/componentes), Playwright + axe (e2e)
**Plataforma-alvo**: navegadores móveis (360 px+) e de computador; GitHub Pages
**Tipo de projeto**: página estática (SPA) + painel Decap em `/admin/`
**Metas de desempenho**: LCP < 2,5 s em 4G; Lighthouse Performance ≥ 90; JS público ≤ 100 KB gzip
**Restrições**: sem backend nem serviço pago; conteúdo do hotel só nos arquivos validados; CSP
da página pública (`style-src 'self' 'unsafe-inline'` permite variáveis CSS via `style`)
**Escala/escopo**: 2 seções, 9 categorias, ~50 itens hoje; limites de schema: 10 seções, 30
categorias, 80 itens por categoria

## Constitution Check

*Gate: antes da pesquisa (Fase 0) e de novo depois do desenho (Fase 1).*

| Princípio | Situação | Como o plano atende |
|---|---|---|
| I. Spec antes de código | OK | Spec + este plano + tarefas antes de implementar. Docs em pt-BR. |
| II. Estático e custo zero | OK | Nenhum serviço novo; tudo no build estático e no Decap já existente. |
| III. Conteúdo separado do código | OK | Todo texto/cor/imagem das seções vem de `catalog.json`; os novos rótulos de interface ("Informações", "Disponibilidade", "Ver os N itens", "N itens", "Fechar") ficam em `src/components/textos.ts`, registrados nas Premissas da spec. Cores das seções viram variáveis CSS. |
| IV. Edição sem programar | OK | Lista "Seções" e campos novos no painel, com widget de escolha (sem digitar id); histórico do Git e rascunho = PR continuam. |
| V. Mobile-first, rápido, acessível | OK | Desenho a partir do Figma de 390 px; texto sobre cor da seção com preto/branco por contraste; rótulo da seção na barra cai para a cor do texto se não tiver 4,5:1; foco, nomes acessíveis e `aria-current` no chip ativo; imagens pelas variantes já otimizadas; nenhuma dependência nova. |
| VI. Simplicidade | OK | Lista plana com referência (padrão já usado nos selos), sem biblioteca de markdown (negrito por regex), sem biblioteca de rolagem. |

Sem violações. Reavaliado após a Fase 1: sem mudanças.

## Estrutura do projeto

### Documentação (desta feature)

```text
specs/005-novo-visual-secoes/
├── plan.md              # este arquivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   ├── content-files.md     # delta do formato do conteúdo
│   └── interface-publica.md # delta da interface (barra, grade, detalhe)
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Código-fonte (afetado)

```text
content/catalog.json, content/site.json        # migração (FR-024)
public/uploads/mix24-logo-branco.svg           # logotipo branco exportado do Figma
src/content/schema.ts                          # secoes, secao/nomeCurto/descricao, disponibilidade
src/content/derive.ts                          # agrupar por seção, cores da seção, selo no detalhe
src/content/busca.ts                           # índice com disponibilidade e nome da seção
src/content/media.ts                           # logotipo da seção entra nas mídias
src/content/negrito.ts                         # **negrito** → partes (função pura)
src/theme/contrast.ts / tokens.ts              # variáveis CSS da seção
src/icons/tags.ts                              # rótulo "Algumas unidades"
src/components/
├── App.tsx (src/App.tsx)                      # grupos, chip ativo, busca sempre aberta
├── Header.tsx                                 # visual Figma (à esquerda)
├── BarraTopo.tsx / Busca.tsx                  # campo sempre visível (sem lupa/voltar)
├── CategoryNav.tsx                            # chips agrupados + ativo + rótulos de seção
├── useCategoriaAtiva.ts                       # novo: chip ativo pela rolagem
├── SecaoGrupo.tsx                             # novo: faixa da seção + categorias
├── CategorySection.tsx                        # lista (bloco) e grade + "Ver os N itens"
├── ItemCard.tsx                               # card de linha e card de grade
├── ItemDetail.tsx                             # painel (bottom sheet) com seção/disponibilidade/aviso
├── TextoComNegrito.tsx                        # novo
├── GeneralInfo.tsx / ContactBlock.tsx / Footer.tsx  # bloco final areia
└── textos.ts                                  # novos textos de sistema
src/styles/global.css                          # visual do Figma
src/admin/config.ts                            # Seções, secao, nomeCurto, descricao, disponibilidade
src/admin/widgets/SeloWidget.tsx               # generalizado: também escolhe seção
src/admin/cms.tsx                              # registra o widget `secao`
src/admin/preview/mesclarConteudo.ts / PagePreview.tsx   # rascunho com seções
tests/fixtures/content/catalog.json            # fixture com 2 seções + órfã
tests/unit/**, tests/e2e/**                    # testes atualizados e novos
specs/001-pagina-publica-frigobar/contracts/content-files.md  # formato atualizado
docs/guia-administrador.md                     # como editar seções
```

**Decisão de estrutura**: mantém a organização atual (componentes em `src/components`, funções
puras em `src/content`). Três componentes novos e um hook novo; nenhum arquivo de build muda,
exceto o tipo de mídia do logotipo da seção.

## Complexity Tracking

Sem violações da constituição a justificar.
