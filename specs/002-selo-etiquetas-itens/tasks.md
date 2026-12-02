---

description: "Lista de tarefas da feature 002 — Selos personalizados e novas etiquetas para itens"
---

# Tarefas: Selos personalizados e novas etiquetas para itens

**Entrada**: documentos de design em `specs/002-selo-etiquetas-itens/`

**Pré-requisitos**: plan.md, spec.md, research.md, data-model.md, contracts/content-files.md,
quickstart.md

**Testes**: incluídos. A constituição exige testes automatizados para validação de conteúdo e
para componentes que exibem conteúdo dinâmico. TDD estrito não é exigido: escreva o teste junto
com a implementação ou logo depois, mas antes de marcar a tarefa como concluída.

**Organização**: tarefas agrupadas por história, para implementar e testar cada uma de forma
independente.

## Formato: `[ID] [P?] [História] Descrição`

- **[P]**: pode rodar em paralelo com as outras [P] da mesma fase (arquivos diferentes), depois
  que as dependências indicadas em "(depende de …)" terminarem.
- **[História]**: US1, US2 ou US3 (histórias de [spec.md](spec.md)).
- Todos os caminhos são relativos à raiz do repositório (projeto único; ver
  [plan.md](plan.md)).

## Convenções para quem implementar

- Valem as convenções da feature 001 ([../001-pagina-publica-frigobar/tasks.md](../001-pagina-publica-frigobar/tasks.md)):
  - código de domínio e mensagens em português;
  - testes **nunca** leem `content/`: usam `tests/fixtures/` via `FRIGOBAR_CONTENT_DIR` e
    `FRIGOBAR_UPLOADS_DIR`;
  - regras de formato só em `PADROES`/`MENSAGENS` de `src/content/schema.ts`, sem regex duplicada.
- Regras de campo: [data-model.md](data-model.md). Formato JSON:
  [contracts/content-files.md](contracts/content-files.md). Decisões: [research.md](research.md)
  (R1–R9).
- Mudou o formato do conteúdo? Atualize juntos `src/content/schema.ts`, `src/admin/config.ts` e
  `specs/001-pagina-publica-frigobar/contracts/content-files.md` (contrato vivo).
- **Nenhuma dependência nova.** Os ícones das etiquetas vêm do `lucide-react`, que já está
  instalado.

---

## Phase 1: Setup (infraestrutura compartilhada)

**Objetivo**: preparar os arquivos de teste usados por todas as histórias.

- [X] T001 [P] Criar as imagens de selo dos fixtures em `tests/fixtures/uploads/`:
  - `selo-largo.png`: PNG 240×80 com fundo colorido e texto ou formas, gerado uma vez com
    `sharp` em um script descartável fora do repositório; commitar só o PNG.
  - `selo-quadrado.svg`: SVG 64×64 simples, sem script nem referência externa.
- [X] T002 [P] Criar `specs/002-selo-etiquetas-itens/validacao.md` com o cabeçalho e as seções
  vazias "Gates automatizados", "Painel (manual)", "Página publicada (manual)" e "Pendências", no
  mesmo formato de `specs/001-pagina-publica-frigobar/validacao.md`.

---

## Phase 2: Foundational (pré-requisitos bloqueantes)

**Objetivo**: schema, mídia, otimização de imagens e fixtures com selos. US1 e US2 dependem
disto.

**⚠️ CRÍTICO**: nenhuma história começa antes desta fase terminar.

- [X] T003 Em `src/content/schema.ts`, criar e exportar `seloSchema` (`z.strictObject`) com:
  - `id`: texto obrigatório que segue `^[a-z0-9]{1,40}$`. Acrescentar `PADROES.idSelo` e
    `MENSAGENS.idSelo`.
  - `nome`: "1–40 caracteres após `trim`", com as mensagens "Informe o nome do selo." e "O nome
    do selo deve ter até 40 caracteres.".
  - `imagem`: `caminhoMidia(PADROES.logo, MENSAGENS.logo)`.
  - Exportar o tipo `Selo`.
