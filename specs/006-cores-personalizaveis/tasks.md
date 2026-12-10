# Tarefas: Cores personalizáveis com aviso de contraste

**Entrada**: documentos em `specs/006-cores-personalizaveis/`
**Pré-requisitos**: plan.md, spec.md, research.md, data-model.md, contracts/

**Testes**: exigidos pela constituição para validação de conteúdo/tema e componentes com
conteúdo dinâmico (sem TDD estrito).

## Formato: `[ID] [P?] [História] Descrição`

## Fase 1: Preparação

Sem tarefas: nenhuma dependência nova nem estrutura nova.

## Fase 2: Base (bloqueia as histórias)

- [ ] T001 Em `src/content/schema.ts`: campos opcionais em `cores` — `botao`, `textoBotao`, `etiqueta`, `textoEtiqueta`, `etiquetaEspecial`, `textoEtiquetaEspecial`, `veu`, `textoCabecalho` (`#RRGGBB`, vazio = ausente) e `intensidadeVeu` (inteiro 0–100, vazio = ausente); tema antigo continua válido
- [ ] T002 Em `src/theme/contrast.ts`: `resolverCoresTema(cores)` com os padrões do data-model (botão/etiqueta especial/véu = principal, etiqueta = destaque, intensidade 88, textos automáticos por `melhorTextoSobre`); `verificarContrasteTema` com os 7 pares da research R4 sobre as cores resolvidas, mensagens em português
- [ ] T003 Em `src/theme/tokens.ts`: publicar `--cor-botao`, `--cor-sobre-botao`, `--cor-etiqueta`, `--cor-sobre-etiqueta`, `--cor-etiqueta-especial`, `--cor-sobre-etiqueta-especial`, `--cor-veu`, `--intensidade-veu`, `--cor-texto-cabecalho` (mantendo as atuais)
- [ ] T004 [P] Testes em `tests/unit/contrast.test.ts` e `tests/unit/tema-personalizado.test.ts`: tema sem campos novos gera as mesmas variáveis de antes; cada campo novo vai para a variável certa; automático escolhe o mais legível; 7 verificações

## Fase 3: História 1 — Contraste avisa, não bloqueia (P1) 🎯 MVP

**Objetivo**: nenhum contraste baixo impede salvar ou publicar; avisos visíveis.
**Teste independente**: tema com texto `#999999` → aviso amarelo, salvar e build concluem.

- [ ] T005 [US1] `scripts/validate-content.ts`: contraste do tema e das seções vira aviso no log (`Aviso de contraste (...)`), sem erro; formato inválido continua erro
- [ ] T006 [US1] `src/admin/preview/mesclarConteudo.ts`: `errosDoRascunho` sem contraste; nova `avisosDoRascunho(conteudo)` com avisos do tema (`verificarContrasteTema`) e das seções (`avisosContrasteSecoes`)
- [ ] T007 [US1] `src/admin/preview/PagePreview.tsx`: bloco amarelo usa `avisosDoRascunho` (tema + seções)
- [ ] T008 [US1] `src/admin/widgets/PaletteWidget.tsx`: `isValid` só recusa formato; lista com ✓/⚠ e dica "abaixo do mínimo de leitura, pode publicar"
- [ ] T009 [US1] Testes: `tests/unit/validate-content.test.ts` (contraste não falha), `tests/unit/admin/PaletteWidget.test.tsx`, `tests/unit/admin/PagePreview.test.tsx`, `tests/unit/admin/mesclarConteudo.test.ts`

## Fase 4: História 2 — Botões e etiquetas (P1)

**Objetivo**: cor de fundo e de texto de botões, etiquetas comuns e especiais no painel.
**Teste independente**: mudar texto dos botões e fundo das etiquetas e ver na pré-visualização.

- [ ] T010 [US2] `src/styles/global.css`: botões (`.botao`, `.busca-vazia__botao`, chip ativo padrão, pílula padrão) com `--cor-botao`/`--cor-sobre-botao`; `.etiqueta` com `--cor-etiqueta`/`--cor-sobre-etiqueta`; `.etiqueta--principal` com `--cor-etiqueta-especial`/`--cor-sobre-etiqueta-especial`; padrões das seções (`--cor-secao`, `--cor-sobre-secao`) a partir das de botão
- [ ] T011 [US2] `src/content/derive.ts`: `resolverCoresSecao` usa a cor do botão como padrão e o texto do botão quando a seção está em automático e o tema definiu `textoBotao` (research R5); comentário em `src/icons/tags.ts`
- [ ] T012 [US2] `src/admin/widgets/PaletteWidget.tsx`: seção "Botões, etiquetas e cabeçalho" com os campos novos, seletor "Automático / Escolher cor" para textos e amostras com as cores resolvidas; `src/admin/preview/mesclarConteudo.ts` normaliza os campos novos
- [ ] T013 [US2] Testes de componente e widget (campos novos, automático, amostras) e e2e de cores das etiquetas mantidos

## Fase 5: História 3 — Cabeçalho (P2)

- [ ] T014 [US3] `src/styles/global.css`: `.cabecalho` usa `--cor-veu` e `--cor-texto-cabecalho`; véu com `color-mix(... var(--cor-veu) var(--intensidade-veu) ...)`
- [ ] T015 [US3] `PaletteWidget.tsx`: véu, intensidade (deslizante 0–100 com número) e texto do cabeçalho
- [ ] T016 [US3] Testes da intensidade (limites 0 e 100, padrão 88) e das variáveis do cabeçalho

## Fase 6: História 4 — Constituição e documentação (P2)

- [x] T017 [US4] Emendar `.specify/memory/constitution.md` para v2.0.0 (Princípio V)
- [ ] T018 [P] [US4] `docs/guia-administrador.md`: campos novos e significado do aviso amarelo; `src/admin/config.ts`: dica da paleta
- [ ] T019 [P] [US4] `specs/001-pagina-publica-frigobar/contracts/content-files.md` e `CLAUDE.md` (decisões da 006)

## Fase 7: Acabamento

- [ ] T020 Rodar lint, typecheck, test, build, size e e2e; conferir que a página com tema sem campos novos é idêntica; registrar em `specs/006-cores-personalizaveis/validacao.md`

## Dependências

- Fase 2 antes de tudo. US1 e US2 podem andar em paralelo depois da base (arquivos diferentes, exceto
  `PaletteWidget.tsx`: fazer T008 antes de T012). US3 depende de T003 e de T012.
- MVP: Fase 2 + US1 (já tira o bloqueio).

## Execução em paralelo

- T004 junto com T005–T007.
- T018 e T019 em paralelo com qualquer fase.
