# Pesquisa (Fase 0): Painel no Sveltia CMS e todos os textos editáveis

Fontes: documentação do Sveltia CMS (sveltiacms.app/en/docs: start, api, api/initialization,
api/field-types, api/preview-templates, fields/relation, fields/file, media/internal, workflows,
workflows/editorial, workflows/local, backends/github, customization, ui), README e issue #709 do
repositório sveltia/sveltia-cms. Consultado em 2026-12-11; a versão mais recente era a 5.7.1.

## R0. Teste prévio (gate): rascunho como PR com o login atual

- **Decisão**: assim que o painel novo funcionar localmente (US1) e **antes do merge**, um teste
  com login real (tarefa T022). Ele usa o Sveltia com a configuração da feature, que já usa o
  Worker `sveltia-cms-auth` (ver `docs/configuracao-cms.md`), e confere:
  1. salvar cria a branch `cms/catalogo/catalogo` e um PR em rascunho;
  2. o CI roda pelo caminho rápido (só `content/`);
  3. "Publicar" faz o merge depois que o check `ci` passa;
  4. `public_folder: 'uploads'` grava caminhos `uploads/...`, sem barra no início;
  5. o Sveltia preserva campos do JSON que a configuração não declara (informativo: o painel
     publicado declara todos os campos de qualquer forma);
  6. uma conta sem acesso ao repositório não consegue salvar.
