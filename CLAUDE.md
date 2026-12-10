# CLAUDE.md

Página estática (React + TypeScript + Vite) acessada por QR code nos quartos da Andrade Hotéis,
apresentando o frigobar. Publicada gratuitamente no GitHub Pages. Conteúdo e visual (textos,
cores, ícones, fotos) são editáveis por administradores.

## Regras do projeto

- **Spec-Driven Development com Spec Kit.** Leia [.specify/memory/constitution.md](.specify/memory/constitution.md)
  antes de qualquer trabalho; ela prevalece sobre estas notas.
- Não escreva código de aplicação sem spec + plano + tarefas em `specs/NNN-slug/`. Se o pedido
  for uma feature nova, sugira `/speckit-specify` em vez de implementar direto.
- Specs, planos, tarefas, mensagens de commit e documentação em **português do Brasil**.
- Conteúdo exibido ao hóspede nunca fica fixado em componente — sempre vem dos arquivos de
  conteúdo/tema validados por schema.
- Custo zero: nada de serviço pago ou backend próprio.

## Fluxo

`/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze`
→ `/speckit-implement` → PR para `main`.

- Uma branch por feature (`NNN-slug`), criada automaticamente pelo `/speckit-specify` (extensão git).
- Scripts do Spec Kit são PowerShell (`.specify/scripts/powershell/`).

## Pendências conhecidas

- Subdomínio definido: `menu.andradehoteis.com.br` (DNS na KingHost). Ainda falta apontar o
  CNAME para `sura-team.github.io` (hoje aponta para a hospedagem da KingHost), configurar o
  domínio no GitHub Pages e só então mudar `PAGES_BASE_PATH` para `/`. Até lá, o build continua
  suportando `/frigobar/` (github.io) e a raiz por configuração. Passo a passo em
  `docs/configuracao-cms.md`.

## Decisões técnicas (feature 001 — ver `specs/001-pagina-publica-frigobar/plan.md`)

- React **19** (o Decap CMS exige React 19 desde a 3.7.0; mesmo React no site e no preview do
  CMS), TypeScript, Vite 7, Node 24 LTS.
- O Zod não vai para o navegador da página pública: o plugin `scripts/vite-plugin-conteudo.ts`
  valida e normaliza o conteúdo no build (módulo `virtual:conteudo`).
- Conteúdo em `content/*.json`, schema Zod em `src/content/schema.ts`. Mudou o formato?
  Atualize juntos schema, `src/admin/config.ts` e `contracts/content-files.md`.
- Edição: Decap CMS em `/admin/` com `editorial_workflow` (rascunho = PR); login GitHub via
  Cloudflare Worker OAuth. Preview do CMS usa os mesmos componentes da página pública.
- Mídia com caminhos relativos (`uploads/...`) por causa do base path configurável.
- Regras de formato (extensões, telefone, e-mail, ramal) ficam em `PADROES` no schema e são
  importadas pela config do CMS: não duplique regex.
- Testes nunca leem `content/` (editado pelo hotel): usam `tests/fixtures/` via
  `FRIGOBAR_CONTENT_DIR` / `FRIGOBAR_UPLOADS_DIR`. O CI tem caminho rápido para PRs só de conteúdo.
- CSP só na página pública e só no build (`scripts/vite-plugin-csp.ts`). JS da página pública
  ≤ 100 KB gzip (`npm run size`).
- Resultados de validação e pendências manuais: `specs/001-pagina-publica-frigobar/validacao.md`.
- Windows: rode o Vitest a partir de `C:\...` (drive em maiúscula). Com `c:\...` o Vitest carrega
  duas cópias de si mesmo e todo arquivo falha com "failed to find the current suite".

## Decisões técnicas (feature 002 — ver `specs/002-selo-etiquetas-itens/plan.md`)

- Selos ficam em `catalog.json` (`selos[]`, até 10) com `id` gerado pelo widget `identificador`.
  O item guarda só o `id`, escolhido pelo widget `selo`, que lê o rascunho via `getEntry()`.