- [X] T004 Em `src/content/schema.ts`, alterar `itemSchema` e `catalogoSchema` (depende de T003):
  - `itemSchema` ganha `selo: opcional(z.string())`. "Ausente ou `""` = sem selo"; o id órfão é
    **válido** (research R4).
  - `catalogoSchema` ganha `selos: z.array(seloSchema).max(10, 'O catálogo pode ter até 10 selos.').default([])`,
    declarado antes de `categorias`.
  - No `superRefine`, acrescentar duas regras, no mesmo padrão da regra de categorias:
    - nome repetido (via `normalizarNome`): `Já existe um selo chamado "<nome>". Use outro nome.`
      no caminho `selos[i].nome`;
    - id repetido: `Dois selos com o mesmo identificador; remova um deles e cadastre de novo.`
      no caminho `selos[i].id`.
- [X] T005 [P] Em `tests/unit/schema.test.ts`, testar (depende de T004):
  - selos válidos;
  - nome vazio, com 41 caracteres e repetido com outra caixa e acento ("Mix24" × "mix24",
    "Pão" × "pao");
  - 11 selos;
  - id repetido e id fora do padrão;
  - imagem `.gif` recusada e `.svg` aceita;
  - item sem `selo`, com `""`, com id existente e com id órfão (todos válidos);
  - `catalog.json` sem `selos` vale e resulta em `selos: []`;
  - campo desconhecido dentro do selo falha.
- [X] T006 Em `src/content/media.ts`, acrescentar `'selo'` a `TipoMidia` e incluir em
  `listarMidias` a imagem de **cada** selo de `catalogo.selos`, com
  `{ arquivo: 'catalog.json', campo: 'selos[i].imagem', tipo: 'selo' }`. O selo entra mesmo que
  nenhum item o use (data-model, "Valores derivados") (depende de T004).
- [X] T007 Em `scripts/optimize-images.ts`, acrescentar `selo: [160, 320]` a `LARGURAS` (research
  R5). O SVG continua sendo copiado sem conversão (depende de T006).
- [X] T008 [P] Em `tests/unit/validate-content.test.ts`, testar que (depende de T006):
  - a imagem de selo ausente gera erro em `catalog.json` / `selos[0].imagem`;
  - a imagem de selo acima de 10 MB gera erro de tamanho;
  - os fixtures continuam válidos.
- [X] T009 Em `tests/fixtures/content/catalog.json`, acrescentar (depende de T001 e T004):
  - `selos` com `{ "id": "mix24abc", "nome": "mix24", "imagem": "uploads/selo-largo.png" }` e
    `{ "id": "parceiro2", "nome": "Parceiro Dois", "imagem": "uploads/selo-quadrado.svg" }`;
  - `"selo": "mix24abc"` na "Água mineral sem gás 500 ml" (sem etiquetas) e na "Cerveja long
    neck" (com `alcoolico`);
  - `"selo": "parceiro2"` no "Mix de castanhas 50 g" (2 etiquetas);
  - `"selo": "removido1"` (órfão) na "Batata chips 45 g".

  Depois, ajustar os testes existentes que contam itens ou comparam o catálogo do fixture
  (`tests/unit/derive.test.ts`, `tests/unit/admin/mesclarConteudo.test.ts`, se houver) e rodar
  `npm test`.
- [X] T010 [P] Atualizar o contrato vivo `specs/001-pagina-publica-frigobar/contracts/content-files.md`:
  - exemplo com `selos` e `selo`;
  - garantias de compatibilidade, referência estável e remoção segura, conforme
    `specs/002-selo-etiquetas-itens/contracts/content-files.md`;
  - nota de que `preco`/`selo` vazios significam "não preenchido".

**Checkpoint**: `npm run validate` (com `content/` real, sem edição) e `npm test` passam; o schema
aceita selos e os fixtures têm selos.

---

## Phase 3: História 1 — Hóspede identifica os itens de um parceiro pelo selo (Prioridade: P1) 🎯 MVP

**Objetivo**: a página mostra o selo de cada item no card (após as etiquetas) e no detalhe (à
direita da linha de etiquetas), com altura fixa e texto alternativo.

