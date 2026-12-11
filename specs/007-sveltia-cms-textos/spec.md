# Feature Specification: Painel no Sveltia CMS e todos os textos editáveis

**Feature Branch**: `007-sveltia-cms-textos`
**Created**: 2026-12-11
**Status**: Draft
**Input**: User description: "Pode fazer o spec specify pra gente poder fazer a migração pro Svelte ao invés do Decap. Só que eu vou querer algumas atenções também na parte da administração. [...] ele não aceitou as fontes que a gente usa. Eu não consegui colocar a fonte personalizada nele. E eu também preciso que todos os textos sejam possíveis alterar dentro de textos. Hoje está faltando alguns textos de banner, por exemplo, o texto da Mix 24 ali do banner não está dando para alterar. Também o texto que fica dentro do cardzinho quando clica no item, ele precisa ser possível alterar, e para cada item. [...] o que a gente mais vai precisar é o item que o valor é na recepção, e o segundo que é o valor no autoatendimento. [...] Não sei se daria para personalizar ícones das categorias. Mas eu preciso que ele tenha a edição de todos os textos que aparecem na tela."

## Contexto

O painel de administração (`/admin/`) usa hoje o Decap CMS. A interface dele é datada e funciona
mal no celular. Também não dá para personalizar a aparência dele de forma estável. O **Sveltia
CMS** substitui o Decap diretamente: lê o mesmo formato de configuração e grava os mesmos arquivos
de conteúdo. A interface é mais moderna, funciona melhor no celular, tem modo claro e escuro e
está em português do Brasil.

Usando o painel, o hotel encontrou lacunas na edição:

- **Textos da faixa das seções.** O título "Conveniência MIX 24" e a descrição da faixa até podem
  ser editados, mas ficam em Catálogo → Seções. O hotel procurou em Textos e concluiu que não
  dava para alterar.
- **Texto do detalhe do item.** O detalhe, que abre ao tocar num item, tem duas caixas. A caixa
  "Disponibilidade" (ex.: "Apenas nas unidades do Rio de Janeiro") já é por item. A outra é o
  **aviso de pagamento** (ex.: "consulte a recepção", "autoatendimento"). Ela não tem título e
  vem da seção, igual para todos os itens dela. Não há como dar um aviso diferente a um item.
- **Textos de sistema.** Os textos da busca, "Informações", "Disponibilidade", "Fechar",
  "Ver os N itens", as mensagens de catálogo vazio e de busca sem resultado, os nomes das
  etiquetas e o aviso de bebida alcoólica estão fixos no código. Hoje a constituição permite isso
  (Princípio III), mas o hotel quer poder mudar todos eles, exceto o aviso legal de álcool (ver
  Clarifications).
- **Fonte própria.** O campo de envio de fonte existe, mas o hotel não conseguiu usar a fonte da
  marca.
- **Ícones das categorias.** Só dá para escolher numa lista fixa.

## Clarifications

### Session 2026-12-11

- Q: Onde ficam no painel os textos da faixa de cada seção (título, descrição e pílula de
  destaque)? → A: Só em Textos, agrupados pelo nome da seção. Saem de Catálogo → Seções, que fica
  com cores, logotipo, apresentação e selo.
- Q: Como deve ser o título da caixa do detalhe do item (hoje fixo "Disponibilidade")? → A: Cada
  aviso-padrão tem título próprio. O texto próprio do item ou da seção também pode ter título.
  Sem título, vale o título geral editável em Textos. **Correção no plano (2026-12-11)**: a
  pergunta partiu de uma premissa errada. "Disponibilidade" é o rótulo de outra caixa, que já é
  por item. O aviso de pagamento não tem título hoje. Por isso, o título geral do aviso começa
  **vazio**: sem título, a caixa fica como hoje. "Disponibilidade" continua sendo o rótulo da
  caixa de disponibilidade, editável em Textos.
- Q: O hotel pode alterar no painel o aviso de bebida alcoólica? → A: Não. O aviso continua fixo
  no código, como texto de sistema (aviso legal). É o único texto da página fora do painel.
