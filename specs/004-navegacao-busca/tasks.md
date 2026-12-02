---

description: "Lista de tarefas da feature 004 — Navegação no computador e busca de itens"
---

# Tarefas: Navegação no computador e busca de itens

**Entrada**: documentos de design em `specs/004-navegacao-busca/`

**Pré-requisitos**: plan.md, spec.md, research.md, data-model.md,
contracts/interface-publica.md, quickstart.md

**Testes**: incluídos. A constituição exige testes automatizados para componentes que exibem
conteúdo dinâmico (aqui, o catálogo filtrado, a barra de categorias e a busca). TDD estrito não
é exigido: escreva o teste junto com a implementação ou logo depois, mas antes de marcar a
tarefa como concluída.

**Organização**: tarefas agrupadas por história, para implementar e testar cada uma de forma
independente.

## Formato: `[ID] [P?] [História] Descrição`

- **[P]**: pode rodar em paralelo com as outras [P] da mesma fase (arquivos diferentes), depois
  que as dependências indicadas em "(depende de …)" terminarem.
- **[História]**: US1, US2 ou US3 (histórias de [spec.md](spec.md)).
- Todos os caminhos são relativos à raiz do repositório (projeto único; ver [plan.md](plan.md)).

## Convenções para quem implementar

- Valem as convenções das features 001 a 003:
  - código de domínio e mensagens em português;
  - testes **nunca** leem `content/`: usam `tests/fixtures/`, que tem 3 categorias (Bebidas,
    Snacks, Chocolates) e o item oculto "Suco de uva integral".
- **Windows**: rode o Vitest a partir de `C:\...` (drive em maiúscula).
- Comportamento, nomes acessíveis e exemplos de busca:
  [contracts/interface-publica.md](contracts/interface-publica.md), a referência dos testes.
  Estado e regras: [data-model.md](data-model.md). Decisões: [research.md](research.md) (R1–R13).
- **Nenhuma dependência nova.** Ícones vêm do `lucide-react`, que já é usado.
- **Nenhum arquivo de conteúdo, schema ou config do CMS muda.**
- **Telas largas**: use só a container query `@container pagina (min-width: 720px)`, nunca media
  query de largura (R15 da 001, R1 desta feature). Media query só para o tipo de ponteiro
  (`(hover: hover) and (pointer: fine)`) e para movimento reduzido.
- Cores só pelos tokens do tema já existentes (`--cor-fundo`, `--cor-texto`,
  `--cor-principal`, `--borda` …). Não crie cor nova.
- Sem estilo inline: estados visuais por atributos `data-*` e classes.

---

## Phase 1: Setup (infraestrutura compartilhada)

**Objetivo**: preparar o registro de validação.

- [X] T001 Criar `specs/004-navegacao-busca/validacao.md` com o cabeçalho e as seções vazias
  "Gates automatizados", "Computador (manual)", "Celular (manual)", "Teste com pessoas (SC-003)"
  e "Pendências", no mesmo formato de `specs/003-favicon-titulo-pagina/validacao.md`.

---

## Phase 2: Foundational (pré-requisitos bloqueantes)

**Objetivo**: textos fixos de interface e o novo topo fixo (`BarraTopo`) no lugar do
`nav.atalhos` como elemento fixo, sem mudar nada do que o hóspede vê hoje.

**⚠️ CRÍTICO**: nenhuma história começa antes desta fase.

- [X] T002 [P] Criar `src/components/textos.ts` com os textos de sistema (Princípio III,
  constituição v1.0.1; R12), em constantes exportadas, com um comentário citando a exceção:
  - `CATALOGO_VAZIO = 'No momento não há itens disponíveis. Fale com a recepção.'`, movido de
    `src/components/EmptyState.tsx`, que passa a importá-lo (texto idêntico, sem mudança
    visível);
  - `ROTULO_BUSCA = 'Buscar itens'` (rótulo do campo, nome do `role="search"` e da lupa);
  - `DICA_BUSCA = 'Buscar itens ou categorias'` (placeholder);
  - `LIMPAR_BUSCA = 'Limpar busca'`;
  - `FECHAR_BUSCA = 'Fechar busca'`;
  - `SETA_ANTERIOR = 'Categorias anteriores'`;
  - `SETA_PROXIMA = 'Próximas categorias'`;
  - `VER_TODAS = 'Ver todas as categorias'`;
  - `textoContagem(n: number)`: `'1 item encontrado'` para 1 e `` `${n} itens encontrados` ``
    para os demais;
  - `textoSemResultado(termo: string)`:
    `` `Nenhum item encontrado para “${termo}”. Confira a grafia ou veja todas as categorias.` ``
    (com o termo **como digitado**, sem as pontas em branco).