**Teste independente**: com os fixtures da Phase 2, `npm run test:e2e` em 360×740. Os itens com
selo mostram só o seu selo no card e no detalhe; os demais não mostram selo; o item com id órfão
aparece sem selo.

### Implementação da História 1

- [X] T011 [US1] Em `src/content/derive.ts`, resolver o selo dos itens em `atribuirSlugs`
  (depende de T004):
  - acrescentar a `ItemComSlug` o campo `seloExibido?: { nome: string; imagem: string }`;
  - montar `seloExibido` com `catalogo.selos.find((s) => s.id === item.selo)`;
  - deixar `undefined` quando `selo` for ausente, `""` ou órfão.
- [X] T012 [P] [US1] Em `tests/unit/derive.test.ts`, testar (depende de T011):
  - o item com id existente recebe `{ nome, imagem }`;
  - ausente, `""` e órfão resultam em `undefined`;
  - renomear o selo no catálogo muda o `nome` resolvido sem alterar o item;
  - trocar a `imagem` do selo muda a imagem resolvida de **todos** os itens que o usam, sem
    alterar nenhum item (SC-005).
- [X] T013 [P] [US1] Criar `src/components/SeloItem.tsx` (research R5/R6):
  - props `{ selo: { nome: string; imagem: string } }`;
  - renderiza `<Picture src={selo.imagem} alt={selo.nome} className="selo" sizes={…} />`;
  - `sizes` é `${Math.round(Math.min(96, 24 * largura / altura))}px`, com proporção lida de
    `manifestoImagens[selo.imagem]`; sem entrada no manifesto, usa `96px`;
  - o componente não é interativo: sem `role`, `tabIndex` ou link.
- [X] T014 [US1] Em `src/components/ItemCard.tsx`, trocar `<TagList etiquetas inline />` por uma
  linha `<span className="card__marcas">` com o `TagList` inline e, depois dele, `<SeloItem>`
  quando houver `item.seloExibido`. Sem etiquetas e sem selo, a linha não é renderizada (FR-005;
  cenário 4 da história 1) (depende de T011 e T013).
- [X] T015 [US1] Em `src/components/ItemDetail.tsx`, envolver `<TagList>` e o `<SeloItem>` em
  `<div className="detalhe__marcas">`, com as etiquetas à esquerda e o selo à direita (FR-006).
  Sem etiquetas e sem selo, nada é renderizado. O aviso legal de álcool continua abaixo da
  descrição, sem mudança (depende de T011 e T013).
- [X] T016 [US1] Em `src/styles/global.css`, criar:
  - `.selo`: `height: 24px; width: auto; max-width: 96px; object-fit: contain; flex: none;
    display: block`;
  - `.card__marcas`: `display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0`.
    O espaço vertical em relação ao nome e à descrição continua vindo do `gap: 4px` de
    `.card__corpo`, como hoje acontece com `.etiquetas` (que tem `margin: 0`). Não acrescente
    margem própria;
  - `.detalhe__marcas`: `display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0`,
    com `.detalhe__marcas .selo { margin-inline-start: auto }`. O espaço vertical vem do
    `gap: 12px` de `.detalhe__corpo`.

  Conferir em 360 px que o preço continua no topo direito do card e que não há rolagem
  horizontal (FR-007). A posição do preço é verificada automaticamente em T018 (depende de T014 e
  T015).
- [X] T017 [P] [US1] Em `tests/unit/components/componentes.test.tsx`, testar (depende de T014 e
  T015):
  - card com selo e sem etiquetas: há um `img` com nome acessível "mix24" dentro de
    `.card__marcas`;
  - card com 2 etiquetas e selo: o selo vem depois das etiquetas na ordem do DOM;
  - card sem selo e sem etiquetas: não há `.card__marcas`;
  - detalhe com "Alcoólico" e selo: a lista "Etiquetas" e o `img` "mix24" estão em
    `.detalhe__marcas` e o aviso legal continua presente;
  - item com selo órfão (fixture "Batata chips"): nenhum `img` de selo.