- Q: Se o teste mostrar que o rascunho como Pull Request não funciona no Sveltia, o que fazemos?
  → A: A migração segue mesmo assim, com o Sveltia publicando direto: salvar grava na `main` e
  publica, sem rascunho nem revisão. A decisão fica registrada no plano.
- **Correções da análise (2026-12-11)**: a regra da `main` hoje exige PR, então publicar direto
  só funciona com uma liberação na regra (ver FR-004). A antiga expressão "texto-padrão do
  detalhe" passou a se chamar **aviso-padrão**, e o texto da caixa, **aviso de pagamento**.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Editar a página num painel novo, sem perder nada (Priority: P1)

O administrador entra no `/admin/` com a conta do GitHub, como hoje, e encontra um painel novo,
em português, com o logotipo e o nome do hotel. Tudo o que fazia antes continua funcionando:
editar o catálogo, a identidade visual e os textos; ver a pré-visualização fiel à página; receber
os avisos de contraste; salvar um rascunho; publicar; gerar o QR code. O conteúdo já publicado
continua igual, sem ninguém precisar regravar nada.

**Why this priority**: é a base de todas as outras histórias e o pedido principal ("migração pro
Svelte ao invés do Decap"). Sem paridade, o hotel perde funções que já usa.

**Independent Test**: com o conteúdo atual da `main`, entrar no painel novo, alterar o preço de um
item, conferir a pré-visualização, salvar como rascunho, publicar e ver a mudança no ar. A página
publicada antes e depois da migração (sem a mudança de preço) é idêntica.

**Acceptance Scenarios**:

1. **Given** um administrador autorizado, **When** ele abre o `/admin/` e entra com o GitHub,
   **Then** vê o painel em português, com o logotipo e o nome do hotel na tela de entrada e no
   topo.
2. **Given** uma pessoa sem permissão no repositório, **When** ela tenta entrar no painel,
   **Then** não consegue salvar nem publicar nada.
3. **Given** um administrador que alterou um item, **When** ele salva, **Then** a alteração vira
   um rascunho que ainda não aparece no ar, e só aparece depois que ele publica. (Se valer a
   exceção da FR-004, salvar publica direto, e a descrição de cada área do painel, visível
   acima dos campos, avisa isso antes de salvar.)
4. **Given** um rascunho com uma combinação de cores abaixo do contraste mínimo, **When** o
   administrador abre a pré-visualização, **Then** vê o mesmo aviso de contraste de hoje, sem ser
   impedido de publicar.
5. **Given** o painel aberto, **When** o administrador escolhe uma paleta, um ícone, um selo ou
   uma seção, **Then** os campos próprios funcionam como hoje, inclusive listando selos e seções
   criados no próprio rascunho, antes de salvar.
6. **Given** o painel aberto, **When** o administrador clica em "Gerar QR code", **Then** a
   página de QR code abre como hoje.
7. **Given** o conteúdo publicado antes da migração, **When** a feature entra no ar (o próprio
   PR converte os arquivos de conteúdo para o formato novo), **Then** a página é igual à
   anterior, sem o hotel editar nada.
8. **Given** o administrador no celular (a partir de 360 px de largura), **When** ele edita um
   item e salva, **Then** consegue concluir a tarefa sem rolagem horizontal.

---

### User Story 2 - Todos os textos da página na área Textos (Priority: P1)

O administrador quer mudar qualquer texto que o hóspede vê, como o título da faixa da MIX 24, o
rótulo da busca, "Ver os 12 itens", a mensagem de busca sem resultado ou o nome de uma etiqueta.
Ele abre a área **Textos** do painel e encontra todos eles ali, agrupados pela parte da página onde
aparecem, cada um com o texto atual preenchido.

**Why this priority**: é o pedido explícito do hotel ("edição de todos os textos que aparecem na
tela") e a causa da dúvida sobre o banner da MIX 24.

**Independent Test**: listar todos os textos visíveis na página publicada (inventário). Para cada
um, achar o campo correspondente na área Textos, mudar, publicar e ver a mudança no ar.

**Acceptance Scenarios**:

1. **Given** a seção MIX 24 com faixa, **When** o administrador abre Textos, **Then** encontra o
   título, a descrição e a pílula de destaque de cada seção, identificados pelo nome da seção.
2. **Given** a área Textos, **When** o administrador muda "Buscar itens" para "O que você
   procura?", **Then** a pré-visualização e a página publicada mostram o novo texto no campo de
   busca.
3. **Given** a mensagem de contagem com o marcador do número (ex.: "{n} itens encontrados"),
   **When** o hóspede busca e encontra 3 itens, **Then** a página mostra "3 itens encontrados".
4. **Given** um texto de sistema apagado pelo administrador (campo vazio), **When** a página é
   gerada, **Then** ela mostra o texto padrão daquele ponto e nunca fica com um buraco.
5. **Given** uma mensagem que exige o marcador (ex.: a contagem de itens) e um texto sem o
   marcador, **When** o administrador tenta salvar, **Then** o painel explica que o marcador
   precisa estar no texto e mostra um exemplo.
6. **Given** a área Textos, **When** o administrador muda o nome da etiqueta "Contém cafeína"
   para "Com cafeína", **Then** a etiqueta aparece com o novo nome nos cards, no detalhe e na
   busca.

---

### User Story 3 - Aviso de pagamento por item, com avisos-padrão (Priority: P1)

Ao tocar num item, o hóspede vê uma caixa com a forma de pagamento ou de consumo daquele item. O
administrador cadastra no painel **avisos-padrão** reutilizáveis. Os dois principais:

- **Pago na recepção:** "Valores e disponibilidade: consulte a recepção. Os itens consumidos são
  cobrados no check-out."
- **Autoatendimento:** "Os produtos MIX 24 são comercializados no formato de autoatendimento, com
  pagamento antecipado, realizado antes da retirada dos produtos."

Em cada item, ele escolhe um aviso-padrão, escreve um texto próprio ou deixa sem escolha. Sem
escolha, vale o texto da seção, como hoje.

**Why this priority**: é um pedido explícito ("para cada item") e corrige a cobrança informada ao
hóspede, que hoje só pode variar por seção.

**Independent Test**: criar os dois avisos-padrão, aplicar "Autoatendimento" a um item do
Frigobar e "Pago na recepção" a um da MIX 24, e conferir o detalhe dos dois itens e de um terceiro
sem escolha.

**Acceptance Scenarios**:

1. **Given** os avisos-padrão "Pago na recepção" e "Autoatendimento", **When** o administrador
   abre um item, **Then** pode escolher um deles numa lista, escrever um texto próprio ou deixar
   "Usar o texto da seção".
2. **Given** um item com o aviso-padrão "Autoatendimento", **When** o hóspede abre o detalhe,
   **Then** a caixa mostra o título e o texto de "Autoatendimento", seja qual for a seção do item.
   Se o aviso-padrão não tiver título, a caixa usa o título geral do aviso (vazio por padrão: sem
   título, como hoje).
3. **Given** um aviso-padrão usado em 20 itens, **When** o administrador muda o texto dele e
   publica, **Then** os 20 itens mostram o texto novo.
4. **Given** um item que usa um aviso-padrão que foi excluído, **When** a página é gerada,
   **Then** o build não falha e o item mostra o texto da seção.
5. **Given** um item sem escolha numa seção sem aviso, **When** o hóspede abre o detalhe,
   **Then** a caixa não aparece, como hoje.
6. **Given** a lista de seções, **When** o administrador define o texto padrão de uma seção,
   **Then** ele pode escolher um dos avisos-padrão ou escrever um texto próprio, como no item.
7. **Given** um aviso-padrão criado no rascunho e ainda não salvo, **When** o administrador abre
   um item no mesmo rascunho, **Then** o aviso-padrão novo já aparece na lista.

---

### User Story 4 - Usar a fonte da marca (Priority: P2)

O administrador envia o arquivo da fonte do hotel (WOFF2, WOFF, TTF ou OTF) na Identidade visual,
para os títulos, para os textos ou para os dois. A pré-visualização passa a usar a fonte na hora,
e a página publicada também.

**Why this priority**: o hotel tentou e não conseguiu. Mas a página funciona bem com as fontes da
lista enquanto isso não fica pronto.

**Independent Test**: enviar um arquivo de fonte para os títulos, conferir a pré-visualização,
publicar e verificar no ar que os títulos usam a fonte enviada.

**Acceptance Scenarios**:

1. **Given** a Identidade visual, **When** o administrador escolhe "Fonte própria" e envia um
   arquivo WOFF2 de até 2 MB com um nome, **Then** a amostra e a pré-visualização mostram o texto
   nessa fonte.
2. **Given** a fonte própria publicada, **When** o hóspede abre a página, **Then** os títulos (ou
   textos) usam a fonte enviada.
3. **Given** um arquivo em formato não aceito ou acima do limite, **When** o administrador tenta
   enviar, **Then** o painel explica o motivo e não salva o arquivo.
4. **Given** uma fonte própria cujo arquivo não carrega no celular do hóspede, **When** a página
   abre, **Then** o texto aparece numa fonte de reserva legível, nunca invisível.

---

### User Story 5 - Ícone próprio para uma categoria (Priority: P3)

Além dos ícones da lista, o administrador pode enviar uma imagem própria (SVG ou PNG) como ícone
de uma categoria.

**Why this priority**: o hotel perguntou se daria ("não sei se daria"). É um extra que melhora a
identidade, mas não bloqueia o uso.

**Independent Test**: enviar um SVG como ícone da categoria "Bebidas" e conferir o ícone na barra
de categorias e no título da categoria, na pré-visualização e no ar.

**Acceptance Scenarios**:

1. **Given** uma categoria, **When** o administrador escolhe "Ícone próprio" e envia um SVG ou
   PNG, **Then** o ícone aparece no lugar onde hoje aparece o ícone da lista.
2. **Given** um ícone próprio em SVG de uma cor só, **When** a página é exibida, **Then** ele
   segue a cor da seção, como os ícones da lista.
3. **Given** um ícone próprio em PNG, **When** a página é exibida, **Then** ele aparece com as
   cores originais, no mesmo tamanho dos ícones da lista.
4. **Given** um ícone próprio removido do repositório, **When** a página é gerada, **Then** a
   categoria usa o ícone padrão e o build não falha.

---

### Edge Cases

- **Rascunho aberto no Decap na hora da troca.** Rascunhos (PRs) abertos antes da migração
  continuam abertos no GitHub. A documentação explica como publicá-los ou descartá-los.
- **Seção nova ou excluída.** Uma seção criada em Seções aparece em Textos para receber título,
  descrição e pílula depois que o catálogo com ela é publicado (são arquivos diferentes no
  painel). Até lá, a faixa da seção nova não tem título e mostra só logotipo e cores. Os textos de
  uma seção excluída deixam de aparecer e não quebram o build.
- **Aviso-padrão vazio.** Um aviso-padrão sem texto não pode ser salvo. O painel exige o texto.
- **Texto próprio e aviso-padrão ao mesmo tempo.** O item escolhe um modo só: aviso-padrão, texto
  próprio ou o texto da seção. Não há combinação.
- **Marcador de número em texto que não o usa.** Um marcador num texto que não recebe número
  aparece como texto comum. A dica de cada campo diz quais marcadores ele aceita, e o painel
  deixa salvar.
- **Texto muito longo.** Cada texto tem limite de tamanho coerente com o lugar onde aparece (ex.:
  rótulo de botão curto, aviso mais longo). Acima do limite, o painel não deixa salvar e diz o
  limite.
- **Edição local sem navegador compatível.** Quem edita localmente num navegador sem o recurso de
  abrir pastas (ex.: Firefox ou Safari) vê uma mensagem com os navegadores que funcionam.
- **Painel fora do ar.** Se o painel ou o login estiverem indisponíveis, a página publicada
  continua no ar, igual (Princípio II).

## Requirements *(mandatory)*

### Functional Requirements

**Painel (migração)**

- **FR-001**: O painel de administração MUST passar a ser o Sveltia CMS, no mesmo endereço
  (`/admin/`).
- **FR-002**: O painel MUST editar os mesmos arquivos de conteúdo de hoje (`content/*.json`). O
  conteúdo publicado antes da migração MUST ser convertido para o formato novo no próprio PR da
  feature, sem o hotel editar nada, e MUST gerar a mesma página de antes.
- **FR-003**: Entrar no painel MUST continuar exigindo uma conta do GitHub com permissão no
  repositório, usando o serviço de login gratuito que já existe. Nenhum segredo MUST ir para os
  arquivos publicados.
- **FR-004**: Toda alteração salva no painel publicado MUST virar um rascunho revisável (Pull
  Request) que só chega ao ar ao ser publicado. O caminho rápido de verificação para alterações só
  de conteúdo MUST continuar valendo. **Exceção**: se o teste prévio mostrar que o rascunho como
  Pull Request não funciona no Sveltia, o painel MUST publicar direto (salvar grava na `main`).
  Nesse caso:
  - toda alteração MUST continuar registrada no histórico do Git (quem, quando, o quê) e poder
    ser desfeita;
  - conteúdo inválido MUST continuar falhando o build, e o hóspede continua vendo a última versão
    válida. O deploy já roda a mesma validação e o mesmo build do caminho rápido; para conteúdo,
    nenhuma verificação se perde, só a revisão antes de publicar;
  - a regra de proteção da `main` MUST liberar a gravação direta só para as contas de quem edita
    pelo painel. Mudanças de código continuam passando por PR com o CI completo. Mexer nessa
    regra é decisão do responsável pelo repositório e fica registrada em `validacao.md`;
  - o painel MUST deixar claro ao administrador que salvar publica na hora, na descrição de cada
    área, visível antes de salvar.
- **FR-005**: O painel MUST abrir em português do Brasil num navegador configurado em português
  (o idioma do painel segue o do navegador e pode ser trocado nas configurações dele; a
  documentação explica como). O painel MUST mostrar o logotipo e o nome do hotel na tela de
  entrada e no topo.
- **FR-006**: A pré-visualização MUST mostrar o rascunho com a mesma aparência da página pública,
  incluindo cores, fontes, seções, detalhe do item e avisos de contraste.
- **FR-007**: Os campos próprios de hoje (paleta, fonte, ícone, identificador, selo e seção) MUST
  continuar funcionando, inclusive listando selos, seções e avisos-padrão criados no rascunho
  antes de salvar.
- **FR-008**: O atalho "Gerar QR code" MUST continuar disponível no painel.
- **FR-009**: A página pública MUST NOT depender do painel: o build e a página não mudam de
  comportamento por causa da troca, e o tamanho do código da página pública não aumenta por
  causa dela.
- **FR-010**: A edição local (no computador de quem desenvolve) MUST continuar possível, com
  instruções atualizadas na documentação.

**Textos**

- **FR-011**: Todo texto visível ao hóspede MUST ser editável no painel. Isso inclui conteúdo do
  hotel, textos das faixas das seções, textos de sistema (busca, contagens, mensagens de estado,
  rótulos de botões, título "Informações", rótulo "Disponibilidade", título geral do aviso de
  pagamento, "Fechar") e nomes das etiquetas. A única exceção é o aviso de bebida alcoólica, que continua fixo no código como aviso
  legal e não aparece no painel.
- **FR-012**: A área **Textos** do painel MUST reunir os textos da página que não pertencem a um
  item, categoria, selo ou aviso-padrão, agrupados pela parte da página onde aparecem (topo,
  busca, seções, catálogo, detalhe do item, informações, rodapé, etiquetas). Os textos de cada
  seção MUST aparecer identificados pelo nome da seção. Nome, descrição e disponibilidade de
  itens e categorias e os avisos-padrão continuam no Catálogo, junto do que descrevem.
  Título, descrição e pílula de destaque da faixa das seções MUST ser editados só na área Textos,
  e não mais em Catálogo → Seções.
- **FR-013**: Os textos que hoje estão no código MUST ter como padrão o texto atual. Um campo vazio
  MUST fazer a página usar o padrão.
- **FR-014**: Textos com número ou com o termo buscado MUST usar um marcador visível e explicado no
  painel (ex.: `{n}` para o número, `{termo}` para o termo da busca). Quando o marcador for
  obrigatório e faltar, o painel MUST impedir salvar e mostrar um exemplo. O build MUST recusar o
  mesmo erro, caso o arquivo seja editado fora do painel.
- **FR-015**: Mensagens com número MUST permitir um texto para "1" e outro para os demais
  números (ex.: "1 item encontrado" / "{n} itens encontrados").
- **FR-016**: O nome acessível de botões e campos (lido pelo leitor de tela) MUST acompanhar o
  texto editado, sem deixar de distinguir botões repetidos (ex.: "Ver os 12 itens de Bebidas").

**Aviso de pagamento do item**

- **FR-017**: O administrador MUST poder cadastrar avisos-padrão (avisos de pagamento reutilizáveis), cada um com
  um nome (para a escolha no painel), um título opcional e um texto (exibidos ao hóspede). O
  conteúdo inicial MUST trazer "Pago na recepção" e "Autoatendimento", com os textos que estão
  hoje nas seções Frigobar e MIX 24.
- **FR-018**: Cada item MUST poder usar um aviso-padrão, um texto próprio (com título opcional) ou
  o texto da seção. O padrão é usar o texto da seção.
- **FR-019**: A seção MUST poder usar um aviso-padrão ou um texto próprio (com título opcional)
  como texto de detalhe dos seus itens. O texto que cada seção tem hoje MUST ser mantido sem
  edição manual.
- **FR-019a**: A caixa do aviso de pagamento MUST mostrar o título do texto em uso. Sem título,
  MUST mostrar o título geral do aviso, editável em Textos. Esse título geral começa vazio, e sem
  nenhum título a caixa fica como hoje, sem título.
- **FR-020**: Um item ou seção que aponta para um aviso-padrão excluído MUST cair no próximo
  nível (item → seção → nenhum) sem quebrar o build.
- **FR-021**: Sem texto em nenhum nível, a caixa do detalhe MUST NOT aparecer.

**Fonte própria**

- **FR-022**: O administrador MUST conseguir enviar uma fonte própria (WOFF2, WOFF, TTF ou OTF, até
  2 MB) para títulos e/ou textos pelo painel, com amostra imediata.
- **FR-023**: A fonte própria MUST ser aplicada na pré-visualização e na página publicada. Se ela
  não carregar, o texto MUST aparecer numa fonte de reserva legível, sem ficar invisível.

**Ícone de categoria**

- **FR-024**: Cada categoria MUST poder usar um ícone da lista (como hoje) ou um ícone próprio
  enviado (SVG ou PNG).
- **FR-025**: Ícone próprio em SVG de uma cor MUST seguir a cor da seção. Em PNG, MUST manter as
  cores originais. Nos dois casos, o ícone MUST ter o mesmo tamanho dos ícones da lista.
- **FR-026**: Um ícone próprio cujo arquivo não existe no repositório ou passa de 200 KB MUST
  fazer a categoria usar o ícone da lista, com aviso no build e sem quebrá-lo. Um arquivo de
  formato diferente de SVG ou PNG MUST ser recusado no envio pelo painel e é erro de validação
  (como as outras imagens).

### Key Entities

- **Textos da página**: conjunto de todos os textos de interface e de sistema da página (busca,
  contagens, mensagens, rótulos, nomes das etiquetas), cada um com padrão e,
  quando necessário, versão para "1" e para "vários" e marcador obrigatório.
- **Seção** (existente): ganha a escolha do aviso de pagamento (aviso-padrão ou próprio). Título,
  descrição e pílula da faixa passam a ser editados na área Textos.
- **Aviso-padrão** (antes chamado "texto-padrão do detalhe"): aviso de pagamento reutilizável.
  Tem nome curto, para a escolha no painel, e título opcional e texto, exibidos ao hóspede.
  Reutilizado por itens e seções.
- **Item** (existente): ganha a escolha do aviso de pagamento (o da seção, aviso-padrão ou
  próprio com título opcional).
- **Categoria** (existente): o ícone passa a ser um da lista ou um arquivo enviado.
- **Fonte** (existente): fonte da lista ou fonte própria enviada. O formato não muda.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos textos visíveis ao hóspede (inventário feito no plano), exceto o aviso de
  bebida alcoólica, podem ser alterados pelo painel, sem tocar em código.
- **SC-002**: Um administrador sem ajuda encontra e altera o título da faixa da MIX 24 em até 2
  minutos, começando pela tela inicial do painel.
- **SC-003**: Aplicar um aviso-padrão a um item leva até 3 interações a partir do item aberto.
- **SC-004**: Depois da migração, a página gerada a partir do mesmo conteúdo é idêntica à de antes
  (mesmo HTML, mesmos textos, mesma aparência).
- **SC-005**: O fluxo completo (entrar → editar → salvar rascunho → publicar → ver no ar; ou entrar
  → editar → salvar e publicar → ver no ar, se valer a exceção da FR-004) funciona
  no painel novo em 100% das tentativas do teste de aceitação, no computador e no celular.
- **SC-006**: Uma fonte própria enviada aparece na pré-visualização em até 5 segundos após o envio
  e na página publicada após a publicação.
- **SC-007**: As metas de desempenho e acessibilidade da página pública continuam atendidas
  (Lighthouse Performance ≥ 90 em mobile, WCAG 2.1 AA, código da página dentro do limite atual).

## Assumptions

- **Sveltia CMS** é software livre que roda no navegador, sem custo nem servidor próprio. O login
  continua no serviço gratuito que já existe (Princípio II).
- Antes do merge desta feature, um teste com login real (gate R0, na implementação) confirma que
  o rascunho como Pull Request do Sveltia funciona com o login atual e com o caminho rápido de
  verificação para PRs só de conteúdo. Se o teste falhar, a migração segue com o Sveltia
  publicando direto (exceção da FR-004), com a decisão registrada no plano. O plano MUST conferir essa exceção contra o Princípio IV (rastreável e
  reversível pelo Git).
- A personalização da aparência do painel (cores próprias, layout) fica fora do escopo. O Sveltia
  oferece logotipo, nome, modo claro/escuro e idioma, e isso basta para esta feature.
- A edição local passa a usar o recurso do Sveltia de abrir a pasta do projeto no navegador, que
  só funciona em Chrome, Edge e Brave. O servidor local do Decap é removido.
- Com os textos de sistema no conteúdo, o módulo de textos do código passa a guardar só os padrões
  usados quando um campo fica vazio. Isso não exige emenda da constituição, porque o Princípio III
  permite, mas não obriga, deixar texto de sistema no código.
- O aviso de bebida alcoólica ("Venda proibida para menores de 18 anos. Beba com moderação.")
  continua fixo no código, como aviso legal (texto de sistema do Princípio III). Ele não muda e é
  exibido sempre que um item tiver a etiqueta "Alcoólico".
- Os identificadores das etiquetas (usados nos itens) não mudam. Só o nome exibido passa a ser
  editável. Ícones e cores das etiquetas continuam como estão.
- Os avisos-padrão iniciais reproduzem os avisos atuais das seções, para a página não mudar no dia
  da migração.
- Ícones próprios são decorativos, como os da lista: o nome da categoria já descreve a categoria
  para o leitor de tela.
- O limite de tamanho da fonte própria (2 MB) e os formatos aceitos são os que o projeto já usa.
