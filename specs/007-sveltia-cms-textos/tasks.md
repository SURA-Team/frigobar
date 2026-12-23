# Tarefas: Painel no Sveltia CMS e todos os textos editáveis

**Entrada**: documentos em `specs/007-sveltia-cms-textos/`
**Pré-requisitos**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Testes**: a constituição exige teste automatizado para a validação de conteúdo e para
componentes que mostram conteúdo dinâmico. TDD estrito não é exigido.

**Windows**: rode o Vitest a partir de `C:\...` (drive em maiúscula).

## Formato: `[ID] [P?] [História] Descrição`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[USn]**: história da spec atendida pela tarefa

---

## Fase 1: Preparação

- [X] T001 Instalar o Sveltia: `npm install @sveltia/cms` (grava no `package.json` e no `package-lock.json`). O Decap continua instalado até a T021.

---

## Fase 2: Base (bloqueia todas as histórias)

**Objetivo**: schema novo, textos padrão, migração do conteúdo e equivalência da página.

- [X] T002 Criar o teste de equivalência **antes** de migrar, em `tests/unit/equivalencia-007.test.tsx`. Ele renderiza o `App` com `renderToString` sobre `tests/fixtures/content` e grava o resultado com `toMatchFileSnapshot('__snapshots__/pagina-antes-007.html')`. Rodar uma vez para criar o snapshot e fazer commit dele.
- [X] T003 [P] Criar `src/content/textosPadrao.ts` com os padrões da tabela `textos` da data-model. São 24 campos com o texto de hoje (ex.: `rotuloBusca: 'Buscar itens'`, `contagemVarios: '{n} itens encontrados'`, `semResultado: 'Nenhum item encontrado para “{termo}”. Confira a grafia ou veja todas as categorias.'`, `verTodosAcessivel: 'Ver os {n} itens de {categoria}'`, `textoRamal: 'Do telefone do quarto, disque o ramal {ramal}'`, `tituloAviso: ''`). O arquivo também exporta `MARCADORES_OBRIGATORIOS` (ex.: `contagemVarios: ['{n}']`, `verTodosAcessivel: ['{n}', '{categoria}']`) e `LIMITES_TEXTOS` com o "Máx." de cada campo. As etiquetas vêm de `ETIQUETAS[id].rotulo` em `src/icons/tags.ts`. O `AVISO_ALCOOL` continua em `tags.ts`.
- [X] T004 [P] Criar `src/content/textos.ts` com duas funções puras:
  - `preencher(modelo, valores)`: troca `{n}`, `{termo}`, `{categoria}` e `{ramal}`. Marcador desconhecido fica como texto. Variante `partesComMarcador(modelo, 'ramal')` para o ramal em negrito.
  - `aplicarTextosSecoes(conteudo)`: copia `titulo`, `descricao` e `destaque` de `site.textosSecoes` para a seção do catálogo com o mesmo `id`. `secao` órfã é ignorada.
- [X] T005 Em `src/content/schema.ts`, adicionar ao `siteSchema`:
  - `textos`: objeto opcional, padrão `{}`. Cada campo é `textoOpcional` com o "Máx." da data-model. A chave `etiquetas` aceita só ids de `ETIQUETA_IDS`, com até 24 caracteres. Um marcador obrigatório faltando gera o erro "Inclua {n} onde entra o número, ex.: {n} itens encontrados", com o padrão como exemplo. O `transform` devolve o objeto completo, com os padrões de `textosPadrao.ts`.
  - `textosSecoes`: lista com até 10 itens. Campos: `secao` (obrigatório), `titulo` (até 60), `descricao` (até 200) e `destaque` (até 24). Duas entradas com a mesma `secao` geram o erro "Esta seção já tem textos".
- [X] T006 Em `src/content/schema.ts`, ajustar o catálogo (depende da T005, mesmo arquivo):
  - **`avisos`**: lista com até 20. `id` usa `PADROES.idSelo` e é único. `nome` é obrigatório, até 40, único sem acento nem caixa. `titulo` é opcional, até 40. `texto` é obrigatório, até 300.
  - **`aviso`** (`avisoSchema`, no item e na seção):
    - texto puro vira `{ texto }`;
    - `{ padrao }`;
    - `{ titulo?: até 40, texto: obrigatório até 300 }`;
    - `padrao` junto com `texto` gera o erro "Escolha aviso-padrão ou texto próprio".
  - **`secaoSchema`**: remover `titulo`, `descricao` e `destaque`. Se aparecerem, o erro é "O título/descrição/pílula da faixa agora fica em Textos → Seções.".
  - **`categoriaSchema`**: `iconeArquivo` opcional com `caminhoMidia(/\.(svg|png)$/i, 'Use ícone SVG ou PNG.')`.
  - **`caminhoMidia`**: aceitar `/uploads/...` e normalizar para `uploads/...`.
  - **Cabeçalho do arquivo**: atualizar o comentário.