- [X] T018 [US1] Em `tests/e2e/hospede.spec.ts`, acrescentar (depende de T009 e T016):
  - o botão "Água mineral sem gás" contém `getByRole('img', { name: 'mix24' })`;
  - o botão "Mix de castanhas" contém o `img` "Parceiro Dois" e não contém "mix24";
  - o botão "Batata chips" não contém `img` de selo;
  - no detalhe da "Cerveja long neck", a caixa do `img` "mix24" fica à direita da caixa da
    etiqueta "Alcoólico" (compare `boundingBox().x`) e o aviso legal continua visível;
  - `document.documentElement.scrollWidth <= 360` com a página inteira carregada (SC-003);
  - os dois selos têm a mesma altura renderizada (24 px);
  - o preço não muda de posição por causa do selo (cenário 1 da história 1): no card da "Água
    mineral sem gás", a caixa do preço fica na mesma linha do nome (`boundingBox().y` do preço
    dentro da altura da primeira linha do nome) e acima da caixa do `img` "mix24".
- [X] T019 [P] [US1] Em `tests/e2e/acessibilidade.spec.ts`, garantir que a varredura axe cobre a
  lista com selos e o detalhe aberto da "Cerveja long neck", sem violações (depende de T016).

**Checkpoint**: História 1 funcional e testada só com JSON (sem painel). `npm run build`,
`npm run size` e `npm run test:e2e` passam.

---

## Phase 4: História 2 — Administrador cadastra selos e escolhe o selo de cada item (Prioridade: P1)

**Objetivo**: no painel, cadastrar até 10 selos (nome + imagem, id automático), escolher um selo
ou "Nenhum" em cada item e ver o resultado na pré-visualização antes de publicar.

**Teste independente**: no `npm run cms:local`, cadastrar dois selos e aplicar cada um a um item;
a pré-visualização mostra os selos. Remover um selo deixa o item sem selo e o campo dele avisa;
`npm run validate` continua passando. Os testes de widget e preview cobrem o mesmo
automaticamente.

**Dependência**: a pré-visualização usa os componentes da História 1 (T014–T016). Os widgets e a
config podem ser feitos em paralelo à História 1.

### Implementação da História 2

- [X] T020 [P] [US2] Criar `src/admin/widgets/IdentificadorWidget.tsx` (research R2):
  - classe `IdentificadorControl` (padrão de `IconWidget`) que, em `componentDidMount`, chama
    `onChange` com um novo id quando `value` estiver vazio;
  - o id tem 8 caracteres de `[a-z0-9]`, gerado com `crypto.getRandomValues`;
  - também gera em `componentDidUpdate` se o valor voltar vazio, para o selo não ser salvo sem id
    (risco registrado no plan.md);
  - um valor existente nunca é alterado;
  - mostra o id em texto pequeno, só leitura, com a dica "Gerado automaticamente; liga o selo aos
    itens";
  - `isValid` recusa um valor fora de `PADROES.idSelo` com `MENSAGENS.idSelo`.
- [X] T021 [P] [US2] Criar `src/admin/widgets/SeloWidget.tsx` (research R3):
  - classe `SeloControl` que lê os selos do rascunho em `this.props.getEntry()`
    (`getIn(['data', 'selos'])`, convertendo com `paraObjeto`/`toJS`) **a cada render e no
    `onFocus`**;
  - ignora selos sem `id`;
  - renderiza um `role="radiogroup"` com `aria-label="Selo do item"`: a opção "Nenhum" (grava
    `""`) e uma opção por selo, com miniatura de 24 px de altura (`getAsset(imagem)`) e o nome;
  - setas do teclado e foco seguem o padrão de `IconWidget`;
  - se `value` for um id que não existe, mostra o aviso "Selo removido — escolha outro ou Nenhum"
    e nenhuma opção marcada;
  - sem selos cadastrados, mostra "Cadastre um selo em "Selos", no topo do catálogo".

  Acrescentar `getEntry` e `getAsset` (opcionais) a `PropsWidget` em
  `src/admin/widgets/comum.ts`.