- [X] T003 [P] Em `src/components/rolagem.ts`: extrair a checagem de
  `prefers-reduced-motion: reduce` de `rolarParaCategoria` para uma função exportada
  `preferirMovimentoReduzido(): boolean`, mantendo a proteção para `window.matchMedia`
  inexistente. `rolarParaCategoria` passa a usá-la, sem mudança de comportamento.
- [X] T004 Criar `src/components/BarraTopo.tsx` (R1):
  - componente `BarraTopo({ buscaAberta, children })` que renderiza
    `<div className="barra-topo" data-busca-aberta={buscaAberta ? 'true' : 'false'}>` com um
    `<div className="barra-topo__conteudo">{children}</div>` dentro;
  - em `src/styles/global.css`, mover `position: sticky; top: 0; z-index: 2; background:
    var(--cor-fundo); border-bottom: 1px solid var(--borda)` de `.atalhos` para `.barra-topo`;
  - `.barra-topo__conteudo` recebe a largura máxima e o recuo lateral que hoje estão em
    `.atalhos__lista`: `max-width: 640px`, `margin-inline: auto`, padding `10px var(--gutter)`,
    `display: flex`, `align-items: center`, `gap: 8px`, e 1200px na container query larga
    (trocar `.atalhos__lista` por `.barra-topo__conteudo` na regra
    `.container, .atalhos__lista` do bloco `@container pagina (min-width: 720px)`);
  - `.atalhos` fica `flex: 1; min-width: 0; position: relative` e `.atalhos__lista` perde
    `max-width`, `margin-inline` e o padding lateral, mantendo `display: flex; gap: 8px;
    overflow-x: auto; scrollbar-width: none`;
  - conferir que `.categoria { scroll-margin-top: 72px }` continua ≥ altura real do topo fixo
    (atalho de 44 px + 20 px de padding + 1 px de borda = 65 px) e ajustar se preciso.
- [X] T005 Em `src/App.tsx` (depende de T004): envolver o `<CategoryNav>` atual com
  `<BarraTopo buscaAberta={false}>`, renderizando o `BarraTopo` só quando
  `categorias.length > 1` (a mesma regra que hoje está dentro do `CategoryNav`). Mover essa
  regra para o `App`: o `CategoryNav` deixa de retornar `null` com uma categoria. Em
  `tests/unit/components/componentes.test.tsx`, trocar o teste
  "não renderiza com uma única categoria" do `CategoryNav` por um teste do `App` com um conteúdo
  de uma categoria só, sem `navigation` "Categorias".
  Em `tests/setup.ts`, simular as APIs que o jsdom não tem e que esta feature usa:
  `Element.prototype.scrollIntoView`, `Element.prototype.scrollBy`,
  `Element.prototype.setPointerCapture`/`releasePointerCapture`/`hasPointerCapture`, todas
  como `vi.fn()` **só quando ausentes** (`if (!('scrollIntoView' in Element.prototype))`).
  Sem isso, o `onFocus` dos atalhos (T008) quebra qualquer teste que foque ou clique num link.

**Checkpoint**: `npm test` e `npm run test:e2e` passam sem mudar nenhum teste além do T005. A
página fica visualmente igual à de antes, no celular (360 px) e no computador (1280 px).

---

## Phase 3: História 1 — Hóspede alcança todas as categorias usando o mouse (Prioridade: P1) 🎯 MVP

**Objetivo**: com mouse, setas nas bordas com categorias escondidas; arrastar rola a barra sem
abrir categoria; esmaecimento na borda cortada em qualquer aparelho; nada muda quando tudo cabe
nem no toque.

**Teste independente**: no Playwright, computador em 420 px sem toque: as setas aparecem, um
clique leva ao fim, um arrasto rola sem navegar. Em 1280 px, nenhuma seta. No celular com toque,
nenhuma seta.

### Implementação da História 1

- [X] T006 [P] [US1] Criar `src/components/useRolagemHorizontal.ts` (R3):
  - `useRolagemHorizontal(ref: RefObject<HTMLElement | null>, dependencia: unknown):
    { antes: boolean; depois: boolean }`;
  - regras do data-model, copiadas literalmente: **`antes` = "`scrollLeft > 1`"** e
    **`depois` = "`scrollLeft + clientWidth < scrollWidth − 1`"**;
  - recalcula:
    - no `scroll` do elemento (listener `{ passive: true }`, agrupado com
      `requestAnimationFrame`, cancelado na limpeza);
    - num `ResizeObserver` sobre o elemento **e sobre cada filho direto** (os `<li>`),
      reobservando quando `dependencia` muda. Proteger com
      `typeof ResizeObserver !== 'undefined'`, que o jsdom não tem. Os filhos precisam ser
      observados porque, quando a fonte do tema carrega (`font-display: swap`), os atalhos
      mudam de largura sem mudar a largura da lista (análise U1). A medição é feita **dentro
      do callback** do observer, que também entrega a primeira medição; só sem
      `ResizeObserver` se mede na montagem;
    - quando `dependencia` muda (efeito com `[dependencia]`);
    - *(ajuste da implementação, research R3: `document.fonts.ready` foi retirado porque
      resolve antes de a fonte chegar; medir na montagem e num rAF posterior forçava layout
      síncrono no carregamento)*;
  - só chama `setState` quando o valor muda, para não renderizar a cada evento de rolagem.
