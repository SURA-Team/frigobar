# Tarefas: Novo visual com seções (Frigobar e MIX 24)

**Entrada**: documentos em `specs/005-novo-visual-secoes/`
**Pré-requisitos**: plan.md, spec.md, research.md, data-model.md, contracts/

**Testes**: exigidos pela constituição para validação de conteúdo e componentes com conteúdo
dinâmico (sem TDD estrito).

## Formato: `[ID] [P?] [História] Descrição`

## Fase 1: Preparação

- [x] T001 Exportar o logotipo branco da MIX 24 do Figma (nó 83:138) para `public/uploads/mix24-logo-branco.svg`

---

## Fase 2: Fundação (bloqueia todas as histórias)

- [x] T002 Em `src/content/schema.ts`: `secaoSchema` (`id` `^[a-z0-9]{1,40}$`; `nome` 1–30 obrigatório; `apresentacao` `"lista"|"grade"` padrão `"grade"`; opcionais `destaque` ≤ 24, `titulo` ≤ 60, `descricao` ≤ 200, `logo` (logo: JPEG/PNG/WebP/SVG), `cor` e `corApoio` `#RRGGBB`, `aviso` ≤ 300, `selo`); `secoes` (≤ 10, padrão `[]`, nome e id únicos) no `catalogoSchema`; na categoria `secao`, `nomeCurto` ≤ 20 e `descricao` ≤ 200; no item `disponibilidade` ≤ 200; tipos `Secao`; `PADROES.idSelo` reaproveitado para seção
- [x] T003 [P] Em `src/content/media.ts`: logotipo de cada seção entra como mídia tipo `logo` (`secoes[i].logo`)
- [x] T004 Em `src/content/derive.ts`: `SecaoExibida`/`GrupoExibido`, `agruparPorSecao(categorias, secoes, cores)` (ordem das seções, grupo final sem seção, descarta vazios, `rotuloNaBarra`), cores resolvidas (`cor`, `corApoio`, `corSobre` branco se ≥ 4,5:1, senão `melhorTextoSobre`, `corRotulo` com contraste ≥ 4,5 contra o fundo), `seloExibido` só quando diferente do selo da seção; `ITENS_INICIAIS_GRADE = 6`
- [x] T005 [P] Em `src/content/negrito.ts`: `partesComNegrito(texto)` (R8)
- [x] T006 [P] Em `src/components/textos.ts`: `TITULO_INFORMACOES`, `ROTULO_DISPONIBILIDADE`, `FECHAR`, `textoQuantidade(n)` ("1 item"/"N itens"), `textoVerTodos(n)` ("Ver os N itens"); em `src/icons/tags.ts` o rótulo "Algumas unidades"
- [x] T007 [P] Em `src/content/busca.ts`: índice com `disponibilidade` e nome da seção (recebe mapa categoria → nome da seção)
- [x] T008 Atualizar `tests/fixtures/content/catalog.json` com duas seções (lista e grade, uma com selo da marca), categoria órfã, `nomeCurto`, `descricao`, `disponibilidade` e uma categoria de grade com mais de 6 itens
- [x] T009 [P] Testes de schema e derivação em `tests/unit/schema.test.ts`, `tests/unit/derive.test.ts`, `tests/unit/negrito.test.ts`, `tests/unit/busca.test.ts`

**Checkpoint**: conteúdo novo valida e deriva grupos; a página antiga ainda compila.

---

## Fase 3: História 1 — Cardápio no novo visual, por seção (P1) 🎯 MVP

**Objetivo**: página com cabeçalho, seções em lista e grade, faixa da marca e bloco final do Figma.
**Teste independente**: página a 390 px igual às telas do Figma, sem rolagem horizontal.

- [x] T010 [US1] `src/components/Header.tsx` + CSS: alinhado à esquerda, logo 124×31 máx., título 32 px extra-negrito, boas-vindas 14 px, véu `--cor-principal` 88% sobre a capa
- [x] T011 [P] [US1] `src/components/TextoComNegrito.tsx` e `GeneralInfo.tsx`/`ContactBlock.tsx`/`Footer.tsx`: um bloco final areia com "Informações", texto com negrito, contatos e rodapé
- [x] T012 [US1] `src/components/ItemCard.tsx`: variante `linha` (foto 72×58, nome, descrição 2 linhas, preço, seta) e `grade` (foto proporção 165/134, nome até 3 linhas, preço, etiquetas); sem selo
- [x] T013 [US1] `src/components/CategorySection.tsx`: bloco de lista (fundo areia, pílula de destaque, descrição) e categoria de grade (ícone na cor de apoio, contagem, descrição, aviso de álcool, grade)
- [x] T014 [US1] `src/components/SecaoGrupo.tsx`: `<section class="secao">` com variáveis de cor e faixa (logo, título, descrição, grafismo), escondida na busca
- [x] T015 [US1] `src/App.tsx`: renderizar `GrupoExibido[]` (com e sem busca), bloco final
- [x] T016 [US1] `src/styles/global.css`: tokens do Figma (areia suave, superfície de aviso, raios), lista, grade (2 colunas; ≥ 720 px `auto-fill minmax(160px, 1fr)`), faixa, bloco final
- [x] T017 [US1] Testes de componente em `tests/unit/components/secoes.test.tsx` (ordem dos grupos, lista × grade, faixa, órfã, negrito) e ajustes em `tests/unit/components/componentes.test.tsx`