- [X] T007 Em `src/content/derive.ts`, criar `resolverAviso(item, secao, avisos)`. A ordem é item → seção → nenhum, e um `padrao` órfão passa para o nível seguinte. Ele devolve `{ titulo?, texto }`, com o título do texto em uso. `atribuirSlugs` passa a preencher:
  - `ItemComSlug.avisoExibido`;
  - `CategoriaComSlug.iconeArquivo` como `{ caminho, tipo: 'svg' | 'png' }`.
- [X] T008 Conteúdo no build, em duas partes:
  - `scripts/validate-content.ts` (só valida e avisa): um `iconeArquivo` inexistente em `public/uploads` (ou na pasta de uploads de teste) ou maior que 200 KB gera o aviso "Ícone próprio de <categoria> não encontrado/maior que 200 KB; usando o ícone da lista", sem erro. Extensão diferente de SVG/PNG continua erro de schema (T006, FR-026).
  - `scripts/vite-plugin-conteudo.ts` (`carregarConteudo`): aplica `aplicarTextosSecoes` ao conteúdo entregue no `virtual:conteudo` e retira o `iconeArquivo` que gerou o aviso acima (a categoria usa o `icone` da lista).
- [X] T009 Migrar `content/site.json`, `content/catalog.json` e `tests/fixtures/content/*.json` conforme a tabela "Migração" da data-model. Os textos das faixas vão para `site.textosSecoes`. Os avisos das seções viram `avisos` com `id` `recepcao` ("Pago na recepção") e `autoatendimento` ("Autoatendimento"), e cada seção recebe `aviso: { "padrao": "<id>" }`. Copiar as fixtures migradas para `tests/fixtures/equivalencia-007/` (cópia congelada, usada só pelo teste de equivalência; os casos novos das US3 e US5 vão para `tests/fixtures/content`, nunca para a cópia).
- [X] T010 Apontar o teste de equivalência da T002 para `tests/fixtures/equivalencia-007/` e rodá-lo comparando com `pagina-antes-007.html`, sem regravar. Ele tem que passar sem diferença (SC-004). Conferência manual do `content/` real (os testes não leem `content/`): `npm run build` na `main` e na branch, comparar os dois `dist/index.html` e registrar em `specs/007-sveltia-cms-textos/validacao.md`.
- [X] T011 [P] Testes:
  - `tests/unit/schema.test.ts`: padrões dos textos, marcadores obrigatórios, etiquetas, `textosSecoes` duplicado, `avisos`, as três formas de `aviso`, mensagens dos campos removidos, `iconeArquivo`, normalização de `/uploads`.
  - `tests/unit/textos.test.ts` (novo): `preencher`, marcador desconhecido, `aplicarTextosSecoes` com seção órfã.
  - `tests/unit/derive.test.ts`: os níveis do aviso, órfão, título.
  - `tests/unit/validate-content.test.ts`: ícone ausente vira aviso.

**Checkpoint**: `npm test` e `npm run build` passam com o conteúdo migrado, e a página fica idêntica.

**Notas da implementação (base)**:

- `aplicarTextosSecoes(secoes, textosSecoes)` é aplicado num lugar só, no `App` (que a pré-visualização também usa), em vez de no plugin e na mesclagem: mesmo resultado, uma cópia a menos. O tipo `SecaoComTextos` (em `derive.ts`) é o que o `agruparPorSecao` recebe.
- O ícone próprio entra no `listarMidias` como `iconeCategoria`: o `optimize-images` copia o SVG com hash e converte o PNG em WebP (128 px), para funcionar também no e2e (fixtures) e não ficar preso em cache. `semIconesInvalidos` (em `validate-content.ts`) é usado pelo plugin e pelo `optimize-images`.
- `verTodosAcessivel` vazio segue o texto do botão (`{verTodos} de {categoria}`), para o nome acessível acompanhar o visível (FR-016).
- O teste de equivalência também compara o detalhe de cada item (onde aparece o aviso de pagamento). A conferência do `content/` real foi feita com uma cópia temporária do teste, fora do Git: HTML idêntico.
- O pacote `@sveltia/cms` traz tipos (`CmsConfig`, `CustomFieldControlProps`, `CustomPreviewTemplateProps`): o `tipos-cms.ts` da T015 não é necessário.

---

## Fase 3: História 1 — Painel novo sem perder nada (P1) 🎯 MVP

**Objetivo**: o Sveltia no lugar do Decap, com paridade total.
**Teste independente**: quickstart, cenários C1, C2, C3 e C15, mais o gate R0.