- Um `selo` órfão (selo removido) é válido e ignorado na exibição; o build não falha.
- Imagem do selo: WebP 160/320 px no build, exibida com 24 px de altura (até 96 px de largura).
- Etiquetas continuam fixas em `src/icons/tags.ts` (11 desde a 002); só `alcoolico` gera aviso.
  A cor vem do registro (`cor: 'principal'` em `novo` e `festivo`; padrão `destaque`), com os
  tokens já validados por contraste: não crie cor nova para etiqueta.

## Decisões técnicas (feature 003 — ver `specs/003-favicon-titulo-pagina/plan.md`)

- `tituloPagina` e `iconePagina` são opcionais no `site.json`. Título vazio =
  "Frigobar · {nomeHotel}". Sem ícone, a página não declara nenhuma tag de ícone.
- O `<head>` (título, ícones, descrição, theme-color, preload) é montado no build pelo
  `scripts/vite-plugin-conteudo.ts`, numa passada só sobre os marcadores do `index.html`. HTML
  sem marcador (painel, QR code) volta intacto.
- `scripts/icones-pagina.ts` gera 3 PNG (32/192 transparentes, 180 com `cores.fundo` para o
  iPhone) e o `optimize-images.ts` grava `src/generated/icones-pagina.json`, que só o plugin lê
  (fora do bundle). O SVG enviado nunca é publicado.

## Decisões técnicas (feature 004 — ver `specs/004-navegacao-busca/plan.md`)

- Texto de sistema (rótulos de interface, mensagens de estado) pode ficar no código só em
  `src/components/textos.ts` (constituição v1.0.1, Princípio III). O aviso de álcool continua em
  `src/icons/tags.ts`.
- Busca em `src/content/busca.ts` (funções puras): índice com nome + descrição + rótulos das
  etiquetas + nome da categoria; cada palavra precisa ser trecho do texto; sem acento, caixa e
  pontuação. Preço e selo ficam fora. O termo nunca vai para a URL nem para o histórico.
- Topo fixo `BarraTopo` (busca + `CategoryNav`). Modos estreito/largo **só por container
  query**; as regras do modo estreito ficam dentro de `@container pagina (max-width: 719.98px)`,
  senão vencem o modo largo por especificidade e escondem o campo no computador.
- A presença do `CategoryNav` é decidida pelo `App` (mais de uma categoria no catálogo
  completo); durante a busca ele recebe só as categorias com resultado.
- Setas só com `(hover: hover) and (pointer: fine)`; estado em `data-antes`/`data-depois` no
  `<nav>`, recalculado por `scroll` (rAF) + `ResizeObserver` na lista **e em cada `<li>`** (a
  fonte do tema muda a largura dos atalhos). Meça **dentro** do callback do observer: medir na
  montagem ou num rAF depois dele forçava ~76 ms de layout no carregamento.
  `document.fonts.ready` não serve (resolve antes de a fonte chegar).
- Esmaecimento da barra = `::before`/`::after` com gradiente de `--cor-fundo`, ligados por
  opacidade. Não use `mask-image` no contêiner com rolagem (repinta a lista).
- Arrasto com Pointer Events, só `pointerType === 'mouse'`, limite de 6 px, clique cancelado em
  fase de captura. A lista **não** pode ter `scroll-behavior` no CSS.
- O `html` tem `scroll-behavior: smooth`: para rolar a janela sem animação use
  `behavior: 'instant'`, não `'auto'`.
- `tests/setup.ts` simula `scrollIntoView`, `scrollBy` e captura de ponteiro (ausentes no jsdom).
  Testes que abrem o `<dialog>` do detalhe usam `fireEvent`, não `userEvent`.

## Decisões técnicas (feature 005 — ver `specs/005-novo-visual-secoes/plan.md`)

