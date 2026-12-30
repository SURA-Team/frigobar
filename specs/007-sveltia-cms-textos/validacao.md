# Validação — Feature 007: Sveltia CMS e textos editáveis

**Branch**: `007-sveltia-cms-textos`

## Base e US1 (painel no Sveltia) — 2026-12-23

### Verificações automáticas

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck` | ✅ |
| `npm run lint` (ESLint + Prettier) | ✅ |
| `npm test` (Vitest, a partir de `C:\`) | ✅ 24 arquivos, 346 testes |
| `npm run build` (conteúdo real) | ✅ conclui; aviso de contraste da MIX 24 (4,45:1), como antes |
| `npm run size` | ✅ 91,1 KB gzip (era 90,4 KB na 006; limite 100 KB) |
| `npm run test:e2e` (360 px e 1280 px, com axe) | ✅ 55 testes |
| Equivalência da página (SC-004) | ✅ página e detalhes iguais aos de antes da migração (fixtures e `content/` real) |

`dist/assets` passa a ter ~30 MB: são trechos que o Sveltia só carrega quando precisa (realce de
código, mapas, idiomas). Não entram na página pública e cabem com folga no GitHub Pages.

### Painel compilado, aberto no Chromium (Playwright)

Edição local simulada: a pasta do projeto foi copiada para o armazenamento privado do navegador
(OPFS) e o `showDirectoryPicker` devolve essa pasta. O resto é o painel de verdade (`npm run
build` + `vite preview`).

| Cenário | Resultado |
| --- | --- |
| C1 — abrir o painel | ✅ Em português, com "Frigobar · {nome do hotel}" e o ícone da página na entrada e no topo, sem erro no console. As 3 coleções aparecem, e a do catálogo diz onde ficam os textos das faixas. O botão "Gerar QR code" aparece nas listas e some no editor de um arquivo, onde cobria o rodapé do formulário |
| C2 — abrir cada coleção | ✅ Pré-visualização com os componentes da página (faixa da MIX 24, pílula "No seu quarto" vinda de `textosSecoes`); identificador, paleta, fonte e selo funcionam. Renomear o selo no rascunho atualiza na hora a escolha de selo, sem salvar e sem a verificação a cada 700 ms que o Decap exigia |
| C3 — aviso de contraste | ✅ Bloco amarelo da MIX 24 (4,45:1) na pré-visualização; salvar permitido |
| C12 — fonte própria | ✅ "Fonte própria" → enviar `.woff2` pelo diálogo do painel → amostra no campo e pré-visualização na fonte; salvar grava o arquivo em `public/uploads/` e o `theme.json` com `origem: propria` |
| C15 — painel a 360 px | ✅ Sem rolagem horizontal; editar o nome da seção e salvar grava o arquivo |
| C16 — navegador sem edição local | ✅ Simulado no Chromium sem `showDirectoryPicker`: o próprio Sveltia desativa "Trabalhar com Repositório Local" e avisa "Use o Chrome ou o Edge" (o aviso próprio que estava previsto ficou redundante e foi retirado) |

### Achados e correções durante o teste

- **Logotipo invisível no login**: o logotipo do hotel é branco (feito para o cabeçalho escuro) e
  sumia no fundo claro. O painel usa o **ícone da página** (quadrado, feito para fundo claro e
  escuro) e só sem ele o logotipo.
- **Fonte enviada não salvava** ("Envie o arquivo da fonte."): quando o `onChange` vem de uma
  promessa (o `pickFile`), o Sveltia valida antes de devolver o valor novo ao campo, e a
  validação via o valor anterior. A ilha agora guarda o último valor enviado e renderiza a raiz
  interna com ele antes do `isValid` (teste em `ilha.test.tsx`).
- **Arquivo recém-enviado como `blob:`**: até salvar, o Sveltia guarda no rascunho o endereço
  temporário do arquivo. A pré-visualização mostra esse endereço e não o trata como erro de
  "pasta uploads/".
- **Bancos de fotos** (Pexels, Unsplash…) desligados no diálogo de arquivos
  (`media_libraries: { stock_assets: false }`).
- "Apresentação" e "Texto sobre a cor" passaram a obrigatórios no painel (tinham a opção
  "(Nenhum)", embora tenham valor padrão).

### Gate R0, itens conferidos localmente

- **R0.5 — campos não declarados**: ✅ salvar o catálogo **preserva** `avisos` e o `aviso` das
  seções, que ainda não têm campo no painel. O arquivo salvo passa no `validate-content`. A
  diferença no Git é grande na primeira gravação, sem efeito na página: o painel reordena chaves
  e grava opcionais vazios (`logo: ""`, `cor: ""`).
- **R0.4 — caminho dos arquivos**: ⚠ diferente do previsto. O Sveltia grava `/uploads/...`, com
  barra (a documentação dele diz que sempre acrescenta a barra ao `public_folder`). O schema já
  normaliza para `uploads/...` (base da 007), e a pré-visualização passou a normalizar também.
  Nada a fazer no conteúdo.
- R0.1, R0.2, R0.3 e R0.6 (rascunho como PR, CI pelo caminho rápido, publicar por auto-merge,
  conta sem acesso) dependem de login real: **pendentes (T022)**.

### Dependências

`npm audit` depois da troca: as correções compatíveis foram aplicadas (`cross-spawn` e
`minimatch`, ferramentas de desenvolvimento). Restam 5 alertas (2 altos, 3 moderados), todos na
cadeia `svgo` → `css-select` → `css-what`/`domutils` dentro do `@sveltia/cms`. O `svgo` roda no
navegador de quem edita, ao otimizar um SVG enviado, e o pior caso é um SVG malicioso travar a aba
de quem o enviou. Nada disso entra na página pública. A correção sugerida pelo `npm audit` volta
o Sveltia para a 0.x: não aplicar; acompanhar as versões novas do `@sveltia/cms`.

## US2 (textos editáveis) — 2026-12-23

### Verificações automáticas

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck`, ESLint, Prettier | ✅ |
| `npm test` | ✅ 25 arquivos, 358 testes (inclui a equivalência da T010) |