- [X] T007 [P] [US1] Criar `src/components/useArrastarParaRolar.ts` (R5):
  - `useArrastarParaRolar(ref: RefObject<HTMLElement | null>): { arrastando: boolean }`, com
    listeners nativos registrados num `useEffect` sobre `ref.current` e removidos na limpeza;
  - constante exportada `LIMITE_ARRASTO_PX = 6`;
  - `pointerdown`: só com `pointerType === 'mouse'` e `button === 0`. Zera
    `cancelarProximoClique` (data-model: "Volta a `false` no próximo `pointerdown`") e guarda
    `x` inicial e `scrollLeft` inicial. **Não** captura o ponteiro ainda;
  - `pointermove`: com um `pointerdown` válido em andamento, ao passar de `LIMITE_ARRASTO_PX`
    de deslocamento horizontal absoluto, entra em arrasto (`arrastando = true` e
    `setPointerCapture(pointerId)`). Daí em diante, `scrollLeft = inicial − (x − xInicial)`;
  - `pointerup`, `pointercancel` e `lostpointercapture`: se estava arrastando, marca
    `cancelarProximoClique = true` e encerra o arrasto. Em qualquer caso, limpa o
    `pointerdown` em andamento;
  - `click` em **fase de captura** no elemento: se `cancelarProximoClique`, chama
    `preventDefault()` e `stopPropagation()` e zera a marca;
  - `dragstart` no elemento: `preventDefault()`, para o navegador não arrastar o link.
- [X] T008 [US1] Em `src/components/CategoryNav.tsx` (depende de T002, T003, T006, T007):
  - `ref` na `<ul className="atalhos__lista">`. Usar
    `const { antes, depois } = useRolagemHorizontal(ref, categorias)` e
    `const { arrastando } = useArrastarParaRolar(ref)`;
  - `<nav className="atalhos" aria-label="Categorias">` ganha
    `data-antes`/`data-depois`/`data-arrastando` com `'true'`/`'false'`;
  - antes e depois da `<ul>`, dois
    `<button type="button" tabIndex={-1} className="atalhos__seta atalhos__seta--antes|--depois"
    aria-label={SETA_ANTERIOR|SETA_PROXIMA}>` com `<ChevronLeft|ChevronRight aria-hidden
    size={20} />`, sempre no DOM (a visibilidade é do CSS);
  - o clique na seta chama
    `lista.scrollBy({ left: ±(lista.clientWidth − 96), behavior: preferirMovimentoReduzido() ?
    'auto' : 'smooth' })`;
  - cada `<a className="atalhos__link">` ganha `draggable={false}` e
    `onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })}`;
  - o `aoClicar` atual (`rolarParaCategoria` + `replaceState`) não muda.
- [X] T009 [US1] Em `src/styles/global.css` (depende de T008), na seção "Atalhos de categoria"
  (contrato §5):
  - `.atalhos__lista`: `scroll-padding-inline: 48px` e **nenhum** `scroll-behavior`;
  - esmaecimento em qualquer dispositivo, com faixas `.atalhos::before` (esquerda) e
    `.atalhos::after` (direita):
    - 32 px de largura, `pointer-events: none`;
    - gradiente de `var(--cor-fundo)` para transparente;
    - `opacity: 0` por padrão; `opacity: 1` com `.atalhos[data-antes='true']::before` e
      `.atalhos[data-depois='true']::after`;
    - transição curta, desligada com movimento reduzido;
    - *(ajuste da implementação, research R3: substitui a `mask-image` na lista, que obrigava
      a repintar a lista)*;
  - `.atalhos__seta`: `display: none` por padrão, `position: absolute`, `top: 50%`,
    `translate: 0 -50%`, 44×44 px, `border-radius: 999px`, fundo `var(--cor-fundo)`, borda
    `var(--borda)`, cor `var(--cor-principal)`, `cursor: pointer`, foco visível igual ao dos
    atalhos; `--antes` em `left: 0` e `--depois` em `right: 0`;
  - só dentro de `@media (hover: hover) and (pointer: fine)`:
    - `.atalhos[data-antes='true'] .atalhos__seta--antes` e
      `.atalhos[data-depois='true'] .atalhos__seta--depois` com `display: inline-flex`
      (centralizado);
    - `.atalhos[data-antes='true'] .atalhos__lista` e
      `.atalhos[data-depois='true'] .atalhos__lista` com `cursor: grab`;
    - `.atalhos[data-arrastando='true'] .atalhos__lista { cursor: grabbing; user-select: none }`.
