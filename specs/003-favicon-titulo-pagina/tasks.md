---

description: "Lista de tarefas da feature 003 — Ícone (favicon) e título da página configuráveis pelo painel"
---

# Tarefas: Ícone (favicon) e título da página configuráveis pelo painel

**Entrada**: documentos de design em `specs/003-favicon-titulo-pagina/`

**Pré-requisitos**: plan.md, spec.md, research.md, data-model.md, contracts/content-files.md,
quickstart.md

**Testes**: incluídos. A constituição exige testes automatizados para a validação de conteúdo e
para o que exibe conteúdo dinâmico (aqui, o `<head>` montado no build). TDD estrito não é
exigido: escreva o teste junto com a implementação ou logo depois, mas antes de marcar a tarefa
como concluída.

**Organização**: tarefas agrupadas por história, para implementar e testar cada uma de forma
independente.

## Formato: `[ID] [P?] [História] Descrição`

- **[P]**: pode rodar em paralelo com as outras [P] da mesma fase (arquivos diferentes), depois
  que as dependências indicadas em "(depende de …)" terminarem.
- **[História]**: US1, US2 ou US3 (histórias de [spec.md](spec.md)).
- Todos os caminhos são relativos à raiz do repositório (projeto único; ver [plan.md](plan.md)).

## Convenções para quem implementar

- Valem as convenções das features 001 e 002:
  - código de domínio e mensagens em português;
  - testes **nunca** leem `content/`: usam `tests/fixtures/` via `FRIGOBAR_CONTENT_DIR` e
    `FRIGOBAR_UPLOADS_DIR`;
  - regras de formato só em `PADROES`/`MENSAGENS` de `src/content/schema.ts`, sem regex
    duplicada.
- **Windows**: rode o Vitest a partir de `C:\...` (drive em maiúscula).
- Regras de campo: [data-model.md](data-model.md). Formato JSON:
  [contracts/content-files.md](contracts/content-files.md). Decisões: [research.md](research.md)
  (R1–R8).
- Mudou o formato do conteúdo? Atualize juntos `src/content/schema.ts`, `src/admin/config.ts` e
  `specs/001-pagina-publica-frigobar/contracts/content-files.md` (contrato vivo).
- **Nenhuma dependência nova.** O `sharp` já está instalado.
- O `index.html` do painel (`admin/index.html`) e o `admin/qrcode.html` **não** podem mudar de
  título nem ganhar ícone (FR-015).

---

## Phase 1: Setup (infraestrutura compartilhada)

**Objetivo**: preparar os arquivos de teste e o registro de validação.

- [X] T001 [P] Criar `tests/fixtures/uploads/icone-largo.png`: PNG **300×150** (paisagem) com
  fundo **transparente** e uma forma colorida opaca no centro. Gere uma vez com `sharp` num
  script descartável fora do repositório e commite só o PNG. Ele testa o `fit: 'contain'` e o
  preenchimento do ícone de toque.
- [X] T002 [P] Criar `specs/003-favicon-titulo-pagina/validacao.md` com o cabeçalho e as seções
  vazias "Gates automatizados", "Painel (manual)", "Página publicada (manual)" e "Pendências", no
  mesmo formato de `specs/002-selo-etiquetas-itens/validacao.md`.

---

## Phase 2: Foundational (pré-requisitos bloqueantes)

**Objetivo**: schema e lista de mídias aceitam os dois campos novos. Sem isso, nem o painel nem
o build conhecem os campos.

**⚠️ CRÍTICO**: nenhuma história começa antes desta fase.

- [X] T003 Em `src/content/schema.ts`:
  - acrescentar a `MENSAGENS`:
    - `icone: 'Use ícone JPEG, PNG, WebP ou SVG.'`
    - `tituloTamanho: 'O título da página deve ter até 60 caracteres.'`
    - `tituloLinha: 'O título da página deve ter uma linha só.'`
  - criar o helper `textoOpcional(schema)`: tira os espaços das pontas de strings e transforma
    `''`, só espaços e `null` em `undefined` antes de validar;
  - acrescentar ao `siteSchema`, logo depois de `nomeHotel`:
    `tituloPagina: textoOpcional(z.string().max(60, MENSAGENS.tituloTamanho).refine((v) => !/[\r\n]/.test(v), { message: MENSAGENS.tituloLinha }))`;
  - acrescentar ao `siteSchema`, logo depois de `logo`:
    `iconePagina: opcional(caminhoMidia(PADROES.logo, MENSAGENS.icone))`, com os mesmos formatos
    do logotipo e sem regex nova.

  O conteúdo sem os campos MUST continuar válido.