### Painel compilado, aberto no Chromium (Playwright)

| Cenário | Resultado |
| --- | --- |
| Abas do arquivo | ✅ "Hotel e contatos", "Textos da página" e "Textos das seções"; cada texto com contador e "Vazio = {padrão}" |
| C4 — título da faixa da MIX 24 | ✅ A faixa da pré-visualização muda na hora em que se digita |
| C5 — marcador obrigatório (com `verTodos`) | ✅ "Ver todos" (sem `{n}`) não salva: "Inclua {n} onde entra o número, ex.: Ver os {n} itens". "Mostrar os {n}" salva, e o `site.json` gravado tem só os dois textos alterados; os outros ficam vazios (= padrão) |
| Título das informações gerais | ✅ "Avisos do hotel" aparece na pré-visualização |
| Seção dos textos de faixa | ✅ Escolha entre Frigobar e MIX 24, lidas do catálogo |
| C6 e C7 | ✅ Nos testes de unidade (`textos.test.tsx`, `busca.test.ts`): texto vazio volta ao padrão; etiqueta renomeada aparece no card e no detalhe e é encontrada pela busca |

Ao salvar, o Sveltia volta para a lista da coleção, o mesmo comportamento das outras coleções.

## US3 (aviso de pagamento por item) — 2026-12-23