- [X] T012 [US1] Criar `src/admin/ilha.ts` conforme `contracts/painel.md`:
  - **`comoIlha(Controle)`**: componente de classe sem hooks. Cria o contêiner com `CMS.React.createElement('div', { ref })`. Monta `createRoot` do nosso `react-dom` no `componentDidMount`, renderiza de novo no `componentDidUpdate` e desmonta no `componentWillUnmount`. O `isValid()` repassa ao controle interno, por ref.
  - **`comoIlhaPreview(Componente)`**: faz o mesmo dentro do `document` do iframe, recebido por props.
- [X] T013 [US1] Em `src/admin/widgets/comum.ts`:
  - `PropsWidget` passa a seguir a interface do contrato (`value`, `onChange`, `field`, `forID`, `entry`, `getAsset`, `pickFile`);
  - `lerDoRascunho` lê `props.entry?.getIn(['data', ...])`;
  - `erroDecap` vira `erroCms`, com a mesma saída `{ error: { message } }`.
- [X] T014 [P] [US1] Adaptar os widgets ao `entry` e retirar o uso de `getEntry`:
  - `src/admin/widgets/SeloWidget.tsx`;
  - `src/admin/widgets/IdentificadorWidget.tsx`;
  - `src/admin/widgets/PaletteWidget.tsx`;
  - `src/admin/widgets/IconWidget.tsx`.
  - Em `src/admin/widgets/FontWidget.tsx`, retirar `mediaPaths`, `onOpenMediaLibrary` e `onRemoveInsertedMedia`. A fonte da lista continua funcionando. O envio vem na T039.
- [X] T015 [US1] Em `src/admin/config.ts`, trocar os tipos do `decap-cms-core` por tipos locais (`src/admin/tipos-cms.ts`, novo). Mudanças:
  - `load_config_file: false`;
  - remover `locale` e `local_backend`;
  - adicionar `logo: { src, show_in_header: true }` e `app_title: 'Frigobar · <nomeHotel>'` (parâmetro `identidade`, vindo de `conteudoPublicado`);
  - `publish_mode` vem da constante `PUBLICAR_COM_RASCUNHO`, definida pelo gate R0 (padrão `true`);
  - retirar de `campoSecoes()` os campos `titulo`, `descricao` e `destaque` (agora no schema) e o campo `aviso` (volta como widget na T036);
  - colocar na descrição de cada coleção onde ficam os textos.
  - **Campos não declarados (C1)**: o `aviso` da seção e a lista `avisos` só ganham campo na T036. Até lá, o painel **não** pode salvar o catálogo fora do teste local, sob risco de o Sveltia apagar campos que não conhece. Por isso o painel só vai ao ar com a US3 pronta (ver Estratégia).
- [X] T016 [US1] Em `src/admin/preview/PagePreview.tsx`, trocar os tipos do Decap pelas props do Sveltia (`entry`, `getAsset`, `document`). `trocarMidias` passa a incluir `iconeArquivo`. A pré-visualização é registrada via `comoIlhaPreview`. As fontes da lista e a própria são aplicadas no `document` recebido (`src/admin/preview/fontesPreview.ts`).
- [X] T017 [US1] Em `src/admin/preview/mesclarConteudo.ts`, aplicar `aplicarTextosSecoes` depois de mesclar e aceitar o schema novo (base). `errosDoRascunho` e `avisosDoRascunho` continuam iguais.
- [X] T018 [US1] Reescrever `src/admin/cms.tsx`:
  - `import CMS from '@sveltia/cms'`;
  - `registerPreviewStyle(css, { raw: true })` para `global.css` e `preview.css`;
  - `registerWidget(nome, comoIlha(Controle))` para os 6 campos;
  - `registerPreviewTemplate` para os 3 arquivos;
  - `CMS.init({ config: criarConfig(...) })`;
  - remover o `registerLocale` e o `decap-cms-locales`;
  - manter o aviso de login não configurado;
  - em `localhost`, sem `window.showDirectoryPicker` (Firefox, Safari), mostrar no `body` o aviso "A edição local funciona no Chrome, Edge ou Brave." (quickstart, C16).
- [X] T019 [P] [US1] Testes:
  - `tests/unit/admin/ilha.test.tsx` (novo): monta, atualiza props, repassa `isValid`, desmonta, monta num documento diferente.
  - Atualizar `tests/unit/admin/{SeloWidget,IdentificadorWidget,PaletteWidget,FontWidget}.test.tsx` para a prop `entry`.
  - `tests/unit/admin/config.test.ts`: `load_config_file: false`, `logo`, `app_title`, sem `locale`, `publish_mode` conforme a constante, seções sem campos de faixa.
  - `tests/unit/admin/PagePreview.test.tsx` e `mesclarConteudo.test.ts`.