- [X] T010 [P] [US1] Criar `tests/unit/components/navegacao-busca.test.tsx` com o bloco
  `describe('CategoryNav — setas e arrasto')`, sobre as categorias das fixtures (mesmo preparo
  do `componentes.test.tsx`). Simule `scrollWidth`/`clientWidth`/`scrollLeft` da lista com
  `Object.defineProperty` e dispare `scroll` para recalcular. Os atributos são conferidos no
  `navigation` "Categorias" (depende de T008):
  - sem overflow (`scrollWidth = clientWidth = 300`): `data-antes="false"` e
    `data-depois="false"`;
  - no início com overflow (600/300/0): só `data-depois="true"`;
  - no meio (600/300/150): os dois `"true"`;
  - no fim (600/300/300): só `data-antes="true"`;
  - tolerância: `scrollLeft = 299.5` conta como fim;
  - os dois botões têm os nomes do contrato e `tabIndex = -1`;
  - clique na seta "Próximas categorias" chama `scrollBy` com `left` positivo, e "anteriores"
    com `left` negativo (`scrollBy` simulado com `vi.fn()`);
  - arrasto com mouse: `pointerdown` (`pointerType: 'mouse'`, `button: 0`, `clientX: 200`) +
    `pointermove` (`clientX: 150`) + `pointerup` + `click` no link. O `click` não chama
    `rolarParaCategoria` nem muda `location.hash`, e `scrollLeft` vira `inicial + 50`.
    Simule `setPointerCapture` no protótipo se o jsdom não tiver;
  - movimento de 3 px seguido de `click`: navega normalmente;
  - depois de um arrasto, um novo `pointerdown` (sem `click` entre eles) seguido de um clique
    simples navega normalmente;
  - `pointerType: 'touch'` não rola nem cancela clique.
- [X] T011 [US1] E2E em `tests/e2e/computador.spec.ts` (depende de T008, T009). Novo `describe`
  "barra de categorias com mouse":
  - em 1280 px, os dois botões de seta não estão visíveis e a lista não tem máscara
    (`data-antes`/`data-depois` = `false`);
  - com `page.setViewportSize({ width: 420, height: 800 })`:
    - "Próximas categorias" visível e "Categorias anteriores" oculta;
    - um clique na direita, aguardando a rolagem, deixa só "Categorias anteriores" visível;
    - um clique no link "Chocolates" leva a `#cat/chocolates`;
    - de volta ao início (seta esquerda), arrastar com `page.mouse` de `x` sobre o link
      "Snacks" até 120 px à esquerda (`down`, `move` com `steps: 10`, `up`) aumenta o
      `scrollLeft` da lista e a URL **não** termina em `#cat/snacks`.
- [X] T012 [US1] E2E em `tests/e2e/hospede.spec.ts` (celular 360 com toque) (depende de T009):
  os dois botões de seta nunca estão visíveis, nem antes nem depois de rolar a lista até o fim
  com `evaluate(el => el.scrollLeft = el.scrollWidth)`.

**Checkpoint**: História 1 completa e entregável sozinha. No computador, todas as categorias são
alcançáveis com o mouse; no celular, nada mudou além do esmaecimento.

---

## Phase 4: História 2 — Hóspede encontra um item digitando o nome (Prioridade: P1)

**Objetivo**: campo de busca no topo fixo (lupa no celular, sempre aberto no computador);
resultados filtrados a cada tecla, agrupados por categoria; contagem, anúncio, sem resultado,
limpar, Esc, voltar; detalhe abre e fecha mantendo a busca; termo fora da URL.

**Teste independente**: no celular 360, a lupa abre o campo focado, "agua" mostra só as duas
águas, abrir e fechar um item mantém os resultados, voltar restaura o catálogo, e a URL nunca
contém o termo.

### Implementação da História 2

- [X] T013 [P] [US2] Em `src/content/derive.ts`: extrair de `slugificar` a função exportada
  `semAcentos(texto: string): string` (`normalize('NFD')` + remoção da mesma faixa de marcas de
  acento). `slugificar` passa a usá-la, sem mudança de resultado (os testes de `derive` existentes
  continuam passando).
- [X] T014 [US2] Criar `src/content/busca.ts` (R6, depende de T013), só funções puras, sem
  React:
  - `normalizarParaBusca(texto: string): string`, nos passos do data-model: `semAcentos` →
    minúsculas → tudo o que não é `a-z`/`0-9` vira espaço → junta espaços e tira os das pontas;
  - `termosDaBusca(consulta: string): string[]`: normaliza e divide por espaço; vazio ou só
    espaços → `[]`;
  - `criarIndiceBusca(categorias: CategoriaComSlug[]): Map<string, string>`, de `slug` do item
    para o texto normalizado de nome + descrição + rótulos de `ETIQUETAS[id].rotulo` (de
    `src/icons/tags.ts`) + nome da categoria. Só recebe categorias já exibidas
    (`categoriasExibidas`), então itens ocultos nunca entram. **Preço e selo ficam fora**;
  - `filtrarCatalogo(categorias, indice, termos): { categorias: CategoriaComSlug[]; total:
    number }`. Com `termos.length === 0`, devolve as categorias sem alteração e o total de
    itens. Caso contrário, mantém os itens com `termos.every((t) => texto.includes(t))` e as
    categorias com pelo menos um item, ambos na ordem original, criando objetos novos de
    categoria (não muta a entrada).
  - **Atenção**: `ETIQUETAS` importa ícones do `lucide-react`. Confira que o bundle não cresce
    além do esperado (T029); se crescer, crie em `src/icons/tags.ts` um mapa só de rótulos sem
    ícones e use-o aqui.