- [X] T004 Em `src/content/media.ts`: acrescentar `'icone'` a `TipoMidia` e, no bloco do `site`,
  incluir `{ arquivo: 'site.json', campo: 'iconePagina', caminho: site.iconePagina, tipo: 'icone' }`
  só quando `site.iconePagina` estiver preenchido. Em `scripts/optimize-images.ts`, trocar o tipo
  de `LARGURAS` para `Record<Exclude<TipoMidia, 'fonte' | 'icone'>, number[]>` e, no laço
  principal, pular `ref.tipo === 'icone'` (tratado em T008). Confira que
  `scripts/validate-content.ts` já aplica `LIMITES.imagemBytes` ao tipo `icone` (só `fonte` tem
  limite próprio). (depende de T003)
- [X] T005 [P] Testes em `tests/unit/schema.test.ts` (depende de T003):
  - `tituloPagina`: `"  Menu  "` vira `"Menu"`; `"   "` e `""` viram ausente; 60 caracteres
    aceitos; 61 recusados com "O título da página deve ter até 60 caracteres."; `"a\nb"` recusado
    com "O título da página deve ter uma linha só."; `"Café & Cia <24h>"` aceito sem alteração.
  - `iconePagina`: `uploads/icone.png|.jpg|.jpeg|.webp|.svg` aceitos; `.gif`, `.ico` e `.pdf`
    recusados com "Use ícone JPEG, PNG, WebP ou SVG."; `icone.png` sem `uploads/` e
    `uploads/../x.png` recusados.
  - Um `site.json` sem os dois campos continua válido.
- [X] T006 [P] Testes em `tests/unit/validate-content.test.ts`, no padrão dos testes do selo
  (cópia das fixtures num diretório temporário) (depende de T004):
  - `validarConteudo` reporta `iconePagina` apontando para um arquivo inexistente, com o caminho
    do campo `iconePagina`;
  - recusa um ícone acima de 10 MB;
  - aprova o conteúdo sem `iconePagina`.

**Checkpoint**: `npm run validate` e `npm test` passam com o conteúdo atual, sem edição.

---

## Phase 3: História 1 — Hóspede reconhece a página do hotel pelo ícone (Prioridade: P1) 🎯 MVP

**Objetivo**: com `iconePagina` preenchido no conteúdo, a página publicada declara três ícones
PNG quadrados, sem distorção, e funciona com os dois base paths.

**Teste independente**: com `iconePagina` na fixture, `npm run build` gera os três PNG em
`dist/_img/` e as três tags no `<head>` de `dist/index.html`. Sem o campo, nenhuma tag é gerada.

### Implementação da História 1

- [X] T007 [P] [US1] Criar `src/images/icones.ts` só com tipos (sem `fs`, para não pesar no
  bundle): `export interface IconesPagina { pequeno: string; grande: string; toque: string }` e
  `export type ArquivoIconesPagina = IconesPagina | null`, com comentário dizendo que as URLs são
  relativas à raiz do site, sem base path (ex.: `_img/ab12cd34ef56-icone-32.png`), como no
  `image-manifest.json`.
- [X] T008 [US1] Criar `scripts/icones-pagina.ts` com
  `export async function gerarIconesPagina(origem: string, corFundo: string, dirSaida: string): Promise<IconesPagina>`
  (research R2–R4). (depende de T007)
  - Ler os bytes e calcular `hash` = os 12 primeiros caracteres hexadecimais do SHA-256 dos
    bytes, e `hashToque` = o mesmo sobre bytes + `corFundo`.
  - Gerar `${hash}-icone-32.png` e `${hash}-icone-192.png` com
    `sharp(bytes).rotate().resize({ width: N, height: N, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png()`.
  - Gerar `${hashToque}-toque-180.png` com `fit: 'contain'`, `background: corFundo` e
    `.flatten({ background: corFundo })`, para não sobrar transparência que o iOS pintaria de
    preto.
  - Não regerar um arquivo que já existe (mesmo critério do `optimize-images.ts`).
  - SVG também vira PNG: nunca copiar o SVG original.
  - Retornar `{ pequeno: '_img/…', grande: '_img/…', toque: '_img/…' }`.