- [X] T022 [US2] Em `src/admin/config.ts`, alterar `camposCatalogo()` (depende de T003):
  - **antes** de `categorias`, o campo `selos`: `widget: 'list'`, `label: 'Selos'`,
    `label_singular: 'selo'`, `summary: '{{fields.nome}}'`, `max: 10`, `collapsed: true`,
    hint "Logotipos de parceiros. Cadastre aqui e escolha o selo em cada item." e os campos:
    - `id` (`widget: 'identificador'`);
    - `campoTexto('nome', 'Nome do selo', 40, { obrigatorio: true, hint: 'Lido por leitores de tela. Ex.: mix24' })`;
    - `campoImagem('imagem', 'Imagem do selo', { logo: true, required: true, hint: 'JPEG, PNG, WebP ou SVG. Use logotipo com fundo próprio ou que funcione sobre o fundo da página.' })`;
  - nos itens, depois de `etiquetas`, o campo `{ name: 'selo', label: 'Selo', widget: 'selo', required: false, default: '' }`;
  - acrescentar "selos" ao `description` da coleção "Catálogo".
- [X] T023 [US2] Em `src/admin/cms.tsx`, registrar `CMS.registerWidget('identificador', comoWidget(IdentificadorControl))`
  e `CMS.registerWidget('selo', comoWidget(SeloControl))` (depende de T020 e T021).
- [X] T024 [US2] Em `src/admin/preview/mesclarConteudo.ts`, fazer `normalizarCatalogo` (research
  R8):
  - normalizar `selos`: manter só entradas com `id`, `nome` e `imagem` em texto (o administrador
    ainda pode estar preenchendo);
  - normalizar `item.selo` com `texto(item.selo)`;
  - não mudar `errosDoRascunho`, que já usa o schema e mostra nome repetido, limite de 10 e id
    repetido.

  (depende de T004)
- [X] T025 [US2] Em `src/admin/preview/PagePreview.tsx`, fazer `trocarMidias` trocar também
  `catalogo.selos[].imagem` pela URL do upload ainda não publicado, com o mesmo `trocar`.
  Verificar que o `seloExibido` derivado usa a imagem trocada: a derivação roda depois da troca
  (depende de T011 e T024).
- [X] T026 [P] [US2] Criar `tests/unit/admin/IdentificadorWidget.test.tsx` (depende de T020):
  - valor vazio chama `onChange` uma vez com um id que segue `PADROES.idSelo`;
  - renderizar de novo com valor vazio (ex.: `rerender` com `value: ''`) gera um id;
  - valor existente não chama `onChange`;
  - `isValid` recusa `"ABC!"`.
- [X] T027 [P] [US2] Criar `tests/unit/admin/SeloWidget.test.tsx` com um `getEntry` falso que
  devolve um `Map` do Immutable ou um objeto com `getIn` (depende de T021):
  - lista "Nenhum" + 2 selos;
  - marca o selo do `value`;
  - clicar em "Nenhum" grava `""`;
  - um `value` órfão mostra "Selo removido";
  - um selo acrescentado ao rascunho aparece no render seguinte;
  - as setas mudam a seleção;
  - sem selos, mostra a orientação de cadastro.
- [X] T028 [P] [US2] Em `tests/unit/admin/config.test.ts`, testar (depende de T022):
  - `selos` vem antes de `categorias`, com `max: 10`;
  - nome do selo com limite de 40;
  - imagem do selo com `PADROES.logo` e limite de 10 MB;
  - o item tem o campo `selo` com `widget: 'selo'`.
- [X] T029 [P] [US2] Em `tests/unit/admin/mesclarConteudo.test.ts` e
  `tests/unit/admin/PagePreview.test.tsx`, testar (depende de T024 e T025):
  - o rascunho com selo recém-enviado (blob) aparece no card da pré-visualização;
  - um selo incompleto (sem imagem) é ignorado na pré-visualização;
  - nome de selo repetido aparece em `errosDoRascunho` com caminho `selos[1].nome`.