- Seções em `catalog.json` (`secoes[]`, até 10, ordem = ordem na página); a categoria guarda só
  o `id` (`secao`), escolhido pelo widget `secao` (o mesmo `SeloControl` com `lista: secoes`).
  Seção órfã ou ausente = grupo final em grade com as cores do tema; o build não falha.
- `agruparPorSecao` (em `src/content/derive.ts`) monta os grupos; as cores da seção viram
  variáveis CSS (`--cor-secao`, `--cor-secao-apoio`, `--cor-sobre-secao`, `--cor-secao-rotulo`)
  no `style` do `<section>` e do `<dialog>`. Texto sobre a cor (`textoSobreCor`): automático
  (branco se ≥ 4,5:1, senão o de maior contraste) ou forçado no painel (branco/preto). Forçado
  abaixo de 4,5:1 gera aviso na pré-visualização (`avisosContrasteSecoes`), sem impedir publicar.
  A MIX 24 usa o `#E82429` do Figma com texto branco (4,45:1), por decisão do hotel.
- Selo não aparece mais no card; no detalhe só se for diferente do `selo` da seção (resolvido em
  `atribuirSlugs`).
- Grade: 6 itens + "Ver os N itens" (`ITENS_INICIAIS_GRADE`); na busca, sem limite; ao expandir,
  o foco vai ao 7º card. Lista não tem limite.
- Chip ativo por rolagem em `useCategoriaAtiva` (scroll + rAF, sem medir na montagem, usa o
  `ownerDocument` para funcionar no iframe do CMS). A barra traz o chip à vista com `scrollTo`
  horizontal na lista, nunca `scrollIntoView`.
- Busca sempre visível (sem lupa); Esc só limpa quando há texto.
- Barra sem setas (como no Figma): com mouse, arrasto e roda (vertical vira horizontal só enquanto
  a barra tem para onde rolar). As notas de setas da 004 valem só para o esmaecimento. A linha do
  chip ativo considera o `scroll-margin-top` da categoria, senão o clique num chip não o acende
  no computador. No modo largo, a barra tem recuo simétrico para o campo ficar centrado nos chips.
- Painel local com a 8081 ocupada: `PORT` e `VITE_CMS_PORTA_LOCAL` (ver `docs/configuracao-cms.md`).
- Detalhe: `<dialog>` em painel na base (estreito) ou janela de 560 px (largo); clique com alvo
  no próprio `<dialog>` (fundo) fecha.
- `**negrito**` nas informações gerais: `src/content/negrito.ts` gera partes de texto, nunca HTML.
- `tests/setup.ts` também simula `scrollTo` (ausente no jsdom).

## Decisões técnicas (feature 006 — ver `specs/006-cores-personalizaveis/plan.md`)

- Constituição v2.0.0: contraste abaixo do AA **avisa e nunca bloqueia** (painel e log do build);
  formato inválido continua erro. Texto "Automático" é sempre o padrão. Fixtures seguem o AA.
- `tema.cores` ganhou campos opcionais (`botao`, `textoBotao`, `etiqueta`, `textoEtiqueta`,
  `etiquetaEspecial`, `textoEtiquetaEspecial`, `veu`, `textoCabecalho`, `intensidadeVeu`). Vazio
  = cor de antes ou texto automático. `resolverCoresTema` (em `src/theme/contrast.ts`) resolve tudo
  e `tokens.ts` publica `--cor-botao`, `--cor-sobre-botao`, `--cor-etiqueta(-especial)`,
  `--cor-sobre-etiqueta(-especial)`, `--cor-veu`, `--intensidade-veu`, `--cor-texto-cabecalho`.
  No CSS, use essas variáveis (não `--cor-principal`) para botões, etiquetas e cabeçalho.
- `verificarContrasteTema` tem 7 regras; `avisosDoRascunho(conteudo, arquivo)` junta tema e seções
  para o bloco amarelo da pré-visualização (`site` não mostra avisos; `catalogo` só seções).
  `analisarConteudo` (validate-content) devolve `{ erros, avisos }`.
- Seção sem cor própria usa a cor e o texto dos botões do tema.