- [X] T009 [US1] Em `scripts/optimize-images.ts` (depende de T004, T008):
  - ler também o tema com `temaSchema.parse(ler('theme.json'))`;
  - com `site.iconePagina` preenchido, chamar
    `gerarIconesPagina(resolverUpload(dirUploads, site.iconePagina), tema.cores.fundo, DIR_SAIDA)`;
  - gravar o resultado (ou `null` sem ícone) em `src/generated/icones-pagina.json`, com
    constante ao lado de `ARQUIVO_MANIFESTO`;
  - incluir os três nomes no conjunto `usados` antes da limpeza de sobras de `public/_img/`;
  - mostrar no log se o ícone foi gerado.

  Confira que `src/generated/` já está no `.gitignore` (o manifesto de imagens está lá).
- [X] T010 [US1] Em `scripts/vite-plugin-conteudo.ts` (depende de T007):
  - criar `export function tagsIconesPagina(icones: ArquivoIconesPagina, base: string): string`.
    Sem ícone, retorna `''`. Com ícone, retorna as três tags de [data-model.md](data-model.md):
    `<link rel="icon" type="image/png" sizes="32x32" href="{base}{pequeno}" />`,
    `<link rel="icon" type="image/png" sizes="192x192" href="{base}{grande}" />` e
    `<link rel="apple-touch-icon" href="{base}{toque}" />`, com as URLs passando por
    `escaparHtml`;
  - criar `lerIconesPagina()`, que lê `src/generated/icones-pagina.json` e trata arquivo ausente
    como `null`, no mesmo padrão de `preloadImagemDoTopo`;
  - no `transformIndexHtml`, substituir `<!-- %ICONES_PAGINA% -->` por
    `tagsIconesPagina(lerIconesPagina(), base)`;
  - ajustar a condição de saída antecipada para considerar também o marcador novo, de modo que
    HTML sem marcador (painel) volte intacto.
- [X] T011 [US1] Em `index.html`: acrescentar `<!-- %ICONES_PAGINA% -->` no `<head>`, logo depois
  do `<meta name="theme-color" …>`. Não mexer em `admin/index.html` nem `admin/qrcode.html`.
  (depende de T010)
- [X] T012 [US1] Em `tests/fixtures/content/site.json`: acrescentar
  `"iconePagina": "uploads/icone-largo.png"` logo depois de `"logo"`. (depende de T001, T003)
- [X] T013 [P] [US1] Testes em `tests/unit/icones-pagina.test.ts` sobre `gerarIconesPagina`, com
  saída num diretório temporário (`fs.mkdtempSync`) e entrada em `tests/fixtures/uploads/`
  (depende de T008, T001):
  - `icone-largo.png` (300×150) gera 32×32, 192×192 e 180×180 **quadrados**, verificados com
    `sharp(...).metadata()`;
  - o pixel do canto (0,0) é transparente (`alpha = 0`) no 32 e no 192, e no 180 é opaco com a
    cor de fundo informada (ex.: `#F5F0E6`);
  - `logo.svg` gera três PNG e nenhum `.svg` no diretório de saída;
  - a mesma imagem com outra cor de fundo muda só o nome do `toque`;
  - rodar duas vezes não regrava os arquivos (mesmo `mtime`).
- [X] T014 [P] [US1] Testes em `tests/unit/vite-plugin-conteudo.test.ts` para
  `tagsIconesPagina` (depende de T010):
  - `null` retorna `''`;
  - com ícone e `base = '/frigobar/'`, as três tags têm `href="/frigobar/_img/…png"`;
  - com `base = '/'`, `href="/_img/…png"`;
  - a tag `apple-touch-icon` não tem atributo `sizes`.
