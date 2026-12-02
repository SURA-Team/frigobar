# Plano de implementação: Selos personalizados e novas etiquetas para itens

**Branch**: `002-selo-etiquetas-itens` | **Data**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Entrada**: especificação da feature em `specs/002-selo-etiquetas-itens/spec.md`

## Resumo

O `content/catalog.json` ganha uma lista `selos` (até 10, cada um com id gerado, nome e imagem)
e cada item ganha o campo opcional `selo`, que guarda o id de um selo. No painel, dois widgets
novos do Decap cuidam disso:
- `identificador` gera o id do selo;
- `selo` mostra no item os selos **do rascunho aberto** e permite escolher um ou "Nenhum".

Na página, o componente `SeloItem` mostra a imagem com altura fixa de 24 px:
- no card, depois das etiquetas;
- no detalhe, à direita da linha de etiquetas.

A imagem é otimizada no build em WebP de 160/320 px. Um selo removido deixa os itens sem selo,
sem falhar a publicação. O registro fixo de etiquetas ganha 6 entradas (Zero açúcar, Com gás,
Contém cafeína, Proteico, Só em algumas unidades, Festivo). Painel, schema e página já leem esse
registro. "Novo" e "Festivo" passam a usar a cor principal do tema, com os tokens e a regra de
contraste que os botões já usam.
Nenhuma dependência nova; o conteúdo atual continua válido.

## Contexto técnico

**Linguagem/versão**: TypeScript 5.x, Node.js 24 LTS (build/CI). Sem mudança.

**Dependências principais**: React 19, Vite 7, Decap CMS 3.21, Zod 4, lucide-react, sharp.
**Nenhuma dependência nova** (ícones novos vêm do `lucide-react`).

**Armazenamento**: `content/catalog.json` (selos e referência no item) + imagens em
`public/uploads/`. Git continua sendo o banco e o histórico.

**Testes**: Vitest + Testing Library (schema, derive, mídia, widgets, preview, componentes);
Playwright + axe em 360×740 sobre `tests/fixtures/` (fixtures ganham selos).

**Plataforma alvo**: a mesma da 001 (Safari iOS 16+, Chrome Android; tablet/computador por
container queries).

**Tipo de projeto**: aplicação web estática (página pública + painel Decap), projeto único.

**Metas de desempenho**: LCP < 2,5 s em 4G e Lighthouse mobile ≥ 90 com selo em todos os itens
de uma categoria (SC-004). JS da página pública ≤ 100 KB gzip; acréscimo estimado de ~2 KB.
Imagem de selo de ~2–8 KB por variante.

**Restrições**: custo zero; schema estrito; conteúdo existente válido sem edição (FR-013);
a mesma regra de formato para painel, preview e build (`PADROES`/`MENSAGENS` sem duplicar regex).

**Escala/escopo**: até 10 selos; até 30 categorias × 80 itens (limites da 001); 11 etiquetas
fixas.

## Verificação da constituição

*GATE: aprovado antes da Phase 0 e reavaliado após a Phase 1.*

| Princípio / restrição | Como o plano atende | Status |
|---|---|---|
| I. Spec antes de código | Spec com esclarecimentos registrados; plano e tarefas antes de implementar | ✅ |
| II. Estático e custo zero | Nada de serviço novo; tudo é resolvido no build e no painel existente | ✅ |
| III. Conteúdo separado do código | Selos e imagens vêm de `catalog.json`; etiquetas no registro fixo que já alimenta schema/painel/página; schema estrito valida tudo no CI; nenhum texto de selo fixo em componente | ✅ |
| IV. Edição sem programar | Selos cadastrados e aplicados pelo painel com widgets em português; o histórico continua no Git; nenhum segredo novo | ✅ |
| V. Mobile-first, rápido, acessível | Altura fixa e largura máxima (sem rolagem em 360 px); WebP 160/320 px com `lazy`; `alt` = nome do selo; widget `selo` acessível por teclado; e2e com axe | ✅ |
| VI. Simplicidade | Sem dependência nova; os widgets seguem o padrão do `IconWidget`; a referência órfã é ignorada em vez de exigir limpeza automática | ✅ |
| Restrição: base path | A imagem do selo usa caminho relativo e passa pelo `Picture` | ✅ |
| Restrição: repositório público | Logos de parceiros são públicos por natureza; nada pessoal | ✅ |
| Gates de CI | lint, typecheck, validate, test, build, e2e e size: sem gate novo, só cobertura nova | ✅ |
| Testes obrigatórios | Validação (schema, mídia, preview) e componentes que exibem selo/etiquetas têm testes (ver [quickstart.md](quickstart.md)) | ✅ |

**Reavaliação pós-design (Phase 1)**: ✅ sem violações. Nada para Complexity Tracking.