### Verificações automáticas

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck`, ESLint, Prettier | ✅ |
| `npm test` | ✅ 26 arquivos, 377 testes (inclui a equivalência da T010). Numa rodada com a máquina carregada, 2 testes passaram do limite de 5 s; rodados de novo, passaram |
| `npm run test:e2e` | ✅ 56 testes (novo: o aviso do item vence o da seção, com título; sem aviso, sem caixa) |

### Painel compilado, aberto no Chromium (Playwright), com o `content/` real

| Cenário | Resultado |
| --- | --- |
| C8 — aviso-padrão no item | ✅ "Água mineral sem gás 200ml" (Frigobar, seção com "Pago na recepção") → "Autoatendimento": o detalhe na pré-visualização mostra o texto de autoatendimento. O `catalog.json` salvo tem `aviso: { padrao: "autoatendimento" }` no item, e as seções continuam iguais. O Frigobar real tem um item só; "os outros itens continuam com o aviso da seção" está coberto pelos testes com fixtures (unidade e e2e) |
| C9 — aviso novo no rascunho | ✅ "Adicionar aviso" → "Promoção do dia": aparece na lista do item na hora, sem salvar. Ao salvar, ganha um identificador gerado |
| C10 — título | ✅ Nos testes de componente e e2e: o título do aviso aparece no topo da caixa; sem título, a caixa fica como antes |
| C11 — aviso-padrão excluído e ainda em uso | ✅ Nos testes: o conteúdo continua válido (o build não falha) e o item cai no aviso da seção. No painel, o campo mostra "(aviso-padrão excluído)" e avisa, sem impedir de salvar |

O Sveltia grava `titulo: ""` nos avisos-padrão sem título; o schema trata como ausente.

## US5 (ícone próprio de categoria) — 2026-12-23

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck`, ESLint, Prettier | ✅ |
| `npm test` | ✅ 26 arquivos, 381 testes |
| `npm run test:e2e` (com axe) | ✅ 56 testes; a categoria Snacks das fixtures tem ícone SVG próprio, sem violações de acessibilidade |
| `npm run build` (conteúdo real) e `npm run size` | ✅ 92,4 KB gzip |
| C14 — painel compilado (Chromium) | ✅ Catálogo → Frigobar → "Ícone próprio" → "Procurar": o diálogo só aceita `.svg,.png`. Ao inserir o SVG, a pré-visualização mostra o ícone na cor do texto (branco no botão ativo da barra, cor da seção no título), sem salvar. Ao salvar, `public/uploads/icone-teste.svg` é gravado e `iconeArquivo: "/uploads/icone-teste.svg"` vai para o `catalog.json` |

## Polimento e conferência final — 2026-12-23

| Verificação | Resultado |
| --- | --- |
| `npm run lint` (ESLint + Prettier, inclusive docs) | ✅ |
| `npm run typecheck` | ✅ |
| `npm test` | ✅ 26 arquivos, 381 testes |
| `npm run build` (conteúdo real) | ✅ só o aviso de contraste conhecido da MIX 24 (4,45:1) |
| `npm run size` | ✅ 92,4 KB gzip (limite 100 KB; 90,4 KB na 006) |
| `npm run test:e2e` | ✅ 56 testes |
| `npm run lighthouse` (build das fixtures, como no CI) | ✅ acessibilidade 100, boas práticas 100, desempenho 0,96 / 0,78 / 0,98 nas 3 rodadas (a de 0,78 foi com a máquina carregada; no CI, desempenho só avisa) |

### Cenários do quickstart

| Cenário | Onde está o registro |
| --- | --- |
| C1, C2, C3, C12, C15, C16 | "Base e US1" |
| C4, C5, C6, C7 | "US2" |
| C8, C9, C10, C11 | "US3" |
| C13 — fonte em formato errado ou acima de 2 MB | ✅ Testes do campo (`FontWidget.test.tsx`): arquivo de 3 MB é recusado na hora com "O arquivo tem 3,0 MB; o limite é 2 MB…" e nada é gravado. `.ttc` e imagem são recusados, e o limite fica em 2 MB exatos. O diálogo do painel só oferece `.woff2,.woff,.ttf,.otf`, então um `.zip` nem aparece para escolher |
| C14 — ícone próprio | SVG no painel em "US5"; PNG (imagem com as cores dele, no mesmo tamanho) nos testes de componente |

### Observação fora do escopo da 007

Com o `content/` real, o Lighthouse dá acessibilidade 96: o título "Informações" usa a cor
principal do tema (`#007c70`) sobre o fundo da caixa (`#f5eee7`), com 4,43:1 (mínimo 4,5:1). Nem o
CSS nem o tema mudaram na 007, e a verificação de contraste do tema (7 regras) não cobre esse par.
Pelo Princípio de contraste da constituição v2.0.0 isso é aviso, não bloqueio. Sugestão para uma
feature futura: incluir "cor principal sobre o fundo das caixas" nas regras, ou escurecer um
pouco a cor principal no tema.

## Pendências manuais

- **T022 — Gate R0 com login real** (precisa de quem administra o repositório): seguir a seção
  "Gate R0" do `quickstart.md` e registrar aqui.
- Antes do merge: ligar *Allow auto-merge* e publicar ou descartar os rascunhos antigos do Decap
  (`docs/configuracao-cms.md`, "Migração do Decap para o Sveltia").