- [X] T015 [US1] E2E em `tests/e2e/hospede.spec.ts` (depende de T009–T012): um teste novo que
  lê `link[rel="icon"][sizes="32x32"]`, `link[rel="icon"][sizes="192x192"]` e
  `link[rel="apple-touch-icon"]` do `<head>`, faz `page.request.get()` de cada `href` e confere
  status 200 e `content-type` `image/png`.

**Checkpoint**: História 1 completa. `npm run build` com as fixtures mostra as três tags, e o
e2e passa. Com o campo removido da fixture, nenhuma tag aparece.

---

## Phase 4: História 2 — Administrador troca o ícone pelo painel (Prioridade: P1)

**Objetivo**: o campo "Ícone da página (favicon)" aparece em **Textos e contatos**, aceita só
os formatos permitidos, orienta sobre a imagem ideal e pode ser esvaziado.

**Teste independente**: no `npm run cms:local`, o campo aparece depois de "Logotipo", recusa
`.gif` com "Use ícone JPEG, PNG, WebP ou SVG." e salva `iconePagina` no `content/site.json`.

### Implementação da História 2

- [X] T016 [US2] Em `src/admin/config.ts`, em `camposTextosContatos()`, logo depois do campo
  `logo`, acrescentar:

  ```ts
  campoImagem('iconePagina', 'Ícone da página (favicon)', {
    required: false,
    pattern: [PADROES.logo, MENSAGENS.icone],
    hint: 'Opcional. Imagem quadrada, de preferência 512×512 px ou mais, com desenho simples e que apareça em fundo claro e escuro. Em branco, o navegador mostra o ícone padrão.',
  })
  ```

  O `pattern` explícito sobrescreve o de `logo: true` para usar a mensagem `MENSAGENS.icone`.
  (depende de T003)
- [X] T017 [P] [US2] Em `src/admin/preview/mesclarConteudo.ts`, `normalizarSite()`: acrescentar
  `iconePagina: texto(dados.iconePagina)`. (depende de T003)
- [X] T018 [P] [US2] Testes em `tests/unit/admin/config.test.ts` (depende de T016):
  - o campo `iconePagina` vem logo depois de `logo`, com `widget: 'image'`, `required: false` e
    `pattern` igual a `[PADROES.logo, MENSAGENS.icone]`;
  - o campo tem o limite de upload `LIMITES.imagemBytes`.
- [X] T019 [P] [US2] Teste em `tests/unit/admin/mesclarConteudo.test.ts`: o rascunho com
  `iconePagina` preenchido é repassado, e vazio vira `undefined`. (depende de T017)
- [X] T020 [P] [US2] Em `docs/guia-administrador.md`: seção "Ícone da página (favicon)". Onde
  fica, imagem recomendada (quadrada, 512×512 px ou mais, desenho simples, contraste em fundo
  claro e escuro), que a troca vale depois de publicar, que o navegador de quem já visitou pode
  mostrar o ícone antigo por um tempo, e como remover.

**Checkpoint**: História 2 completa. Com as Histórias 1 e 2, o hotel troca o ícone sozinho, de
ponta a ponta.

---

## Phase 5: História 3 — Administrador define o título da página (Prioridade: P2)

**Objetivo**: o `<title>` da página pública vem de `tituloPagina`, com "Frigobar · {nome do
hotel}" quando o campo está em branco.

**Teste independente**: build com `tituloPagina` na fixture mostra o título no `<title>`. Sem o
campo, o título é "Frigobar · {nomeHotel}". O painel tem o campo depois de "Nome do hotel".

### Implementação da História 3

- [X] T021 [US3] Em `scripts/vite-plugin-conteudo.ts` (depende de T003; mesmo arquivo de T010,
  então não paralelizar):
  - criar
    `export function tituloEfetivo(site: Conteudo['site']): string { return site.tituloPagina ?? \`Frigobar · ${site.nomeHotel}\`; }`;
  - no `transformIndexHtml`, substituir `%TITULO_PAGINA%` por `escaparHtml(tituloEfetivo(site))`;
  - incluir o marcador na condição de saída antecipada.