## Estrutura do projeto

### Documentação (esta feature)

```text
specs/002-selo-etiquetas-itens/
├── plan.md              # Este arquivo
├── research.md          # Phase 0 — decisões R1–R9
├── data-model.md        # Phase 1 — Selo, Item.selo, etiquetas, derivados
├── quickstart.md        # Phase 1 — roteiro de validação
├── contracts/
│   └── content-files.md # Alterações no catalog.json (contrato vivo segue na 001)
├── checklists/
│   └── requirements.md  # Checklist de qualidade da spec
└── tasks.md             # Phase 2 (/speckit-tasks — ainda não criado)
```

### Código-fonte (arquivos tocados)

```text
src/
├── content/
│   ├── schema.ts            # seloSchema, catalogo.selos (≤10, nome/id únicos), item.selo
│   ├── derive.ts            # resolve o selo de cada item junto com os slugs
│   └── media.ts             # TipoMidia 'selo' + imagens de catalogo.selos
├── icons/
│   └── tags.ts              # +6 etiquetas e cor por etiqueta (R7)
├── components/
│   ├── SeloItem.tsx         # novo: <Picture> com alt = nome, altura fixa, sizes pela proporção
│   ├── ItemCard.tsx         # linha .card__marcas (etiquetas + selo)
│   └── ItemDetail.tsx       # linha etiquetas à esquerda / selo à direita
├── styles/
│   └── global.css           # .selo, .card__marcas, .detalhe__marcas
└── admin/
    ├── config.ts            # campo "Selos" (lista) acima de "Categorias"; campo "Selo" no item
    ├── cms.tsx              # registra widgets 'identificador' e 'selo'
    ├── widgets/
    │   ├── IdentificadorWidget.tsx  # novo: gera id quando vazio (R2)
    │   └── SeloWidget.tsx           # novo: escolhe um selo do rascunho via getEntry() (R3)
    └── preview/
        ├── mesclarConteudo.ts       # normaliza selos e item.selo (R8)
        └── PagePreview.tsx          # trocarMidias inclui imagens dos selos

scripts/
└── optimize-images.ts       # larguras do tipo 'selo': 160, 320 (R5)

tests/
├── fixtures/
│   ├── content/catalog.json # 2 selos, itens com/sem selo, 1 referência órfã, etiquetas novas
│   └── uploads/             # selo-largo.png, selo-quadrado.svg
├── unit/                    # schema, derive, media, componentes, admin/widgets, mesclarConteudo
└── e2e/hospede.spec.ts      # selo no card/detalhe, 360 px sem rolagem, axe

specs/001-pagina-publica-frigobar/contracts/content-files.md  # contrato vivo atualizado
docs/guia-administrador.md                                   # como cadastrar e aplicar selos
```

**Decisão de estrutura**: mantém o projeto único da 001. A feature só estende módulos que já
existem (schema, derivação, mídia, componentes de item, config e preview do CMS) e cria três
arquivos novos (`SeloItem`, `IdentificadorWidget`, `SeloWidget`). Página e pré-visualização
continuam usando os mesmos componentes.

## Riscos e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| `getEntry()` não faz o widget `selo` renderizar de novo quando a lista de selos muda (**confirmado** na implementação) | O item mostra opções desatualizadas até o widget renderizar de novo | Verificador único compartilhado (700 ms) que avisa os widgets quando a lista muda, mais releitura no foco (research R3); teste com timers falsos; validado no `cms:local` |
| Imagem de selo com fundo transparente fica ilegível sobre o fundo do tema | O selo some visualmente | Dica no campo de imagem ("use logotipo com fundo próprio ou que funcione sobre o fundo da página"); a pré-visualização mostra o resultado antes de publicar |
| Id repetido (JSON editado à mão) | Dois selos indistinguíveis | Schema recusa com mensagem clara (data-model) |
| Selo salvo sem id: o widget `identificador` só gera o id quando monta, e um selo novo pode ser salvo sem o campo ter montado (ex.: item recolhido) | O selo fica sem id; a pré-visualização mostra o erro e a publicação é bloqueada (a página publicada não quebra) | O widget gera o id ao montar e também quando renderiza com valor vazio; teste de widget (T026); conferir no quickstart, passo 1 (T039) |
| Administrador remove selo sem perceber que estava em uso | Itens ficam sem selo | O comportamento está na spec (FR-009); o campo do item avisa "Selo removido"; o histórico do Git permite reverter |
| Nome do selo no nome acessível do card deixa a leitura mais longa | Leitor de tela lê "Água… R$ 6,00 mix24…" | Aceito: é a informação que a spec pede (FR-008); verificar no teste manual com leitor de tela |

## Complexity Tracking

Sem violações da constituição: nada a justificar.