- [X] T020 [US1] Teste em navegador: `npm run cms:local` → `http://localhost:5173/admin/` → "Trabalhar com repositório local". Conferir os cenários C1, C2, C3, C15 e C16 do quickstart e corrigir o que falhar. Conferir também, numa cópia de trabalho, se salvar o catálogo preserva campos não declarados na configuração, e registrar em `validacao.md`.
- [X] T021 [US1] Remover o Decap do `package.json`:
  - dependências `decap-cms-app`, `decap-cms-locales`, `decap-server` e `concurrently`;
  - `cms:local` passa a ser `"vite"`;
  - retirar `VITE_CMS_PORTA_LOCAL` dos tipos de ambiente (`src/vite-env.d.ts`);
  - rodar `npm install`.
- [ ] T022 [US1] **Gate R0 (manual, com login real; pedir ao usuário)**: seguir a seção "Gate R0" do quickstart.
  - Painel local com login GitHub: `VITE_CMS_AUTH_URL` definido, e `localhost` incluído temporariamente em `ALLOWED_DOMAINS` do Worker.
  - Alterar um campo sem efeito visível (ex.: item oculto) ou alterar e depois reverter.
  - Registrar o resultado em `specs/007-sveltia-cms-textos/validacao.md`.
  - Inclui os passos 6 (campos não declarados) e 7 (conta sem acesso não salva) do gate.
  - **Se falhar**: `PUBLICAR_COM_RASCUNHO = false` em `src/admin/config.ts`, e a descrição das coleções passa a dizer "Salvar publica na hora" (exceção da FR-004). Pedir ao responsável pelo repositório a liberação ("bypass") da regra da `main` só para as contas de quem edita pelo painel; registrar a decisão em `validacao.md` e o passo a passo em `docs/configuracao-cms.md`. Sem a liberação, o salvar direto é recusado.
- [X] T023 [US1] Atualizar `docs/configuracao-cms.md`:
  - ligar *Allow auto-merge*;
  - edição local pelo Sveltia (Chrome/Edge/Brave), sem `PORT` nem `VITE_CMS_PORTA_LOCAL`;
  - passo 0: publicar ou descartar os rascunhos antigos antes do merge;
  - rótulos `sveltia-cms/*` nos PRs;
  - idioma: o painel segue o idioma do navegador e pode ser trocado nas configurações do painel (FR-005).

**Notas da implementação (US1, e US4 junto)**:

- `ilha.ts` exporta `criarIlhas(CMS.React)` (o React do CMS entra por parâmetro, para os testes usarem o nosso). No painel real a raiz interna é renderizada na hora (`flushSync`), e a ilha guarda o último valor enviado pelo `onChange`: o Sveltia valida antes de devolver o valor novo quando a mudança vem de uma promessa (`pickFile`), e sem isso a fonte enviada não salvava.
- T017 já estava feita na base (`App` e pré-visualização usam `aplicarTextosSecoes`). Aqui, `errosDoRascunho` passou a ignorar arquivos `blob:` (recém-enviados, ainda não salvos).
- O Sveltia grava `/uploads/...` (com barra): o schema e a pré-visualização normalizam.
- T018: o aviso de navegador sem edição local não foi criado. O próprio Sveltia desativa o botão e avisa ("Use o Chrome ou o Edge"); o nosso ficava escondido atrás do painel.
- Logotipo do painel: o ícone da página (quadrado, para fundo claro e escuro) vem antes do logotipo, que é branco e sumia no login.
- `media_libraries: { stock_assets: false }` tira os bancos de fotos do diálogo de arquivos; "Apresentação" e "Texto sobre a cor" ficaram obrigatórios no painel (tinham "(Nenhum)").
- O botão "Gerar QR code" some no editor de um arquivo (atributo `data-editando` no `body`).
- T039 a T041 (US4) saíram junto com a T014, porque reescreviam o mesmo campo. A fonte enviada aparece na amostra e na pré-visualização pelo `blob:` e é gravada em `public/uploads/` ao salvar (conferido no navegador).
- Resultados e pendências: `validacao.md`.

**Checkpoint**: o painel novo edita tudo o que o antigo editava. Exceções: os textos das faixas ficam sem lugar até a US2, e o aviso da seção, até a US3. Por isso, a entrega mínima publicável é a US1 com a US2 e a US3.

---

## Fase 4: História 2 — Todos os textos na área Textos (P1)

**Objetivo**: os 24 textos, os nomes das etiquetas e os textos das faixas editáveis em Textos.
**Teste independente**: quickstart, cenários C4 a C7.