- [X] T030 [US2] Em `docs/guia-administrador.md`, acrescentar a seção "Selos de parceiros" (depende
  de T022):
  - cadastrar o selo (nome + imagem, até 10);
  - escolher o selo no item ou "Nenhum";
  - trocar a imagem ou o nome (vale para todos os itens);
  - remover (os itens ficam sem selo e o campo avisa "Selo removido");
  - dica de imagem com fundo próprio.

**Checkpoint**: Histórias 1 e 2 funcionando: o selo é cadastrado e aplicado só pelo painel e a
pré-visualização é fiel à página.

---

## Phase 5: História 3 — Etiquetas adequadas ao catálogo real (Prioridade: P2)

**Objetivo**: cinco etiquetas novas na lista fixa, com rótulo e ícone, no painel, no schema e na
página.

**Teste independente**: aplicar cada etiqueta nova a um item do fixture; o card e o detalhe
mostram rótulo e ícone; o painel lista 10 etiquetas. Não depende das Histórias 1 e 2: só da
Phase 2, por causa dos fixtures.

### Implementação da História 3

- [X] T031 [US3] Em `src/icons/tags.ts`, acrescentar a `ETIQUETA_IDS`, nesta ordem, depois das
  existentes: `'zero-acucar'`, `'com-gas'`, `'cafeina'`, `'proteico'`, `'algumas-unidades'`. Em
  `ETIQUETAS`, usar `{ rotulo: 'Zero açúcar', icone: CandyOff }`,
  `{ rotulo: 'Com gás', icone: Bubbles }`, `{ rotulo: 'Contém cafeína', icone: Coffee }`,
  `{ rotulo: 'Proteico', icone: Dumbbell }` e `{ rotulo: 'Só em algumas unidades', icone: MapPin }`
  (research R7).

  Atualizar o comentário do arquivo: "Etiquetas fixas definidas pelo sistema (FR-004a da 001;
  ampliadas na 002)". `AVISO_ALCOOL` continua exclusivo de `alcoolico` (FR-012).
- [X] T032 [US3] Em `tests/fixtures/content/catalog.json`, cobrir as 5 etiquetas novas em itens
  **visíveis** (depende de T009 e T031):
  - "Refrigerante lata 350 ml" (existente): `"etiquetas": ["zero-acucar", "cafeina"]`;
  - novo item em Bebidas, logo depois do refrigerante: `{ "nome": "Água com gás 500 ml",
    "preco": 6, "etiquetas": ["com-gas", "zero-acucar"], "visivel": true }`;
  - novo item em Bebidas, depois da água com gás: `{ "nome": "Bebida Whey 250 ml",
    "preco": 18, "etiquetas": ["proteico", "algumas-unidades"], "visivel": true }`.

  O "Suco de uva integral" (oculto) fica como está. Ajustar as contagens de itens nos testes
  existentes (`tests/unit/derive.test.ts`, `tests/unit/admin/mesclarConteudo.test.ts`,
  `tests/e2e/hospede.spec.ts`) e rodar `npm test`.
- [X] T033 [P] [US3] Em `tests/unit/schema.test.ts` e `tests/unit/components/componentes.test.tsx`,
  testar (depende de T031 e T032):
  - as 5 novas são aceitas;
  - uma etiqueta repetida continua recusada;
  - cada nova renderiza o rótulo exato e um ícone `aria-hidden`;
  - um item com `zero-acucar` e sem `alcoolico` não mostra aviso legal.
- [X] T034 [P] [US3] Em `tests/unit/admin/config.test.ts`, testar que as opções de `etiquetas`
  têm 10 entradas com os rótulos de `ETIQUETAS` (depende de T031).
- [X] T035 [US3] Em `tests/e2e/hospede.spec.ts`, verificar que (depende de T032):
  - o card do "Refrigerante lata 350 ml" mostra "Zero açúcar" e "Contém cafeína";
  - o detalhe do mesmo item mostra as duas etiquetas e nenhum aviso legal;
  - o card da "Água com gás 500 ml" mostra "Com gás" e o da "Bebida Whey 250 ml" mostra
    "Proteico" e "Só em algumas unidades";
  - a seção Bebidas continua com um único aviso legal (só pela cerveja).