- **Se o teste passar**: `publish_mode: editorial_workflow`, como hoje.
- **Se falhar no rascunho como PR**: `publish_mode: simple` no painel publicado, como decidido na
  spec (exceção da FR-004). Faltam então o aviso no painel e a nota no guia ("Salvar publica na
  hora"). E, principalmente, a regra da `main` exige PR: o responsável pelo repositório precisa
  liberar ("bypass") a gravação direta **só** para as contas de quem edita pelo painel. Sem isso,
  salvar falha. PRs de código continuam com o CI completo, e o deploy valida o conteúdo antes de
  publicar (os mesmos passos do caminho rápido).
- **Pré-requisito no GitHub**: o Sveltia publica ativando o *auto-merge* do PR enquanto o check
  obrigatório `ci` não termina. Ele verifica a cada 10 s, por até 1 h. A opção
  *Allow auto-merge* tem que estar ligada nas configurações do repositório (vai para
  `docs/configuracao-cms.md`).
- **Por quê**: a documentação descreve o recurso, mas não diz desde qual versão ele existe. Em
  março de 2026 ele ainda não existia. Só um teste real cobre o login, o CI e a proteção da
  `main` juntos.

## R1. Como instalar e iniciar

- **Decisão**: usar o pacote npm `@sveltia/cms`, empacotado pelo Vite na entrada `admin/index.html`
  que já existe. O código chama `CMS.init({ config })` com `load_config_file: false`. No npm, a
  inicialização manual já é o padrão.
- **Por quê**: o painel continua sem CDN e sem script externo, e a versão fica travada no
  `package-lock.json`, como hoje com o Decap. A configuração continua em TypeScript
  (`criarConfig`), importando `PADROES` do schema.
- **Alternativas**: script do unpkg (depende de CDN e de versão flutuante); `config.yml` (perde o
  `PADROES` compartilhado e a troca local/produção feita em código).

## R2. React: o Sveltia traz o React dele

- **Fato**: o Sveltia embute o React 19 dele para renderizar campos e pré-visualizações próprias.
  Hooks importados de outra cópia do React quebram ("Invalid hook call"). A pré-visualização é um
  `<iframe>` isolado, e o componente recebe `document` e `window` por props.
- **Decisão**: usar **"ilhas" React**. Para o Sveltia, cada campo próprio e a pré-visualização são
  um componente de classe mínimo, sem hooks e sem JSX nosso. Esse componente cria um `<div>` com
  `CMS.React.createElement` e, no `componentDidMount`, monta ali dentro uma raiz do **nosso**
  React (`createRoot` do `react-dom`). A cada atualização das props, ele renderiza de novo a
  nossa raiz. Um único utilitário faz isso: `src/admin/ilha.ts`.
  - **Campos**: o `isValid` do Sveltia chama o `isValid` do componente interno, por ref.
  - **Pré-visualização**: a raiz é criada dentro do `document` do iframe. O `PagePreview` e o
    `App` continuam iguais, com os hooks de hoje.
- **Por quê**: as duas cópias do React nunca se misturam. Nenhum componente da página pública
  precisa saber do Sveltia, e os testes continuam usando o nosso React.
- **Custo**: duas cópias do React no **painel** (cerca de 60 KB gzip a mais). Isso não afeta a
  página pública.
- **Alternativas**:
  - Alias `react` → `CMS.React` no build do painel. Exige simular `react/jsx-runtime` e
    `react-dom`, e o `lucide-react` importa `react` por conta própria. Frágil.
  - Reescrever os campos sem hooks. Não resolve a pré-visualização, que usa o `App` inteiro.

## R3. Campos próprios: props diferentes no Sveltia

| Decap (hoje)                              | Sveltia                                                         |
| ----------------------------------------- | --------------------------------------------------------------- |
| `getEntry()` → rascunho                   | prop `entry` (Immutable Map), atualizada a cada mudança         |
| `onOpenMediaLibrary` + `mediaPaths`       | `pickFile({ kind, accept })` → `{ value, file }` ou `null`      |
| `getAsset(caminho).fileObj`               | `getAsset` (mesmo uso) e o `file` vindo do `pickFile`           |
| `isValid()` → `{ error: { message } }`    | igual (aceita também uma Promise)                               |
| `registerLocale` / `locale: 'pt'`         | sem efeito: o idioma vem do navegador (pt-BR disponível)        |

- **Decisão**: `lerDoRascunho` (`src/admin/widgets/comum.ts`) passa a ler `props.entry`. O
  `FontWidget` troca a biblioteca de mídia pelo `pickFile({ kind: 'file', accept:
  '.woff2,.woff,.ttf,.otf' })` e valida o tamanho com `file.size`. O pacote `decap-cms-locales`
  e o `registerLocale` saem do projeto.
- **Causa provável do problema da fonte (US4)**: o `FontWidget` dependia de `mediaPaths` e de
  `onRemoveInsertedMedia`. São props internas do Decap, e a biblioteca de mídia dele filtra
  imagens. No Sveltia isso deixa de existir. A US4 é validada com um envio real (quickstart, C6).

## R4. Textos das faixas em Textos (`site.json`), com a seção escolhida por relação

- **Decisão**: título, descrição e pílula da faixa vão para `site.json`, numa lista `textosSecoes`
  (`{ secao, titulo?, descricao?, destaque? }`). `secao` é um campo **relation** do Sveltia que
  lista as seções do arquivo do catálogo (`collection: catalogo`, `file: catalogo`,
  `value_field: '{{secoes.*.id}}'`, `display_fields: ['{{secoes.*.nome}}']`).
- **No build e na pré-visualização**, `aplicarTextosSecoes(conteudo)` (função pura em
  `src/content/textos.ts`) copia esses textos para as seções. Componentes e `derive.ts` continuam
  lendo `secao.titulo`, `secao.descricao` e `secao.destaque`, como hoje.
- **Limite conhecido**: a relação só lista seções já salvas no catálogo publicado. A spec foi
  ajustada nos casos-limite: uma seção nova recebe textos depois de publicada.
- **Por quê**: a área Textos é o arquivo `site.json`. Um campo próprio só lê o arquivo aberto, e
  a relação é o recurso padrão para apontar para outro arquivo.
- **Alternativas**:
  - Duas entradas do painel apontando para o mesmo `catalog.json`. Não dá para saber se o Sveltia
    preserva os campos que uma entrada não declara: risco de apagar dados.
  - Deixar em Seções. Rejeitado na sessão de esclarecimentos.

## R5. Migração do conteúdo publicado (FR-002)

- **Decisão**: o próprio PR da feature migra `content/*.json` e as fixtures:
  - os textos das faixas vão para `site.textosSecoes`;
  - os avisos das seções viram os dois avisos-padrão, e cada seção aponta para o seu.

  O `secaoSchema` deixa de aceitar `titulo`, `descricao` e `destaque`. Se aparecerem, o erro diz
  em português "O título da faixa agora fica em Textos". O hotel não edita nada à mão.
- **Rascunhos abertos no Decap**: o Sveltia reconhece PRs pelo rótulo. Usar
  `cms_label_prefix: 'decap-cms/'` manteria os rascunhos antigos visíveis. Mesmo assim, um
  rascunho antigo do catálogo falharia no schema novo. O guia manda publicar ou descartar os
  rascunhos **antes** do merge desta feature (quickstart, passo 0). O prefixo fica o padrão do
  Sveltia.
- **Alternativas**: schema aceitando os campos antigos (no catálogo e em Textos ao mesmo tempo, o
  que confunde); script de migração no build (lógica permanente para um evento único).

## R6. Textos de sistema no conteúdo

- **Decisão**: `site.json` ganha um objeto `textos`, com campos planos opcionais agrupados no
  painel (inventário completo em [data-model.md](data-model.md)).
  - **Padrões**: ficam em `src/content/textosPadrao.ts` (sucessor de `src/components/textos.ts`).
    O schema completa os padrões no build, e a página recebe tudo resolvido.
  - **Nos componentes**: os textos chegam por um contexto React (`TextosContext`, montado no
    `App`). Assim a pré-visualização mostra o rascunho sem mudança nos componentes além do
    `useTextos()`.
- **Marcadores**: `{n}` (número), `{termo}` (busca) e `{categoria}` (nome acessível de "Ver os N
  itens"). Uma função pura, `preencher(modelo, valores)`, troca os marcadores. O schema exige o
  marcador onde ele é obrigatório. Marcador desconhecido aparece como texto comum.
- **Singular e plural**: campos separados (`contagemUm` e `contagemVarios`; `quantidadeUm` e
  `quantidadeVarios`).
- **Nomes das etiquetas**: `textos.etiquetas` (objeto com uma chave por id de etiqueta). Ícone,
  cor e id continuam em `src/icons/tags.ts`. A busca usa o nome resolvido.
- **Aviso de álcool**: continua em `src/icons/tags.ts` (esclarecimento da spec).
- **Por quê**: campos planos com padrão no schema mantêm o JSON pequeno. Um `site.json` antigo,
  sem `textos`, gera exatamente a página de hoje (SC-004). O contexto evita passar textos por
  props em toda a árvore.

## R7. Aviso de pagamento por item, com avisos-padrão

- **Decisão**:
  - `catalog.json` ganha `avisos[]`: `{ id, nome, titulo?, texto }`. O `id` vem do widget
    `identificador`, e a lista aceita até 20 itens.
  - Item e seção ganham o campo `aviso`, que pode ser `{ padrao: id }` ou
    `{ titulo?, texto }`. Ausente, o item usa a seção e a seção fica sem aviso.
  - O painel usa um widget próprio, `aviso` (ilha), com três opções: "Usar o texto da seção",
    "Aviso-padrão" (lista lida do rascunho por `entry`) e "Texto próprio" (título e texto).
  - **Compatibilidade**: um `aviso` em texto puro na seção (formato de hoje) vira `{ texto }` no
    schema.
- **Resolução** (`resolverAviso` em `derive.ts`): primeiro o item, depois a seção, senão nenhum.
  Um aviso-padrão órfão passa para o nível seguinte. O título é o do texto em uso, senão
  `textos.tituloAviso` (vazio por padrão: caixa sem título, como hoje).
- **Por quê**: os avisos-padrão ficam no mesmo arquivo dos itens, e por isso o item enxerga os
  criados no rascunho (spec, US3, cenário 7). O mesmo modelo serve para item e seção.
- **Alternativas**:
  - Três campos soltos no item (modo, id, texto). Sem visibilidade condicional no Sveltia, o
    painel mostraria tudo sempre.
  - Avisos-padrão em `site.json`. O item não os enxergaria no rascunho.

## R8. Ícone próprio de categoria

- **Decisão**: a categoria ganha `iconeArquivo` opcional (SVG ou PNG em `uploads/`). Quando
  preenchido, ele substitui o `icone` da lista. O painel usa o campo `image` padrão, com
  `accept: '.svg,.png'`.
- **Na página**, o `IconeCategoria` mostra:
  - **SVG**: um `<span>` com `mask-image: url(...)` e fundo `currentColor`. Assim o ícone segue a
    cor da seção, como os ícones da lista.
  - **PNG**: um `<img>`, com as cores do arquivo.
  - Nos dois casos, `aria-hidden`, no mesmo tamanho dos ícones da lista.
- **CSP**: a página já permite `style-src 'unsafe-inline'` e `img-src 'self'`. O SVG nunca é
  inserido no HTML, então script dentro do arquivo não executa.
- **Arquivo ausente**: o build avisa e usa o `icone` da lista, ou o padrão (FR-026). O `icone` da
  lista continua obrigatório e serve de reserva.
- **Alternativas**: inserir o SVG inline no HTML (exige sanitizar o arquivo); converter para PNG
  no build (perde a cor da seção).

## R9. Edição local

- **Decisão**: o `decap-server` e o `concurrently` saem do projeto. `npm run cms:local` passa a ser
  só o `vite`.
- **Uso**: o painel em `http://localhost:5173/admin/` oferece "Trabalhar com repositório local", que
  abre a pasta do projeto pelo navegador (Chrome, Edge ou Brave).
- **Limpeza**: `PORT` e `VITE_CMS_PORTA_LOCAL` deixam de existir, e a documentação é atualizada.
- **Por quê**: o Sveltia ignora `local_backend` e não aceita o `decap-server`.

## R10. Identidade do painel

- **Decisão**: `logo: { src: <logotipo do site.json>, show_in_header: true }` e
  `app_title: 'Frigobar · <nomeHotel>'`, lidos do conteúdo publicado (`virtual:conteudo`). Isso
  já está disponível no build do painel, no momento do `init`.
- **Por quê**: atende a FR-005 sem campo novo. Se o hotel trocar o logotipo, o painel acompanha
  no próximo deploy.