- [X] T024 [US2] Criar `src/components/TextosContext.tsx` (contexto e `useTextos()`; o padrão vem de `textosPadrao.ts`) e fazer `src/App.tsx` fornecer `conteudo.site.textos`.
- [X] T025 [P] [US2] Busca:
  - `src/components/Busca.tsx`: `rotuloBusca`, `dicaBusca`, `limparBusca`.
  - `src/components/ResultadoBusca.tsx`: `contagemUm`, ou `contagemVarios` com `{n}`; `semResultado` com `{termo}`; `verTodas`.
- [X] T026 [P] [US2] Catálogo:
  - `src/components/CategorySection.tsx`: `quantidadeUm`/`quantidadeVarios`; `verTodos` com `{n}`; `verTodosAcessivel` com `{n}` e `{categoria}` no nome acessível.
  - `src/components/CategoryNav.tsx`: `aria-label` = `rotuloCategorias`.
  - `src/components/EmptyState.tsx`: `catalogoVazio`.
  - `src/components/GeneralInfo.tsx`: `tituloInformacoes`.
- [X] T027 [P] [US2] Contatos, detalhe e etiquetas:
  - `src/components/ContactBlock.tsx`: `tituloContatos`, `botaoWhatsapp`, `botaoTelefone`, `botaoEmail`; `textoRamal` com `{ramal}` em `<strong>`, via `partesComMarcador`.
  - `src/components/ItemDetail.tsx`: `rotuloDisponibilidade` e `fechar`.
  - `src/components/TagBadge.tsx`: nome da etiqueta vindo de `textos.etiquetas`, e `aria-label` = `rotuloEtiquetas`.
- [X] T028 [P] [US2] Em `src/content/format.ts`, `formatarPreco(preco, textoCortesia)` passa a receber `precoCortesia`, e as chamadas são atualizadas. Em `src/content/busca.ts`, `criarIndiceBusca` passa a receber os nomes das etiquetas resolvidos (`textos.etiquetas`), e as chamadas são atualizadas.
- [X] T029 [US2] Remover `src/components/textos.ts` e conferir que não sobrou import dele (`grep`).
- [X] T030 [US2] Em `src/admin/config.ts`, coleção "Textos, logotipo e contatos":
  - **Grupo "Textos da página"**: objeto `textos` com subgrupos (Busca, Barra de categorias, Catálogo, Detalhe do item, Informações, Contatos, Etiquetas). Cada campo `string` tem `required: false`, `maxlength` com o "Máx." de `LIMITES_TEXTOS` e uma `hint` com o padrão e os marcadores aceitos (ex.: "Vazio = {n} itens encontrados. Use {n} onde entra o número."). As etiquetas são um objeto com um campo por etiqueta.
  - **Marcador obrigatório (FR-014)**: os campos de `MARCADORES_OBRIGATORIOS` ganham `pattern` que aceita vazio ou texto com todos os marcadores, com a mesma mensagem do schema (ex.: `['^$|^(?=[\\s\\S]*\\{n\\})[\\s\\S]*$', 'Inclua {n} onde entra o número, ex.: {n} itens encontrados']`), gerado a partir de `MARCADORES_OBRIGATORIOS` (sem duplicar a regra). Assim o painel não deixa salvar sem o marcador.
  - **Lista "Textos das seções"** (`textosSecoes`): `secao` é `relation` (`collection: catalogo`, `file: catalogo`, `value_field: '{{secoes.*.id}}'`, `display_fields: ['{{secoes.*.nome}}']`). Mais `titulo` (60), `descricao` (200, multilinha) e `destaque` (24).
  - **Dica da lista**: "Seção nova aparece aqui depois que o catálogo é publicado."
- [X] T031 [US2] Em `src/admin/preview/mesclarConteudo.ts`, normalizar `textos` e `textosSecoes` do rascunho (campos vazios = padrão) para a pré-visualização do `site.json` mostrar os textos novos.
- [X] T032 [P] [US2] Testes:
  - `tests/unit/components/textos.test.tsx` (novo): cada componente com textos alterados, os marcadores preenchidos e os nomes acessíveis distintos.
  - `tests/unit/busca.test.ts`: etiqueta renomeada é encontrada pelo nome novo.
  - `tests/unit/format.test.ts`: cortesia.
  - `tests/unit/admin/config.test.ts` e `mesclarConteudo.test.ts`: `textos` e `textosSecoes`; o `pattern` dos marcadores aceita vazio e texto com o marcador e recusa texto sem ele.
  - Conferir que o teste de equivalência (T010, cópia congelada) continua passando.

**Notas da implementação (US2)**:

- O arquivo "Textos, logotipo e contatos" ganhou 3 abas (`field_groups` do Sveltia): "Hotel e contatos", "Textos da página" e "Textos das seções". Na aba de textos, o rótulo de cada campo começa pelo grupo ("Busca · Resultado com 2 ou mais itens"), porque o Sveltia não aninha grupos dentro de uma aba sem criar outro objeto no arquivo.
- Rótulos e grupos de cada texto ficam em `src/admin/rotulosTextos.ts`, fora do bundle da página. O `pattern` dos marcadores e a mensagem vêm de `MARCADORES_OBRIGATORIOS` e de `mensagemMarcadores` (em `textosPadrao.ts`), as mesmas que o schema usa.
- `textos` e `textos.etiquetas` são `required: true` no painel: sem isso, o Sveltia mostra a caixa "Adicionar Textos da página". Todos os campos dentro continuam opcionais (vazio = padrão), e o schema aceita o objeto com todos os campos vazios.
- `formatarPreco` e `criarIndiceBusca` recebem os textos resolvidos; a contagem, o "ver todos" e o "sem resultado" ficam em funções puras de `src/content/textos.ts`.
- Em erros do rascunho, a pré-visualização mostra o caminho com os rótulos do painel ("Textos da página › Catálogo · Botão para ver todos os itens da categoria").
- No Sveltia, um `relation` com poucas opções aparece como botões de opção (Frigobar / MIX 24), não como lista.

**Checkpoint**: C4 a C7 do quickstart passam no painel local.

---

## Fase 5: História 3 — Aviso de pagamento por item, com avisos-padrão (P1)

**Objetivo**: o item escolhe entre o aviso da seção, um aviso-padrão ou um texto próprio, com
título opcional.
**Teste independente**: quickstart, cenários C8 a C11.

- [X] T033 [US3] Em `src/components/ItemDetail.tsx`, a caixa do aviso (ícone `ConciergeBell`) passa a usar `item.avisoExibido`. O título vem de `avisoExibido.titulo` ou, senão, de `textos.tituloAviso`. Vazio = sem título, como hoje. Sem texto, a caixa não aparece. Em `src/styles/global.css`, o título do aviso usa o estilo de `.detalhe__rotulo`.
- [X] T034 [US3] Criar `src/admin/widgets/AvisoWidget.tsx`, com três opções:
  - "Usar o texto da seção" (na seção, a opção é "Sem aviso", via opção de campo `nivel: 'secao'`);
  - "Aviso-padrão": select com `avisos` lidos de `entry`, mostrando `nome` e um trecho do texto;
  - "Texto próprio": título (até 40) e texto (obrigatório, até 300).
  - O valor gravado segue a data-model. `isValid` recusa texto próprio vazio. Um aviso-padrão órfão aparece como "(aviso-padrão excluído)".
- [X] T035 [US3] Em `src/admin/cms.tsx`, registrar `aviso` com `comoIlha(AvisoControl)`.
- [X] T036 [US3] Em `src/admin/config.ts`:
  - **Lista "Avisos de pagamento"** (`avisos`), antes de "Categorias", com até 20: `id` (`identificador`), `nome` (40, obrigatório), `titulo` (40) e `texto` (300, obrigatório, multilinha). Dica: "Escolha o aviso em cada item ou seção. Mudar o texto aqui muda em todos os itens que o usam."
  - **Campo `aviso`** (widget `aviso`) nas seções (`nivel: 'secao'`) e nos itens.
- [X] T037 [US3] Em `src/admin/preview/mesclarConteudo.ts`, normalizar `avisos` e `aviso` do rascunho (texto puro na seção vira `{ texto }`).
- [X] T038 [P] [US3] Testes:
  - `tests/unit/admin/AvisoWidget.test.tsx` (novo): três modos, lista vinda do `entry`, aviso criado no rascunho aparece, órfão, `isValid`.
  - `tests/unit/components/componentes.test.tsx`: detalhe com aviso do item, da seção, com título, sem nenhum.
  - Fixtures: um item com `aviso: { padrao }` e outro com texto próprio e título.
  - `tests/e2e/hospede.spec.ts`: o detalhe desses itens mostra o texto certo.

**Notas da implementação (US3)**:

- O widget `aviso` deduz o modo só do valor gravado: `""` = sem aviso próprio, `{ padrao }` = aviso-padrão (`{ padrao: "" }` enquanto nada foi escolhido) e `{ titulo?, texto }` = texto próprio. O `isValid` pede a escolha ou o texto antes de salvar; aviso-padrão excluído só avisa ("vale o aviso da seção").
- A lista de avisos-padrão vem do `entry` do rascunho: um aviso cadastrado acima aparece no item na hora, sem salvar (C9).
- A caixa só ganha a linha de título quando há título (do aviso ou de `textos.tituloAviso`). Sem título, o HTML fica igual ao de antes, e o teste de equivalência continua passando. O título reusa `.detalhe__rotulo`: nenhuma regra nova de CSS.
- T037 já estava feita na base (`normalizarAviso` e a lista `avisos` em `mesclarConteudo`); aqui ganhou testes.
- Fixtures: o aviso-padrão "Autoatendimento" (com título) no "Mix de castanhas", numa seção sem aviso, e texto próprio com título no "Refrigerante lata". O "Suco de uva" ficou como estava: está oculto (cenário 4).
- O hint do identificador ("liga o selo aos itens") ficou genérico, porque o mesmo campo aparece em seções e avisos.