- [X] T015 [P] [US2] Criar `tests/unit/busca.test.ts` (depende de T014), sobre as fixtures:
  - `normalizarParaBusca`: "Coca-Cola" → "coca cola", "1,5l" → "1 5l", "Açúcar" → "acucar",
    "  ÁGUA  com   gás " → "agua com gas";
  - `termosDaBusca('   ')` → `[]`;
  - **toda** a tabela da seção 2 do contrato, conferindo nomes de itens e categorias
    resultantes, com `it.each`;
  - o índice não tem o slug de "Suco de uva integral";
  - "14" não encontra "Cerveja long neck" (preço 14,50 fora do índice); "mix24" e "parceiro"
    (nomes dos selos das fixtures) não encontram nenhum item;
  - `filtrarCatalogo` não muta as categorias de entrada;
  - desempenho (SC-005, análise E1):
    - gerar 200 itens sintéticos em 10 categorias, com nomes e descrições variados e acentuados;
    - medir com `performance.now()` a média de 50 execuções de `filtrarCatalogo` para "agua",
      "coca zero" e "xyz";
    - cada média abaixo de **20 ms**, uma folga de 10× sobre os 0,2 s do SC-005 para o CI
      lento;
    - `criarIndiceBusca` dos 200 itens abaixo de 50 ms.
- [X] T016 [P] [US2] Criar `src/components/ResultadoBusca.tsx` (depende de T002), com dois
  componentes:
  - `ContagemBusca({ total, consulta })`:
    - parágrafo visível `className="busca-contagem"` com `textoContagem(total)` quando
      `total > 0`;
    - região `<p role="status" className="sr-only">` (classe que já existe em
      `src/styles/global.css`) que recebe, **700 ms depois da última mudança** de `consulta`
      (`setTimeout` limpo a cada mudança e na desmontagem), `textoContagem(total)` ou
      `textoSemResultado(consulta.trim())`, e fica vazia com consulta vazia.
  - `SemResultados({ consulta, onLimpar })`: `<div className="vazio">` com
    `textoSemResultado(consulta.trim())` e
    `<button type="button" onClick={onLimpar}>{VER_TODAS}</button>` com área de 44 px.
- [X] T017 [US2] Criar `src/components/Busca.tsx` (R10, contrato §1 e §3; depende de T002):
  - props `{ consulta, onConsulta(valor), aberta, onAbrir(), onFechar() }` e `ref` encaminhada
    ao `<input>` (React 19: `ref` como prop);
  - estrutura:
    - `<button className="busca__abrir" aria-label={ROTULO_BUSCA}>` com `<Search>`, que chama
      `onAbrir`;
    - `<form role="search" aria-label={ROTULO_BUSCA} className="busca">` contendo
      `<button className="busca__fechar" aria-label={FECHAR_BUSCA}>` (`<ArrowLeft>`), o
      `<input type="search" aria-label={ROTULO_BUSCA} placeholder={DICA_BUSCA}
      enterKeyHint="search" autoComplete="off">` controlado e, só com `consulta !== ''`,
      `<button className="busca__limpar" aria-label={LIMPAR_BUSCA}>` (`<X>`);
  - `onSubmit`: `preventDefault()` e `input.blur()`;
  - `onKeyDown` no input:
    - Esc com texto → `onConsulta('')` e mantém o foco;
    - Esc com campo vazio → `onFechar()`;
    - nos dois casos, `preventDefault()`;
  - limpar → `onConsulta('')` e `input.focus()`;
  - fechar → `onFechar()`.