---

## Fase 4: História 2 — Detalhe em painel da base (P1)

**Teste independente**: abrir item da MIX 24, conferir partes e fechar por fundo, botão, Esc e voltar.

- [x] T018 [US2] `src/components/ItemDetail.tsx`: `.detalhe__painel`, puxador, origem (pílula da seção + categoria), botão fechar só ícone com foco inicial, foto, nome, preço, etiquetas + selo (regra R9), disponibilidade (`MapPin`), descrição, aviso de álcool, aviso da seção (`ConciergeBell`); clique no fundo fecha
- [x] T019 [US2] `src/App.tsx`: passar categoria e seção do item aberto ao detalhe
- [x] T020 [US2] CSS do detalhe: painel na base < 720 px (cantos 28 px, `max-height: 92dvh`, subida desligada com movimento reduzido), janela centralizada ≥ 720 px
- [x] T021 [US2] Testes em `tests/unit/components/componentes.test.tsx` (partes do detalhe, selo igual/diferente, fechar pelo fundo)

---

## Fase 5: História 5 — Painel do administrador (P1)

**Teste independente**: criar seção, ligar categoria, ver na pré-visualização; erro com nome vazio.

- [x] T022 [US5] `src/admin/widgets/SeloWidget.tsx`: generalizar para escolher de `selos` ou `secoes` (opção de campo `lista`), verificador único observando as duas listas; registrar widget `secao` em `src/admin/cms.tsx`
- [x] T023 [US5] `src/admin/config.ts`: lista "Seções" (antes de "Selos") com todos os campos da T002 e dicas; na categoria "Seção", "Nome curto", "Descrição"; no item "Disponibilidade"; cores com widget `color` e `pattern` `PADROES.corHex`
- [x] T024 [US5] `src/admin/preview/mesclarConteudo.ts` e `PagePreview.tsx`: normalizar seções/campos novos, logo da seção via blob, rótulos de campo
- [x] T025 [US5] Testes em `tests/unit/admin/config.test.ts`, `mesclarConteudo.test.ts`, `SeloWidget.test.tsx`
- [x] T026 [US5] Migrar `content/catalog.json` e `content/site.json` (FR-024, research R12)

---

## Fase 6: História 3 — Chips agrupados e chip ativo (P2)

- [x] T027 [US3] `src/components/useCategoriaAtiva.ts` (R4) e `src/components/CategoryNav.tsx`: grupos com divisor e rótulo, nome curto, `aria-current`/`data-ativo`, cores da seção, barra rola até o ativo
- [x] T028 [US3] `src/components/Busca.tsx`, `BarraTopo.tsx`, `App.tsx`: campo sempre visível, sem lupa/voltar; CSS do topo do Figma (campo areia 20%, chips 36 px, sombra)
- [x] T029 [US3] Testes em `tests/unit/components/navegacao-busca.test.tsx` (grupos, rótulo omitido, ativo inicial, sem lupa)

---

## Fase 7: História 4 — "Ver os N itens" (P2)

- [x] T030 [US4] `src/components/CategorySection.tsx`: limite de 6 na grade, botão "Ver os N itens", foco no 7º card, sem limite na busca e com item aberto além do 6º
- [x] T031 [US4] Testes em `tests/unit/components/secoes.test.tsx`

---

## Fase 8: Acabamento

- [x] T032 [P] Atualizar e2e em `tests/e2e/hospede.spec.ts`, `computador.spec.ts`, `acessibilidade.spec.ts` para o novo visual (busca sempre visível, painel, ver todos)
- [x] T033 [P] Atualizar `specs/001-pagina-publica-frigobar/contracts/content-files.md`, `docs/guia-administrador.md` e `CLAUDE.md` (decisões da 005)
- [x] T034 Rodar `npm run lint`, `typecheck`, `test`, `build`, `size`, `test:e2e`; comparar com o Figma a 390 px; registrar em `specs/005-novo-visual-secoes/validacao.md`

---

## Dependências

- Fase 2 bloqueia todas. US1 antes de US2/US3/US4 (componentes base). US5 depende só da Fase 2
  (pode correr em paralelo com US1). US4 reaproveita o componente da US1.
- Ordem sugerida (um só desenvolvedor): Fase 1 → 2 → US1 → US2 → US5 → US3 → US4 → Acabamento.

## Paralelismo

- Fase 2: T003, T005, T006, T007 em paralelo depois da T002.
- US1 × US5: arquivos disjuntos (`src/components` × `src/admin`).
- Acabamento: T032 e T033 em paralelo.

## Estratégia

MVP = Fases 1–3 + migração (T026): a página já aparece no novo visual com o conteúdo do hotel.
Depois detalhe (US2), painel completo (US5), barra (US3) e "Ver os N itens" (US4).
