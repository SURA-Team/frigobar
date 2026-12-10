# Feature Specification: Cores personalizáveis com aviso de contraste

**Feature Branch**: `006-cores-personalizaveis`
**Created**: 2026-12-10
**Status**: Draft
**Input**: User description: "Cores totalmente personalizáveis no painel, com aviso de contraste em vez de bloqueio. [...] Ele deve sinalizar de que não passa na acessibilidade com os 3 As, mas ele não deve bloquear que a gente salve daquela maneira. E também ele deve permitir que a pessoa personalize tanto o texto como a cor dos botões, como a cor das etiquetas e assim vai, no painel do administrador."

## Contexto

Hoje a **Identidade visual** do painel tem 5 cores (principal, secundária, fundo, texto e
destaque). A cor do texto sobre a cor principal (botões, chip ativo, etiquetas "Novo" e
"Festivo", cabeçalho) e sobre a cor de destaque (demais etiquetas) é escolhida pelo sistema, sem
opção para o administrador. Quando uma combinação não atinge o contraste mínimo do WCAG 2.1 AA, o
painel mostra um erro e **não deixa publicar**.

O hotel precisa seguir a identidade das marcas (Andrade Hotéis e parceiros como a MIX 24), mesmo
quando a cor da marca fica um pouco abaixo do mínimo. A feature 005 já resolveu isso para as
seções (opção "Texto sobre a cor", com aviso sem bloqueio). Esta feature leva o mesmo
comportamento para todas as cores da página e emenda a constituição do projeto (Princípio V).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Contraste avisa, mas não impede publicar (Priority: P1)

O administrador escolhe na Identidade visual uma combinação de cores da marca que fica abaixo do
contraste mínimo. O painel mostra um aviso claro, dizendo qual combinação não passa, o contraste
atual e o mínimo, e mesmo assim deixa salvar e publicar. A página publicada usa exatamente as
cores escolhidas.

**Why this priority**: é o que trava o hotel hoje: sem isso, nenhuma personalização de marca abaixo
do mínimo chega ao ar.

**Independent Test**: no painel, escolher cor principal e fundo com contraste baixo; conferir o
aviso na pré-visualização, salvar, publicar e ver a página no ar com essas cores.

**Acceptance Scenarios**:

1. **Given** um tema com contraste baixo entre texto e fundo, **When** o administrador abre a
   Identidade visual, **Then** vê um aviso amarelo que nomeia a combinação ("Texto sobre o
   fundo"), o contraste atual (ex.: 3,20:1) e o mínimo (4,5:1), e nenhuma mensagem diz que o
   rascunho não pode ser publicado.
2. **Given** o mesmo tema, **When** o administrador salva e publica, **Then** a publicação
   conclui e a página no ar usa as cores escolhidas.
3. **Given** um tema em que todas as combinações atingem o mínimo, **When** o administrador abre
   a Identidade visual, **Then** nenhum aviso de contraste aparece.
4. **Given** uma cor em formato inválido (ex.: "vermelho"), **When** o administrador tenta
   salvar, **Then** o painel continua impedindo, como hoje: só o contraste vira aviso; formato
   errado segue sendo erro.

---

### User Story 2 - Escolher a cor do texto e do fundo de botões e etiquetas (Priority: P1)

O administrador escolhe, na Identidade visual, a cor de fundo e a cor do texto dos botões e das
etiquetas, em vez de o sistema decidir. Cada cor de texto começa em "Automático" (o sistema escolhe
preto ou branco, o mais legível, como hoje).

**Why this priority**: é o pedido direto do hotel ("personalizar tanto o texto como a cor dos
botões, como a cor das etiquetas").

**Independent Test**: mudar a cor do texto dos botões para branco e o fundo das etiquetas para
outra cor; conferir na pré-visualização os botões (ex.: "Ver todas as categorias", chip ativo do
Frigobar), as etiquetas comuns e as etiquetas "Novo"/"Festivo".

**Acceptance Scenarios**:

1. **Given** a Identidade visual sem nenhum campo novo preenchido, **When** a página é exibida,
   **Then** ela fica idêntica à de antes desta feature.
2. **Given** "Texto dos botões" = branco, **When** a página é exibida, **Then** todos os botões e
   elementos que usam a cor principal como fundo (botões, chip ativo das categorias sem seção
   própria, pílula, etiquetas "Novo" e "Festivo" se não tiverem cor própria) mostram texto branco.
3. **Given** cor de fundo e de texto escolhidas para as etiquetas comuns, **When** a página é
   exibida, **Then** todas as etiquetas comuns (ex.: "Sem glúten", "Com gás") usam essas cores no
   card e no detalhe.
4. **Given** cor de fundo e de texto escolhidas para as etiquetas especiais ("Novo" e "Festivo"),
   **When** a página é exibida, **Then** só essas etiquetas usam essas cores.
5. **Given** qualquer uma dessas escolhas abaixo do contraste mínimo, **When** o administrador
   vê a pré-visualização, **Then** aparece o aviso da história 1 para essa combinação.
6. **Given** um campo de texto em "Automático", **When** o administrador muda a cor de fundo
   correspondente, **Then** o texto continua sendo ajustado sozinho para o mais legível.

---

### User Story 3 - Personalizar o cabeçalho sobre a foto de capa (Priority: P2)

O administrador escolhe a cor do véu que cobre a foto de capa no cabeçalho, a intensidade desse
véu e a cor do texto do cabeçalho (nome, boas-vindas), para seguir a identidade da marca.

**Why this priority**: faz parte do pedido ("personalizado tanto para a imagem como para os
botões"), mas o cabeçalho atual já funciona; é ajuste fino de marca.

**Independent Test**: mudar a cor do véu, reduzir a intensidade e trocar a cor do texto; conferir
na pré-visualização a foto mais visível e o texto na cor escolhida.

**Acceptance Scenarios**:

1. **Given** os campos do cabeçalho vazios, **When** a página é exibida, **Then** o cabeçalho fica
   como hoje (véu na cor principal a 88% e texto automático).
2. **Given** véu em outra cor e intensidade de 60%, **When** a página é exibida, **Then** a foto
   aparece sob o véu dessa cor com essa intensidade.
3. **Given** texto do cabeçalho com contraste baixo sobre a cor do véu, **When** o administrador
   vê a pré-visualização, **Then** aparece o aviso de contraste para "Texto do cabeçalho".

---

### User Story 4 - Constituição e documentação refletem a nova regra (Priority: P2)

A constituição do projeto deixa de exigir que toda cor atinja o mínimo de contraste e passa a
exigir que cores abaixo do mínimo sejam uma escolha explícita do administrador, sempre com aviso.
O guia do administrador explica os avisos e os novos campos.

**Why this priority**: sem a emenda, o projeto fica em desacordo com a própria constituição;
sem o guia, o hotel não sabe o que o aviso significa.

**Independent Test**: ler a constituição e o guia e conferir que descrevem o comportamento das
histórias 1 a 3.

**Acceptance Scenarios**:

1. **Given** a constituição emendada, **When** alguém lê o Princípio V, **Then** ele diz que o AA
   é a meta e o padrão automático, que cores abaixo do mínimo só são permitidas por escolha
   explícita e com aviso visível no painel, e que teclado, leitor de tela e texto alternativo
   continuam obrigatórios.
2. **Given** o guia do administrador, **When** o hotel procura como mudar a cor dos botões ou das
   etiquetas, **Then** encontra os campos novos e o que significa o aviso amarelo.

---

### Edge Cases

- **Tema antigo sem os campos novos**: a página e o painel funcionam sem migração; tudo em
  "Automático" e nas cores de hoje.
- **Várias combinações abaixo do mínimo**: o aviso lista todas, uma por linha, sem esconder
  nenhuma.
- **Cor de texto igual à de fundo (contraste 1:1)**: é permitido, com aviso; o aviso deixa claro
  que o texto ficará invisível ou quase.
- **Seções da 005**: continuam com "Texto sobre a cor" (automático, branco ou preto) e o mesmo
  tipo de aviso; a cor padrão de uma seção sem cor própria passa a seguir as cores de botão
  escolhidas na Identidade visual.
- **Build e publicação**: contraste baixo nunca faz a publicação falhar; aparece só como aviso no
  registro do build.
- **Testes automáticos de acessibilidade**: rodam sobre o conteúdo de teste, que segue o AA; o
  conteúdo real do hotel pode ter avisos aceitos.
- **Rótulo da seção na barra**: segue a regra da 005 (cor exata quando a seção segue a marca).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O painel MUST tratar contraste abaixo do mínimo como **aviso**, nunca como erro que
  impede salvar ou publicar, em todas as combinações de cores (tema e seções).
- **FR-002**: Cada aviso MUST dizer qual combinação não passa (nome em português, ex.: "Texto dos
  botões sobre a cor dos botões"), o contraste atual com duas casas decimais e o mínimo exigido.
- **FR-003**: Os avisos MUST aparecer na pré-visualização do painel, num bloco amarelo separado do
  bloco vermelho de erros, e junto ao seletor de cores da Identidade visual.
- **FR-004**: O build MUST continuar validando formato de cor e demais regras do conteúdo, e MUST
  apenas registrar avisos de contraste, sem falhar por eles.
- **FR-005**: A Identidade visual MUST oferecer, além das 5 cores atuais:
  - cor dos botões (fundo) e texto dos botões;
  - fundo e texto das etiquetas comuns;
  - fundo e texto das etiquetas especiais ("Novo" e "Festivo");
  - cor do véu do cabeçalho, intensidade do véu e texto do cabeçalho.
- **FR-006**: Cada campo de cor de **texto** MUST ter "Automático" como padrão (o sistema escolhe
  preto ou branco, o mais legível) e aceitar uma cor específica.
- **FR-007**: Cada campo de cor de **fundo** novo MUST ser opcional; vazio, usa a cor que esse
  elemento usa hoje (botões e etiquetas especiais: principal; etiquetas comuns: destaque; véu:
  principal).
- **FR-008**: A intensidade do véu MUST ir de 0% a 100%, com padrão de 88%.
- **FR-009**: Com todos os campos novos vazios, a página MUST ficar visualmente idêntica à
  anterior a esta feature.
- **FR-010**: A pré-visualização MUST refletir cada mudança de cor imediatamente, antes de salvar.
- **FR-011**: O "Texto sobre a cor" das seções (feature 005) MUST continuar funcionando e usar a
  mesma linguagem de aviso.
- **FR-012**: As combinações verificadas MUST incluir pelo menos: texto sobre o fundo; cor
  principal (títulos) sobre o fundo; texto dos botões sobre a cor dos botões; texto das etiquetas
  comuns sobre o fundo delas; texto das etiquetas especiais sobre o fundo delas; texto do
  cabeçalho sobre o véu; texto e rótulo de cada seção que segue a marca.
- **FR-013**: Os mínimos MUST seguir o WCAG 2.1 AA: 4,5:1 para texto e 3:1 para elementos
  gráficos e títulos grandes, como hoje.
- **FR-014**: Todo conteúdo novo MUST ser validado por schema e editável pelo painel; nada exibido
  ao hóspede fica fixo no código.
- **FR-015**: A constituição MUST ser emendada (Princípio V) conforme a história 4, com versão e
  data atualizadas e o motivo registrado.
- **FR-016**: O guia do administrador MUST explicar os campos novos e os avisos de contraste.

### Key Entities

- **Identidade visual (tema)**: as 5 cores atuais, as fontes e os campos novos de botões,
  etiquetas e cabeçalho, cada cor de texto com "Automático" ou uma cor.
- **Aviso de contraste**: combinação verificada, contraste atual, mínimo e onde aparece
  (pré-visualização, seletor de cores, registro do build). Não é armazenado; é calculado.
- **Seção** (feature 005): continua com cor, cor de apoio e "Texto sobre a cor".

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um tema com qualquer combinação abaixo do mínimo pode ser salvo e publicado em 100%
  das tentativas, e a página no ar mostra exatamente as cores escolhidas.
- **SC-002**: 100% das combinações abaixo do mínimo aparecem como aviso na pré-visualização, com
  contraste atual e mínimo; nenhuma aparece como erro.
- **SC-003**: Com os campos novos vazios, a página publicada é idêntica à anterior (comparação
  visual sem diferenças).
- **SC-004**: O administrador muda a cor do texto dos botões ou das etiquetas e vê o resultado na
  pré-visualização em menos de 1 minuto, sem ajuda técnica.
- **SC-005**: Com o conteúdo de teste (que segue o AA), a página continua sem nenhuma violação nas
  verificações automáticas de acessibilidade.

## Assumptions

- "Os 3 As" do pedido é o nível AA do WCAG 2.1, que é o que o projeto verifica hoje; o aviso fala
  em "mínimo de leitura" e no número do contraste.
- Formato inválido de cor continua sendo erro; só o contraste vira aviso.
- O "Texto sobre a cor" das seções fica com automático, branco ou preto (feature 005); cores
  livres para o texto das seções ficam fora desta feature.
- As cores de seção (MIX 24 e outras) continuam em Catálogo → Seções; a Identidade visual cuida do
  tema geral.
- Etiquetas "Novo" e "Festivo" continuam sendo as especiais (registro da feature 002); a lista de
  etiquetas não muda.
- A feature parte da 005 (seções com "Texto sobre a cor"), ainda em revisão no PR #30.
- Custo zero: tudo continua no painel e no build atuais.