**Checkpoint**: C8 a C11 do quickstart passam.

---

## Fase 6: História 4 — Fonte da marca (P2)

**Objetivo**: enviar WOFF2, WOFF, TTF ou OTF de até 2 MB e ver a fonte aplicada.
**Teste independente**: quickstart, cenários C12 e C13.

- [X] T039 [US4] Em `src/admin/widgets/FontWidget.tsx`, o botão "Enviar arquivo da fonte" chama `pickFile({ kind: 'file', accept: '.woff2,.woff,.ttf,.otf' })` e grava `value` (normalizado para `uploads/...`) em `arquivo`.
  - **Validação**: extensão por `PADROES.fonte` e tamanho por `file.size <= LIMITES.fonteBytes` (2 MB). A mensagem sai em português e mostra o tamanho.
  - **Amostra**: usa a fonte enviada (blob via `getAsset` ou `URL.createObjectURL(file)`).
- [X] T040 [US4] Em `src/admin/preview/fontesPreview.ts`, registrar a fonte própria no `document` do iframe com `registrarFontePropria(fonte, documento, urlDoBlob)`, enquanto o arquivo ainda não foi publicado.
- [X] T041 [P] [US4] Testes:
  - `tests/unit/admin/FontWidget.test.tsx`: `pickFile` simulado; extensão inválida; arquivo maior que 2 MB; troca de origem limpa os campos.
  - `tests/unit/fonts.test.ts`: `@font-face` com base path e `font-display: swap`.

**Checkpoint**: C12 e C13 do quickstart passam no painel local, e a fonte aparece no `npm run preview`.

---

## Fase 7: História 5 — Ícone próprio de categoria (P3)

**Objetivo**: SVG ou PNG enviado como ícone da categoria.
**Teste independente**: quickstart, cenário C14.

- [X] T042 [US5] Em `src/components/IconeCategoria.tsx`, a prop `iconeArquivo?: { caminho; tipo }` faz o seguinte:
  - **SVG**: `<span class="icone-proprio" aria-hidden="true" style="--icone-url:url(...)">` com o tamanho pedido;
  - **PNG**: `<img alt="" aria-hidden="true">` no mesmo tamanho;
  - **sem arquivo**: o ícone da lista, como hoje.
  - Passar `iconeArquivo` em `src/components/CategoryNav.tsx`, `CategorySection.tsx`, `ItemCard.tsx` e `ItemDetail.tsx`.
  - Resolver a URL com o base path (`urlDoConteudo`).
- [X] T043 [US5] Em `src/styles/global.css`, `.icone-proprio` usa `background: currentColor`, `mask: var(--icone-url) center / contain no-repeat` e `-webkit-mask` equivalente, para seguir a cor da seção.
- [X] T044 [US5] Em `src/admin/config.ts`, a categoria ganha o campo "Ícone próprio" (`iconeArquivo`, widget `image`, `required: false`, `accept: '.svg,.png'`). A dica é: "Opcional. SVG de uma cor segue a cor da seção; PNG mantém as cores. Até 200 KB. Substitui o ícone da lista."
- [X] T045 [P] [US5] Testes:
  - `tests/unit/components/componentes.test.tsx`: SVG gera a máscara, PNG gera `<img>`, ausente usa a lista.
  - `tests/fixtures/uploads/icone-categoria.svg` (novo) usado numa categoria das fixtures.
  - `tests/e2e/acessibilidade.spec.ts` continua sem violações.

**Notas da implementação (US5)**:

- O SVG enviado e ainda não salvo é um `blob:` sem extensão. A pré-visualização lê o tipo do próprio arquivo (`fetch` do blob, uma vez por endereço) e marca o endereço com `#.svg`, para a máscara valer já antes de salvar.
- O `accept: '.svg,.png'` do Sveltia filtra o diálogo de arquivos. O `pattern` com `PADROES.iconeArquivo` não barrou o blob do arquivo recém-enviado (conferido no navegador).
- O PNG usa `<img class="icone-proprio-imagem">` com `width`/`height`; o SVG, `<span class="icone-proprio">` com `--icone-url`. A CSP da página já permitia `style` em atributo e imagens do próprio site.
- Fixture: `uploads/icone-categoria.svg` na categoria Snacks (o "Mix de castanhas" não tem foto e mostra o ícone no card).

**Checkpoint**: C14 do quickstart passa.

---

