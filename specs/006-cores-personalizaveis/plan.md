# Plano de implementação: Cores personalizáveis com aviso de contraste

**Branch**: `006-cores-personalizaveis` | **Data**: 2026-12-10 | **Spec**: [spec.md](spec.md)
**Entrada**: especificação em `specs/006-cores-personalizaveis/spec.md`; constituição v2.0.0
(Princípio V emendado nesta feature).

## Resumo

Contraste deixa de bloquear e vira **aviso**: o widget de paleta só recusa formato inválido, o
build só registra avisos de contraste e a pré-visualização mostra um bloco amarelo com todas as
combinações abaixo do mínimo, do tema e das seções. A Identidade visual ganha campos opcionais
para botões, etiquetas comuns, etiquetas especiais ("Novo"/"Festivo") e cabeçalho (véu, intensidade
e texto). Cada texto aceita "Automático" (padrão) ou uma cor.

Tecnicamente: `theme.json` ganha chaves opcionais em `cores`, todas vazias por padrão. Uma
função pura, `resolverCoresTema`, completa as cores com os padrões de hoje e calcula os textos
automáticos. `tokens.ts` publica variáveis CSS novas (`--cor-botao`, `--cor-sobre-botao` etc.) e o
CSS passa a usá-las nos mesmos elementos que hoje usam a cor principal e a de destaque.
`verificarContrasteTema` cobre os pares novos e devolve verificações que viram avisos. A seção
sem cor própria passa a usar as cores de botão.

## Contexto técnico

**Linguagem/versão**: TypeScript 5.9, React 19, Node 24 LTS
**Dependências principais**: Vite 7, Zod 4 (build e painel), Decap CMS 3.x
**Armazenamento**: `content/theme.json` (versionado) e o rascunho no Decap
**Testes**: Vitest + Testing Library; Playwright + axe sobre `tests/fixtures` (que seguem o AA)
**Plataforma-alvo**: navegadores móveis e de computador; GitHub Pages
**Tipo de projeto**: página estática + painel Decap
**Metas de desempenho**: JS público ≤ 100 KB gzip; nenhuma mudança de carregamento
**Restrições**: sem dependência nova; CSP já permite variáveis CSS via `style`; o Zod não vai
para a página pública
**Escala/escopo**: 9 campos novos no tema; 7 verificações de contraste no tema + 2 por seção

## Constitution Check

_Gate: antes da pesquisa (Fase 0) e de novo depois do desenho (Fase 1)._

| Princípio                          | Situação | Como o plano atende                                                                                                                                                                       |
| ---------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I. Spec antes de código            | OK       | Spec, plano e tarefas antes de implementar; docs em pt-BR.                                                                                                                                |
| II. Estático e custo zero          | OK       | Nada novo além do build e do painel atuais.                                                                                                                                               |
| III. Conteúdo separado do código   | OK       | Cores novas em `theme.json`, validadas por schema; textos do aviso no painel (não exibidos ao hóspede).                                                                                    |
| IV. Edição sem programar           | OK       | Campos novos no widget de paleta, com amostras e pré-visualização imediata.                                                                                                               |
| V. Mobile-first, rápido, acessível | OK       | Segue a v2.0.0: "Automático" é o padrão de todo texto; abaixo do mínimo só por escolha, com aviso no painel e no build; formato inválido continua erro; fixtures seguem o AA e o axe continua no CI. |
| VI. Simplicidade                   | OK       | Campos planos em `cores` (sem objeto aninhado novo), uma função pura de resolução, reuso do aviso amarelo da 005.                                                                          |

Sem violações. Reavaliado após a Fase 1: sem mudanças.

## Estrutura do projeto

### Documentação (desta feature)

```text
specs/006-cores-personalizaveis/
├── plan.md              # este arquivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   └── content-files.md # delta do theme.json e variáveis CSS
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Código-fonte (afetado)

```text
src/content/schema.ts                 # cores: campos opcionais novos
src/theme/contrast.ts                 # resolverCoresTema + verificações novas (avisos)
src/theme/tokens.ts                   # variáveis CSS novas
src/content/derive.ts                 # seção sem cor usa a cor de botão
src/icons/tags.ts                     # comentário: cor 'principal' = etiqueta especial
src/styles/global.css                 # botões, etiquetas e cabeçalho com as variáveis novas
src/admin/widgets/PaletteWidget.tsx   # campos novos, "Automático", só formato bloqueia
src/admin/preview/mesclarConteudo.ts  # normaliza campos novos; avisosDoRascunho
src/admin/preview/PagePreview.tsx     # aviso amarelo com tema + seções
src/admin/config.ts                   # dica da paleta
scripts/validate-content.ts           # contraste vira aviso no log
tests/unit/**, tests/e2e/**           # testes atualizados e novos
docs/guia-administrador.md, CLAUDE.md, specs/001.../contracts/content-files.md
```

**Decisão de estrutura**: nenhum arquivo novo de código; as mudanças ficam nos módulos de tema,
no widget de paleta e na pré-visualização.

## Complexity Tracking

Sem violações da constituição a justificar.