- [X] T018 [US2] Em `src/App.tsx` (depende de T005, T014, T016, T017):
  - estado `consulta` (`''`) e `buscaAberta` (`false`), `ref` do campo;
  - `indice = useMemo(() => criarIndiceBusca(categorias), [categorias])`,
    `termos = termosDaBusca(consulta)` e
    `resultado = useMemo(() => filtrarCatalogo(categorias, indice, termos), …)`;
  - `buscaAtiva = termos.length > 0`;
  - `BarraTopo` renderizado quando há **pelo menos um item visível**
    (`categorias.length > 0`, porque `categoriasExibidas` já descarta categorias vazias), com
    `buscaAberta`. Dentro dele:
    - `<Busca>`;
    - `<CategoryNav categorias={resultado.categorias}>` só quando `categorias.length > 1`, a
      regra da 001 sobre o catálogo completo (R11);
  - `abrirBusca`: `flushSync(() => setBuscaAberta(true))` e depois `campo.focus()` (R10);
  - `fecharBusca`: `setConsulta('')`, `setBuscaAberta(false)` e foco na lupa
    (`.busca__abrir`) no próximo quadro;
  - `limparBusca` (usado por `SemResultados`): `setConsulta('')` e foco no campo;
  - `<main>`:
    - catálogo vazio → `EmptyState` (sem mudança);
    - busca ativa com `total === 0` → `SemResultados`;
    - senão, `resultado.categorias.map(CategorySection)`;
    - `ContagemBusca` no início do `<main>` quando há catálogo;
  - rolagem ao buscar (R9): `useEffect` sobre `consulta`. Se
    `main.getBoundingClientRect().top < alturaDoTopoFixo` (medida do `.barra-topo`), chama
    `window.scrollBy({ top: main.getBoundingClientRect().top - alturaDoTopoFixo, behavior:
    'auto' })`. Não roda na montagem nem no `modoPreview` com consulta vazia;
  - a consulta **não** vai para URL, `history` nem `localStorage` (FR-022). `useItemAberto` e o
    efeito de `#cat/…` não mudam.
- [X] T019 [US2] Em `src/styles/global.css` (depende de T017, T018), seção nova
  "Busca":
  - `.busca` como `flex`, alinhado ao centro, `gap: 4px`;
  - input com `min-height: 44px`, `font-size: 16px` (no mínimo 1rem; evita zoom no iOS),
    borda `var(--borda)`, `border-radius: 999px`, padding com espaço para o botão limpar, cores
    `var(--cor-texto)`/`var(--cor-fundo)`, foco visível com `var(--cor-principal)`;
  - `input[type='search']::-webkit-search-cancel-button { appearance: none; }`;
  - `.busca__abrir`, `.busca__fechar` e `.busca__limpar` com 44×44 px, sem fundo, cor
    `var(--cor-principal)`;
  - `.busca-contagem` discreta acima da primeira categoria;
  - **os dois modos ficam em container queries excludentes**. Container query não soma
    especificidade: uma regra do modo estreito fora dela, como
    `.barra-topo[data-busca-aberta='false'] .busca` (0,3,0), venceria a `.busca` do modo largo
    (0,1,0) e esconderia o campo no computador (análise F1):
    - modo estreito, **dentro de `@container pagina (max-width: 719.98px)`**:
      - `.barra-topo[data-busca-aberta='false'] .busca { display: none }`;
      - `.barra-topo[data-busca-aberta='true'] .busca__abrir,
        .barra-topo[data-busca-aberta='true'] .atalhos { display: none }`;
      - `.barra-topo[data-busca-aberta='true'] .busca { flex: 1 }`;
    - modo largo, dentro de `@container pagina (min-width: 720px)`:
      - `.busca__abrir` e `.busca__fechar` com `display: none`;
      - `.busca { display: flex; flex: 0 0 18rem }`;
      - `.atalhos` visível;
      - nenhuma regra de nenhum modo depende de `data-busca-aberta` fora da sua container
        query;
  - conferir em 360 px que o topo fixo continua com a mesma altura nos dois estados e sem
    rolagem horizontal da página.
- [X] T020 [P] [US2] Em `tests/unit/components/navegacao-busca.test.tsx` (depende de T018),
  `describe('Busca')` e `describe('App com busca')`, renderizando `App` com
  `conteudoPublicado` e `modoPreview`:
  - existe um `search` "Buscar itens" com `searchbox` "Buscar itens";
  - digitar "agua" (`userEvent`) deixa só as duas águas, sob "Bebidas", e mostra
    "2 itens encontrados";
  - digitar "cerveja" mostra "1 item encontrado";
  - "xyz" mostra a mensagem sem resultado com “xyz” e o botão "Ver todas as categorias". O
    clique nele restaura as 3 categorias e foca o campo;
  - Esc com texto limpa e mantém o foco; Esc com o campo vazio chama o fechamento (o
    `data-busca-aberta` do `.barra-topo` volta a `false`);
  - o botão "Limpar busca" só existe com texto, limpa e foca o campo;
  - o submit (Enter) não muda `location.href`;
  - a região `role="status"` só recebe "2 itens encontrados" depois de 700 ms (com
    `vi.useFakeTimers()`);
  - durante a busca, `location.hash` e `location.search` não contêm o termo;
  - catálogo de uma categoria só: o campo de busca existe e o `navigation` "Categorias" não;
  - abrir "Água com gás 500 ml" nos resultados e fechar: o termo continua no campo e o card
    recebe o foco de volta.