## Fase 8: Polimento

- [X] T046 [P] Atualizar `docs/guia-administrador.md` para o painel novo:
  - entrada e logotipo;
  - Textos (grupos, marcadores, vazio = padrão);
  - Textos das seções;
  - Avisos de pagamento;
  - fonte própria;
  - ícone próprio;
  - idioma do painel (segue o navegador; como trocar);
  - se valer a exceção da T022, "Salvar publica na hora".
- [X] T047 [P] Atualizar o `CLAUDE.md`:
  - trocar as menções ao Decap;
  - criar a seção "Decisões técnicas (feature 007)" com ilhas, `entry`/`pickFile`, `textos` no `site.json`, `textosSecoes` por relação, avisos, `iconeArquivo`, edição local e gate R0.
- [X] T048 [P] Atualizar `specs/001-pagina-publica-frigobar/contracts/content-files.md` com `textos`, `textosSecoes`, `avisos`, `aviso`, `iconeArquivo` e os campos removidos da seção.
- [X] T049 Rodar `npm run lint; npm run typecheck; npm test; npm run build; npm run size; npm run test:e2e` e `npm run lighthouse`. Esperado: tudo verde, JS público ≤ 100 KB gzip, Performance ≥ 90.
- [X] T050 Seguir os cenários C1 a C15 do quickstart e registrar os resultados e as pendências manuais em `specs/007-sveltia-cms-textos/validacao.md`.

**Notas da implementação (polimento)**:

- Guia do administrador com os nomes reais dos botões do Sveltia em português, tirados de `@sveltia/cms/locales/pt-BR.json` ("Procurar", "Inserir", "Marcar como Pronto", "Publicar Entrada", "Descartar Alterações", "Configurações → Idioma"). A seção "Salvar publica na hora" não entrou: ela só vale se o gate R0 (T022) cair na exceção.
- Lighthouse como no CI: depois do e2e, que deixa o build das fixtures. Com o `content/` real, a acessibilidade dá 96, por um contraste de antes da 007 (ver `validacao.md`).

---

## Dependências e ordem

- **Fase 1 → Fase 2**: a base bloqueia tudo.
- **Dentro da base**: T002 antes da T009 (o snapshot é do estado anterior). T003 e T004 em paralelo. T005 → T006 (mesmo arquivo). T007 e T008 depois da T006. T009 → T010.
- **US1 (Fase 3)**: depende da base.
  - A T022 (gate R0) depende da T018 e da T021, precisa do usuário e tem que acontecer antes do merge (pode ser feita depois da US3, já com todos os campos declarados). O resultado só muda a constante da T015 e o texto das coleções.
- **US2, US3, US4 e US5**: dependem da US1, porque os campos novos são configurados já no Sveltia. Não dependem entre si, mas várias tocam `src/admin/config.ts`, `mesclarConteudo.ts` e `ItemDetail.tsx`: faça essas tarefas em sequência.
- **Polimento**: depois das histórias desejadas.

## Paralelismo

- **Base**: T003 ∥ T004; depois T011 ∥ T009.
- **US1**: T014 ∥ T016 (arquivos diferentes); T019 depois de T012 a T018.
- **US2**: T025 ∥ T026 ∥ T027 ∥ T028 (componentes diferentes), todas depois da T024.
- **Entre histórias**: depois da US1, as US4 (T039 a T041) e US5 (T042 e T043) podem andar junto com a US2 ou a US3, exceto nas tarefas de `config.ts`.

Exemplo (US2):

```text
Tarefa: "T025 Busca.tsx e ResultadoBusca.tsx com useTextos"
Tarefa: "T026 CategorySection, CategoryNav, EmptyState, GeneralInfo com useTextos"
Tarefa: "T027 ContactBlock, ItemDetail, TagBadge com useTextos"
Tarefa: "T028 format.ts e busca.ts recebendo textos"
```

## Estratégia

1. **MVP publicável = Base + US1 + US2 + US3.** Os textos das faixas e o aviso da seção mudam de
   formato na base. Sem a US2, a faixa fica sem lugar no painel; sem a US3, o painel não declara
   `avisos` nem `aviso`, e salvar o catálogo poderia apagá-los. Validar C1 a C11 e o gate R0.
2. **US3** já entra no MVP: é também a correção de cobrança pedida pelo hotel.
3. **US4** (fonte) e **US5** (ícone), em qualquer ordem.
4. **Polimento** e PR para `main`, depois do passo 0 do quickstart (rascunhos antigos fechados).

## Notas

- Nunca leia `content/` nos testes; use `tests/fixtures` (CLAUDE.md).
- Faça commit a cada tarefa ou grupo lógico, com mensagem em pt-BR.
- Se o código divergir da spec, atualize a spec primeiro (Princípio I).