- [X] T036 [US3] Em `docs/guia-administrador.md`, atualizar a lista de etiquetas com uma linha de
  uso para cada nova (ex.: "Só em algumas unidades: itens que não estão em todos os hotéis, como
  Chá Matte Leão e Biscoito Globo, no Rio") (depende de T031).

### Ampliação da História 3 (PR #19): etiqueta "Festivo" e cor principal (FR-010a)

- [X] T041 [US3] Em `src/icons/tags.ts`, fazer duas mudanças (research R7, ampliação):
  - acrescentar `'festivo'` ao fim de `ETIQUETA_IDS`, com
    `{ rotulo: 'Festivo', icone: PartyPopper, cor: 'principal' }`;
  - acrescentar a `DefinicaoEtiqueta` o campo opcional `cor?: 'principal' | 'destaque'` (ausente =
    `destaque`) e definir `cor: 'principal'` em `novo`.
- [X] T042 [US3] Em `src/components/TagBadge.tsx`, acrescentar a classe `etiqueta--principal`
  quando `ETIQUETAS[id].cor === 'principal'`. Em `src/styles/global.css`, criar
  `.etiqueta--principal { background: var(--cor-principal); color: var(--cor-sobre-principal); }`
  logo depois de `.etiqueta`. Não criar token nem regra de contraste nova: `sobre-principal` já é
  validada (depende de T041).
- [X] T043 [US3] Em `src/admin/config.ts`, atualizar a dica da paleta para "Principal: títulos,
  botões e as etiquetas Novo e Festivo. Destaque: demais etiquetas. O sistema confere o
  contraste." (depende de T041).
- [X] T044 [P] [US3] Testes (depende de T042 e T043):
  - `tests/unit/components/componentes.test.tsx`: `festivo` mostra "Festivo"; `novo` e
    `festivo` têm a classe `etiqueta--principal`; `vegano` e `zero-acucar` não têm;
  - `tests/unit/admin/config.test.ts`: 11 opções de etiqueta;
  - `tests/fixtures/content/catalog.json`: `"festivo"` no "Chocolate ao leite 90 g";
  - `tests/e2e/hospede.spec.ts`: no card do "Chocolate ao leite", a cor de fundo calculada de
    "Festivo" é igual à cor principal do fixture (`#1F3A5F` → `rgb(31, 58, 95)`). No card do
    "Bombom", "Novo" também; no "Mix de castanhas", "Vegano" continua na cor de destaque.
- [X] T045 [US3] Atualizar `docs/guia-administrador.md` com a linha da etiqueta *Festivo* e a nota
  de que *Novo* e *Festivo* usam a cor principal, e atualizar o `CLAUDE.md` (de 10 para 11
  etiquetas; cor por etiqueta) (depende de T041).

**Checkpoint**: as três histórias funcionam de forma independente.

---

## Phase 6: Polish e itens transversais

**Objetivo**: gates, desempenho, documentação técnica e validação manual.

- [X] T037 [P] Em `CLAUDE.md`, acrescentar a seção "Decisões técnicas (feature 002 — ver
  `specs/002-selo-etiquetas-itens/plan.md`)", em até 5 linhas:
  - selos em `catalog.json` com id gerado pelo widget `identificador`;
  - o item escolhe pelo widget `selo` via `getEntry()`;
  - id órfão é válido e ignorado;
  - imagem do selo em WebP de 160/320 px, exibida com 24 px de altura.
- [X] T038 Rodar `npm run lint`, `npm run typecheck`, `npm run validate` (com `content/` real, sem
  editá-lo: SC-006), `npm test`, `npm run build`, `npm run size` (≤ 100 KB gzip) e
  `npm run test:e2e`. Registrar os resultados em `specs/002-selo-etiquetas-itens/validacao.md`.
- [X] T039 Executar a "Validação manual no painel" de `specs/002-selo-etiquetas-itens/quickstart.md`
  (passos 1–10, inclusive o cronômetro do SC-001) com `npm run cms:local`. No passo 1, crie
  também um selo, recolha o item da lista antes de salvar e confira no `content/catalog.json`
  salvo que o selo tem `id`. Registrar os resultados
  em `validacao.md` e restaurar `content/` com `git checkout -- content/ public/uploads/` ao
  terminar: o modo local grava direto no disco.