- [X] T021 [US2] E2E em `tests/e2e/hospede.spec.ts` (celular 360) (depende de T019), novo
  `describe` "busca":
  - o campo não está visível e a lupa "Buscar itens" está;
  - tocar na lupa deixa o campo visível e focado (`toBeFocused`) e esconde a barra
    "Categorias";
  - digitar "agua" deixa 2 cards visíveis e "2 itens encontrados";
  - tocar em "Água com gás 500 ml" abre o detalhe; Esc fecha; os 2 cards e o termo continuam;
  - "Fechar busca" mostra de novo a barra e as 3 categorias;
  - em nenhum momento a URL contém "agua";
  - com a página rolada até o rodapé, abrir a lupa e digitar "castanha" deixa o primeiro
    resultado no viewport (R9).
- [X] T022 [US2] E2E em `tests/e2e/computador.spec.ts` (1280) (depende de T019): o campo está
  visível sem tocar na lupa, a lupa e "Fechar busca" não estão visíveis, e o campo fica na mesma
  linha da barra de categorias (mesmo `y` aproximado das caixas). Digitar "agua" mostra 2 cards.
  Regressão da análise F1, num teste separado:
  - com `setViewportSize({ width: 420, height: 800 })`, tocar na lupa (busca aberta);
  - voltar para 1280 px;
  - o campo **e** a barra "Categorias" continuam visíveis;
  - fechar a busca em 420 px e voltar a 1280 px: o campo continua visível.

**Checkpoint**: Histórias 1 e 2 completas. O hóspede alcança as categorias com mouse e encontra
itens pelo nome, no celular e no computador.

---

## Phase 5: História 3 — Hóspede busca pelo nome da categoria (Prioridade: P2)

**Objetivo**: buscar pelo nome da categoria traz todos os itens dela, e a barra de categorias,
no computador, mostra só as categorias com resultado.

**Teste independente**: "snack" traz os 2 itens de Snacks; "castanha" mostra 2 categorias, e a
barra do computador lista só essas 2. Clicar numa delas rola até ela, sem limpar a busca.

> A correspondência por nome de categoria já vem do índice da T014 (o nome da categoria faz
> parte do texto de cada item). Esta fase garante o comportamento com testes e completa a barra
> filtrada.

### Implementação da História 3

- [X] T023 [US3] Em `src/components/CategoryNav.tsx` e `src/App.tsx` (depende de T018):
  - confirmar que o `CategoryNav` recebe `resultado.categorias` e que a presença da barra não
    muda enquanto se digita: com catálogo de mais de uma categoria, a barra continua renderizada
    mesmo com 1 ou 0 categorias no resultado (R11);
  - com 0 categorias, a `<ul>` fica vazia, sem setas (`data-antes`/`data-depois` = `false`,
    porque a dependência `categorias` recalcula o estado da T006);
  - clicar num atalho durante a busca usa o `aoClicar` atual e **não** limpa a busca.
- [X] T024 [P] [US3] Em `tests/unit/components/navegacao-busca.test.tsx` (depende de T023),
  `describe('busca por categoria')`:
  - "snack" mostra os 2 itens sob "Snacks";
  - "late" mostra os 3 itens sob "Chocolates";
  - "castanha" mostra "Mix de castanhas 50 g" sob "Snacks" e "Chocolate 70% cacau 80 g" sob
    "Chocolates", nessa ordem;
  - com "castanha", o `navigation` "Categorias" tem só os links `#cat/snacks` e
    `#cat/chocolates`;
  - com "xyz", o `navigation` continua no DOM, sem links;
  - clicar no link "Chocolates" durante a busca mantém o termo no campo.
- [X] T025 [US3] E2E em `tests/e2e/computador.spec.ts` (depende de T023): digitar "castanha"
  deixa a barra com 2 links ("Snacks" e "Chocolates") e 2 cards. Clicar em "Chocolates" deixa
  a seção `cat/chocolates` no viewport e o campo ainda com "castanha".

**Checkpoint**: todas as histórias completas.

---

## Phase 6: Polish e itens transversais

- [X] T026 [P] Em `tests/e2e/acessibilidade.spec.ts`: dois testes novos de axe (mesmas `TAGS`),
  um com "agua" digitado no campo e outro com "xyz" (estado sem resultado). Sem violações.
- [X] T027 [P] Em `docs/guia-administrador.md`: seção curta "Busca na página". Explicar que o
  hóspede pode buscar por nome, descrição, etiquetas e nome da categoria, e que nomes e
  descrições claros ajudam a busca. Preço e selo não entram. Não há nada a configurar.