- [X] T022 [US3] Em `index.html`: trocar `<title>Frigobar · %NOME_HOTEL%</title>` por
  `<title>%TITULO_PAGINA%</title>`. A `<meta name="description">` continua com `%NOME_HOTEL%`.
  (depende de T021)
- [X] T023 [US3] Em `src/admin/config.ts`, em `camposTextosContatos()`, logo depois de
  `nomeHotel`, acrescentar
  `campoTexto('tituloPagina', 'Título da página', 60, { hint: 'Opcional. Aparece na aba do navegador, nos favoritos e como nome do atalho na tela inicial. Em branco: Frigobar · {nome do hotel}.' })`.
  O widget `string` já é de uma linha. Se T016 estiver em andamento no mesmo arquivo, faça um
  depois do outro. (depende de T003)
- [X] T024 [US3] Em `src/admin/preview/mesclarConteudo.ts`, `normalizarSite()`: acrescentar
  `tituloPagina: texto(dados.tituloPagina)`. Mesmo arquivo de T017: faça depois dela.
  (depende de T003)
- [X] T025 [US3] Em `tests/fixtures/content/site.json`: acrescentar
  `"tituloPagina": "Menu · Andrade Hotéis"` logo depois de `"nomeHotel"`. (depende de T003)
- [X] T026 [P] [US3] Testes em `tests/unit/vite-plugin-conteudo.test.ts` (depende de T021):
  - `tituloEfetivo` sem `tituloPagina` retorna `"Frigobar · Andrade Hotéis"`;
  - com `tituloPagina` retorna o título;
  - `conteudoPlugin(dirFixtures).transformIndexHtml` sobre um HTML com
    `<title>%TITULO_PAGINA%</title>` produz `<title>Menu · Andrade Hotéis</title>`;
  - um site com `tituloPagina: 'Café & Cia <24h>'` produz `Café &amp; Cia &lt;24h&gt;`;
  - HTML sem marcadores (como o do painel) volta idêntico.
- [X] T027 [P] [US3] Testes em `tests/unit/admin/config.test.ts` e
  `tests/unit/admin/mesclarConteudo.test.ts` (depende de T023, T024):
  - `tituloPagina` vem logo depois de `nomeHotel`, com `widget: 'string'`, `required: false` e
    `pattern` de até 60 caracteres;
  - `normalizarSite` repassa `tituloPagina`.
- [X] T028 [US3] E2E em `tests/e2e/hospede.spec.ts`: `await expect(page).toHaveTitle('Menu · Andrade Hotéis')`.
  (depende de T022, T025)
- [X] T029 [US3] Em `docs/guia-administrador.md`: seção "Título da página". Onde aparece,
  limite de 60 caracteres e o valor usado quando o campo fica em branco. Mesmo arquivo de T020:
  faça depois dela.

**Checkpoint**: as três histórias estão funcionando e podem ser testadas cada uma por conta
própria.

---

## Phase 6: Polish e itens transversais

- [X] T030 Atualizar o contrato vivo
  `specs/001-pagina-publica-frigobar/contracts/content-files.md`: incluir `tituloPagina` e
  `iconePagina` no exemplo de `content/site.json` e uma subseção "Ícone e título da página
  (feature 003)" com a tabela e as garantias de
  [contracts/content-files.md](contracts/content-files.md).
- [X] T031 [P] Em `CLAUDE.md`, acrescentar a seção "Decisões técnicas (feature 003 — ver
  `specs/003-favicon-titulo-pagina/plan.md`)":
  - `tituloPagina` e `iconePagina` ficam no `site.json`;
  - os ícones são gerados por `scripts/icones-pagina.ts` em 3 PNG (32/192 transparentes, 180 com
    `cores.fundo`) e gravados em `src/generated/icones-pagina.json`;
  - o `<head>` é montado no `vite-plugin-conteudo.ts`;
  - o painel não recebe ícone.