- [X] T040 Rodar `npm run lighthouse`, ou registrar como pendência manual, com selo em todos os
  itens de uma categoria do fixture: desempenho mobile ≥ 90 e LCP < 2,5 s (SC-004). Registrar em
  `validacao.md`, junto com a pendência de testar com leitor de tela real (FR-008).

---

## Dependências e ordem de execução

### Dependências entre fases

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depende do Setup (T009 usa as imagens de T001). **Bloqueia todas as
  histórias.**
- **História 1 (Phase 3)**: depende da Phase 2.
- **História 2 (Phase 4)**: depende da Phase 2. T020–T023 e T026–T028 podem correr junto com a
  História 1. T025 e T029 dependem de T011 e de T014–T016 (a pré-visualização usa os componentes
  da História 1).
- **História 3 (Phase 5)**: depende só da Phase 2 e pode correr em paralelo com as Histórias 1 e 2.
  T032 e T035 tocam os mesmos arquivos de fixture e e2e que T009 e T018: faça em sequência.
- **Polish (Phase 6)**: depois das histórias desejadas.

### Dentro de cada história

- Schema → derivação → componentes → estilos → testes de componente → e2e.
- Widgets e config → registro no CMS → pré-visualização → testes de painel → guia.

### Arquivos compartilhados (evite paralelizar)

- `src/content/schema.ts`: T003 → T004.
- `tests/fixtures/content/catalog.json`: T009 → T032.
- `tests/e2e/hospede.spec.ts`: T018 → T035.
- `tests/unit/schema.test.ts`: T005 → T033.
- `tests/unit/components/componentes.test.tsx`: T017 → T033.
- `tests/unit/admin/config.test.ts`: T028 → T034.
- `docs/guia-administrador.md`: T030 → T036.

---

## Exemplos de paralelismo

### Phase 2 (depois de T004)

```text
Tarefa: "T005 Testes de schema dos selos em tests/unit/schema.test.ts"
Tarefa: "T006 Tipo de mídia 'selo' em src/content/media.ts"
Tarefa: "T010 Atualizar contrato vivo em specs/001-pagina-publica-frigobar/contracts/content-files.md"
```

### História 1

```text
Tarefa: "T012 Testes de derivação do selo em tests/unit/derive.test.ts"
Tarefa: "T013 Componente SeloItem em src/components/SeloItem.tsx"
```

### História 2 (em paralelo com a História 1)

```text
Tarefa: "T020 IdentificadorWidget em src/admin/widgets/IdentificadorWidget.tsx"
Tarefa: "T021 SeloWidget em src/admin/widgets/SeloWidget.tsx"
```

```text
Tarefa: "T026 Testes do IdentificadorWidget"
Tarefa: "T027 Testes do SeloWidget"
Tarefa: "T028 Testes da config do CMS"
```

### História 3 (em paralelo com as Histórias 1 e 2)

```text
Tarefa: "T031 Novas etiquetas em src/icons/tags.ts"
```

---

## Estratégia de implementação

### MVP (História 1)

1. Phase 1 + Phase 2 → o schema aceita selos e os fixtures têm selos.
2. Phase 3 → a página mostra os selos.
3. **Parar e validar**: `npm run test:e2e` e uma olhada no celular. Já dá para publicar selos
   editando o JSON, mas o hotel ainda precisa do painel (História 2) para ter autonomia.

### Entrega incremental

1. Setup + Foundational.
2. História 1 → validar → demonstrar.
3. História 2 → validar no `cms:local` → PR. É o mínimo para o hotel usar sozinho.
4. História 3 → validar → pode ir no mesmo PR ou em um PR separado.
5. Polish → validacao.md preenchido → PR para `main`.

### Observação sobre o PR

A branch `002-selo-etiquetas-itens` saiu de `001-pagina-publica-frigobar`, que ainda não está na
`main`. Faça o PR da 002 depois do merge da 001, ou com a 001 como base.