- [X] T028 [P] Em `CLAUDE.md`: seção "Decisões técnicas (feature 004 — ver
  `specs/004-navegacao-busca/plan.md`)" com:
  - busca em `src/content/busca.ts` (funções puras, índice com nome + descrição + rótulos de
    etiqueta + categoria; cada palavra como trecho; sem acento, caixa e pontuação);
  - topo fixo `BarraTopo` com modos estreito/largo **só por container query**;
  - setas só com `(hover: hover) and (pointer: fine)`;
  - arrasto com Pointer Events, limite de 6 px e clique cancelado em captura;
  - lista **sem** `scroll-behavior` no CSS;
  - textos fixos de interface em `src/components/textos.ts`;
  - termo fora da URL.
- [X] T029 Gates (depende de todas as anteriores): `npm run lint`, `npm run typecheck`,
  `npm run validate`, `npm test`, `npm run build`, `npm run size` (JS da página pública
  ≤ 100 KB gzip; antes: 85,1 KB; registrar o novo valor e o acréscimo) e `npm run test:e2e`.
  Registrar os resultados em "Gates automatizados" de `specs/004-navegacao-busca/validacao.md`.
- [X] T030 Validação manual do [quickstart.md](quickstart.md) §4, com o conteúdo real (8
  categorias):
  - computador em 1024 e 1280 px (SC-001), conferindo também que as setas estão certas depois
    de recarregar sem cache, quando a fonte do tema chega depois do primeiro desenho (U1);
  - resposta da busca a cada tecla no celular real, sem atraso perceptível (SC-005);
  - 10 arrastos e 10 cliques (SC-002);
  - teclado;
  - movimento reduzido;
  - celular real iPhone e Android (SC-007, teclado abrindo na lupa);
  - exemplos da spec;
  - preview do CMS;
  - Lighthouse (SC-006).

  Registrar em `specs/004-navegacao-busca/validacao.md`. O que depender de aparelho real ou de
  pessoas (SC-003) e não puder ser feito agora vai para "Pendências".

---

## Dependências e ordem de execução

### Dependências entre fases

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depois do Setup. **Bloqueia todas as histórias** (o `BarraTopo`
  e os textos são usados pelas três).
- **História 1 (Phase 3)**: depois da Phase 2. Independente das Histórias 2 e 3.
- **História 2 (Phase 4)**: depois da Phase 2. Independente da História 1. Tocam arquivos em
  comum (`global.css`, `CategoryNav` só na US1), então, sem paralelismo de equipe, faça a US1
  antes.
- **História 3 (Phase 5)**: depende da História 2 (índice e filtro). A barra filtrada só tem
  setas se a História 1 estiver pronta, mas funciona sem elas.
- **Polish (Phase 6)**: depois das histórias desejadas.

### Dentro de cada história

- Hooks e funções puras antes dos componentes; componentes antes do CSS; testes unitários junto
  com a implementação; e2e por último.
- `src/styles/global.css` é tocado por T004, T009 e T019: **não** os rode em paralelo.
- `src/App.tsx` é tocado por T005, T018 e T023, em sequência.
- `tests/unit/components/navegacao-busca.test.tsx` é criado na T010 e ampliado na T020 e na
  T024. Se a US2 começar antes da US1, crie o arquivo na T020.

---

## Exemplos de paralelismo

### Phase 2

```text
T002 src/components/textos.ts
T003 src/components/rolagem.ts
# depois: T004 → T005 (mesmo fluxo: BarraTopo, CSS, App)
```

### História 1

```text
T006 src/components/useRolagemHorizontal.ts
T007 src/components/useArrastarParaRolar.ts
# depois: T008 (CategoryNav) → T009 (CSS) → T010 (unit), T011 e T012 (e2e)
```

### História 2

```text
T013 src/content/derive.ts  → T014 src/content/busca.ts → T015 tests/unit/busca.test.ts
T016 src/components/ResultadoBusca.tsx   (em paralelo com T013–T015)
T017 src/components/Busca.tsx            (em paralelo com T013–T016)
# depois: T018 (App) → T019 (CSS) → T020 (unit), T021 e T022 (e2e)
```

### Polish

```text
T026 tests/e2e/acessibilidade.spec.ts
T027 docs/guia-administrador.md
T028 CLAUDE.md
```

---

## Estratégia de implementação

### MVP (História 1)

1. Phase 1 e Phase 2: topo fixo novo, visualmente igual.
2. Phase 3 (História 1): setas, arrasto e esmaecimento. Já corrige o defeito relatado
   (categorias cortadas no computador).
3. **Parar e validar**: e2e do computador em 420 px e conferência com o conteúdo real em 1024 px.

### Entrega incremental

1. Setup + Foundational.
2. História 1: barra navegável com mouse.
3. História 2: busca por item, com lupa no celular e campo no computador.
4. História 3: busca por categoria e barra filtrada.
5. Polish: acessibilidade, documentação, `CLAUDE.md`, gates e validação.

### Observação sobre o PR

As histórias mexem nos mesmos arquivos (`App.tsx`, `CategoryNav.tsx`, `global.css`). Entregue
tudo num único PR para a `main`, com commits por fase.