- [X] T032 Rodar os gates com as fixtures: `npm run lint`, `npm run typecheck`, `npm test`,
  `npm run build`, `npm run test:e2e` e `npm run size` (JS público sem acréscimo). Rodar também
  o `npm run build` com `PAGES_BASE_PATH=/` e conferir os `href` (quickstart, passo 2). Registrar
  em `specs/003-favicon-titulo-pagina/validacao.md` > "Gates automatizados".
- [X] T033 Executar o passo 4 do [quickstart.md](quickstart.md) (painel local) e registrar em
  `validacao.md` > "Painel (manual)". Descartar depois as mudanças de teste em `content/` e
  `public/uploads/`.
- [X] T034 Listar em `validacao.md` > "Pendências" as conferências manuais pós-publicação do
  passo 5 do quickstart:
  - aba e atalho na tela inicial no Chrome Android, Safari iPhone e Chrome computador;
  - `menu.andradehoteis.com.br` depois que o DNS for corrigido;
  - Lighthouse mobile ≥ 90 e LCP < 2,5 s.

---

## Dependências e ordem de execução

### Dependências entre fases

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depois do Setup; bloqueia todas as histórias.
- **História 1 (Phase 3)**: depois da Phase 2. É o MVP.
- **História 2 (Phase 4)**: depois da Phase 2. Testável sozinha pelo painel; para o ícone chegar
  ao hóspede, precisa da História 1.
- **História 3 (Phase 5)**: depois da Phase 2. Independente das Histórias 1 e 2.
- **Polish (Phase 6)**: depois das histórias desejadas.

### Dentro de cada história

- Tipos e geração antes do plugin; plugin antes do `index.html`; fixtures antes do e2e.
- Testes unitários logo depois da tarefa que testam.

### Arquivos compartilhados (evite paralelizar)

| Arquivo | Tarefas (nesta ordem) |
|---|---|
| `src/content/schema.ts` | T003 |
| `scripts/optimize-images.ts` | T004 → T009 |
| `scripts/vite-plugin-conteudo.ts` | T010 → T021 |
| `index.html` | T011 → T022 |
| `src/admin/config.ts` | T016 → T023 |
| `src/admin/preview/mesclarConteudo.ts` | T017 → T024 |
| `tests/fixtures/content/site.json` | T012 → T025 |
| `tests/unit/vite-plugin-conteudo.test.ts` | T014 → T026 |
| `tests/unit/admin/config.test.ts` e `mesclarConteudo.test.ts` | T018/T019 → T027 |
| `tests/e2e/hospede.spec.ts` | T015 → T028 |
| `docs/guia-administrador.md` | T020 → T029 |

---

## Exemplos de paralelismo

### Phase 1

```text
T001 Criar tests/fixtures/uploads/icone-largo.png
T002 Criar specs/003-favicon-titulo-pagina/validacao.md
```

### Phase 2 (depois de T003 e T004)

```text
T005 Testes de schema em tests/unit/schema.test.ts
T006 Teste de listarMidias em tests/unit/validate-content.test.ts
```

### História 1

```text
T007 Tipos em src/images/icones.ts   (em paralelo com T012, que depende só de T001/T003)
# depois de T008 e T010:
T013 tests/unit/icones-pagina.test.ts
T014 tests/unit/vite-plugin-conteudo.test.ts
```

### História 2 (em paralelo com a História 1)

```text
T016 src/admin/config.ts
T017 src/admin/preview/mesclarConteudo.ts
T020 docs/guia-administrador.md
```

---

## Estratégia de implementação

### MVP (História 1)

1. Phase 1 e Phase 2.
2. Phase 3 (História 1): com `iconePagina` preenchido à mão no `content/site.json`, a página
   publicada já mostra o ícone.
3. **Parar e validar**: build com as fixtures, e2e e conferência num celular.

### Entrega incremental

1. Setup + Foundational.
2. História 1: o ícone aparece para o hóspede.
3. História 2: o hotel troca o ícone pelo painel. Com as Histórias 1 e 2, a necessidade original
   está atendida.
4. História 3: título configurável.
5. Polish: contrato vivo, `CLAUDE.md`, gates e validação.

### Observação sobre o PR

As três histórias são pequenas e mexem nos mesmos arquivos (schema, plugin, config do CMS).
Entregue tudo num único PR para a `main`, com commits por fase.
