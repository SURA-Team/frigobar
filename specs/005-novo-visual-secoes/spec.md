# Especificação da Feature: Novo visual com seções (Frigobar e MIX 24)

**Branch da feature**: `005-novo-visual-secoes`

**Criada em**: 2026-12-10

**Status**: Rascunho

**Entrada**: descrição do usuário: "Fazer a spec 005, que são as telas visuais no Figma. Vamos
alterar bastante coisa no visual; o visual é personalizável, mas deve seguir o padrão, e o painel
do administrador tem que conseguir alterar todos os campos que aparecem ali, inclusive os itens."
Referência: arquivo Figma "Frigobar Andrade Hotéis", página "Spec 005 — Explorações de layout
(mobile)", telas "A · Menu — rolagem completa" e "A · Detalhe do item (bottom sheet)".

**Depende de**: feature 001 (página pública, cards, detalhe, links diretos, painel); feature 002
(selos e etiquetas); feature 003 (título e ícone da página); feature 004 (topo fixo, busca e barra
de categorias com setas e arrasto).

## Esclarecimentos

### Sessão 2026-12-10

- P: Os cards da grade não mostram mais o selo pequeno; o que fazer com os Selos? → R: A **seção
  substitui o selo** na página: o cadastro de Selos continua no painel, a seção pode indicar qual
  é o selo da sua marca, e o selo do item só aparece no detalhe quando for diferente do selo da
  seção.
- P: O Figma diz que o card da grade é "só consulta: sem preço". Se o administrador preencher o
  preço? → R: O preço aparece no card e no detalhe sempre que estiver preenchido, em qualquer
  seção; em branco, não aparece.
- P: Quantos itens a grade mostra antes do botão "Ver os N itens"? → R: 6, fixo. Na busca, todos
  os encontrados aparecem.
- P: O chip preenchido ("Ativo") da barra acompanha a rolagem? → R: Sim: o chip da categoria que
  está na tela fica preenchido com a cor da seção e a barra rola sozinha para mantê-lo à vista.

## Cenários de uso e testes *(obrigatório)*

### História 1 - Hóspede vê o cardápio no novo visual, separado por seção (Prioridade: P1)

O hóspede lê o QR code e abre a página. No topo, a foto de capa sob um véu verde, o logotipo da
Andrade Hotéis, o título "Menu" e a mensagem de boas-vindas, alinhados à esquerda. Logo abaixo, o
campo de busca e os chips das categorias. Primeiro vem a seção **Frigobar**: um bloco em tom areia
com o título "Frigobar" na cor principal, a pílula "No seu quarto", a frase "Itens que já estão no
frigobar do seu quarto." e cada item numa linha com foto, nome, descrição e preço. Depois vem a
seção **MIX 24**: uma faixa vermelha com o logotipo branco da MIX 24, o título "Conveniência MIX
24", uma descrição curta e um grafismo laranja; em seguida, cada categoria da MIX 24 com ícone,
nome e contagem ("12 itens") e os itens numa grade de duas colunas com foto grande, nome e
etiquetas. No fim, o bloco "Informações" em tom areia, com trechos em negrito, e o rodapé.

**Por que esta prioridade**: é o objetivo da feature. O hóspede precisa entender de cara o que já
está no quarto (cobrado no check-out) e o que é da loja de conveniência (autoatendimento).

**Teste independente**: abrir a página num celular de 360 px a 430 px de largura com o conteúdo
publicado e comparar com as telas do Figma: mesmas zonas, na mesma ordem, com os mesmos textos e
sem rolagem horizontal.

**Cenários de aceitação**:

1. **Dado** o catálogo com as seções Frigobar (em lista) e MIX 24 (em grade), **quando** a página
   carrega, **então** aparecem, nesta ordem: cabeçalho, topo com busca e chips, seção Frigobar,
   seção MIX 24 com sua faixa, bloco de informações e rodapé.
2. **Dado** uma seção em lista, **quando** o hóspede olha uma categoria dela, **então** vê um
   bloco com fundo areia, ícone e nome da categoria na cor principal, a pílula da seção (ex.: "No
   seu quarto") à direita, a descrição da categoria e uma linha por item com foto, nome,
   descrição, preço (se houver) e uma seta.
3. **Dado** uma seção em grade com faixa preenchida, **quando** o hóspede chega nela, **então** vê
   a faixa na cor da seção com o logotipo, o título e a descrição da seção, e o grafismo na cor de
   apoio da seção.
4. **Dado** uma categoria de seção em grade, **quando** o hóspede a vê, **então** o ícone aparece
   na cor de apoio da seção, o nome em destaque, a contagem de itens à direita ("1 item" ou "N
   itens") e os itens em grade de duas colunas, cada card com foto grande, nome, preço (se houver)
   e etiquetas.
5. **Dado** um item sem foto, **quando** o card aparece (em lista ou em grade), **então** o lugar
   da foto mostra o ícone da categoria, como hoje.
6. **Dado** o texto de informações com trechos marcados como negrito no painel, **quando** o
   hóspede chega ao fim da página, **então** esses trechos aparecem em negrito e as quebras de
   linha são mantidas.

---

### História 2 - Hóspede abre o detalhe de um item num painel que sobe da base (Prioridade: P1)

O hóspede toca num card. Um painel sobe da base da tela sobre o cardápio escurecido. No topo do
painel: a pílula da seção ("MIX 24", na cor da seção), o nome da categoria e o botão de fechar.
Abaixo: a foto grande, o nome do item, o preço (se houver), as etiquetas, a caixa
"Disponibilidade" (ex.: "Apenas nas unidades do Rio de Janeiro"), a descrição, o aviso de álcool
quando for o caso e a caixa de aviso da seção (ex.: "Valores e disponibilidade: consulte a
recepção. Os itens consumidos são cobrados no check-out.").

**Por que esta prioridade**: o detalhe é onde o hóspede confirma se pode pegar o item; a
disponibilidade por unidade e o aviso da seção evitam dúvidas na recepção.

**Teste independente**: tocar num item da MIX 24 com disponibilidade preenchida e conferir todas
as partes do painel; fechar pelo botão, pelo toque no fundo escurecido, pela tecla Esc e pelo
"voltar" do celular.

**Cenários de aceitação**:

1. **Dado** um item de uma seção, **quando** o hóspede toca no card, **então** o painel abre com a
   pílula da seção na cor dela e o nome da categoria no topo.
2. **Dado** o painel aberto, **quando** o hóspede toca no fundo escurecido, no botão de fechar,
   aperta Esc ou usa o "voltar", **então** o painel fecha e o foco volta ao card de origem, sem
   sair da página.
3. **Dado** um item com disponibilidade preenchida, **quando** o painel abre, **então** aparece a
   caixa "Disponibilidade" com esse texto; sem disponibilidade, a caixa não aparece.
4. **Dado** uma seção com aviso do detalhe preenchido, **quando** o painel de qualquer item dela
   abre, **então** a caixa de aviso aparece no fim; sem aviso, não aparece.
5. **Dado** um item cujo selo é o mesmo selo da marca da seção, **quando** o painel abre, **então**
   o selo não aparece (a pílula já indica a marca). **Dado** um item com selo diferente,
   **então** o selo aparece junto das etiquetas.
6. **Dado** um item alcoólico, **quando** o painel abre, **então** o aviso de venda proibida para
   menores aparece, como hoje.
7. **Dado** um link direto para um item (`#item/...`), **quando** a página abre, **então** o
   painel abre com esse item, como hoje.

---

### História 3 - Hóspede navega pelos chips agrupados por seção (Prioridade: P2)

No topo fixo, abaixo do campo de busca, os chips das categorias aparecem agrupados por seção:
primeiro o chip "Frigobar", depois um divisor, o rótulo "MIX 24" na cor da seção e os chips das
categorias da MIX 24 com nomes curtos ("Bebidas", "Alcoólicas"...). Conforme o hóspede rola, o
chip da categoria que está na tela fica preenchido com a cor da sua seção (verde no Frigobar,
vermelho na MIX 24) e a barra desliza sozinha para mantê-lo à vista.

**Por que esta prioridade**: melhora a orientação, mas a página já é navegável rolando.

**Teste independente**: rolar a página do início ao fim e conferir que o chip preenchido muda
conforme cada categoria passa pelo topo; tocar num chip e conferir que a página leva à categoria.

**Cenários de aceitação**:

1. **Dado** duas ou mais seções com categorias, **quando** a barra aparece, **então** há um
   divisor entre os grupos e o rótulo da seção antes dos chips dela, exceto quando a seção tem uma
   única categoria com o mesmo nome da seção (caso do Frigobar), em que o rótulo é omitido.
2. **Dado** uma categoria com nome curto preenchido, **quando** o chip aparece, **então** mostra o
   nome curto; sem nome curto, mostra o nome completo.
3. **Dado** a página no início, **quando** carrega, **então** o chip da primeira categoria está
   preenchido com a cor da seção dela.
4. **Dado** o hóspede rolando, **quando** outra categoria passa a ocupar o topo da área de
   leitura, **então** o chip dela fica preenchido, o anterior volta ao contorno e a barra desliza
   para deixar o chip ativo inteiro à vista, sem mexer na rolagem vertical da página.
5. **Dado** o hóspede tocando num chip, **quando** a página rola até a categoria, **então** ao fim
   da rolagem esse chip é o ativo, e o endereço muda para `#cat/...` como hoje.
6. **Dado** um leitor de tela, **quando** passa pela barra, **então** o chip ativo é anunciado como
   o atual e os rótulos de seção são lidos antes dos chips do grupo.

---

### História 4 - Hóspede vê os primeiros itens da grade e pede para ver todos (Prioridade: P2)

Numa categoria da grade com mais de 6 itens, aparecem só os 6 primeiros e o botão "Ver os 12
itens". Tocando nele, os demais aparecem e o botão some.

**Por que esta prioridade**: encurta a página (a MIX 24 tem dezenas de itens) sem esconder nada.

**Teste independente**: numa categoria com 12 itens, contar 6 cards, tocar no botão e contar 12.

**Cenários de aceitação**:

1. **Dado** uma categoria de seção em grade com mais de 6 itens visíveis, **quando** aparece,
   **então** mostra os 6 primeiros e o botão "Ver os N itens", com N igual ao total da categoria.
2. **Dado** o botão, **quando** o hóspede toca, **então** todos os itens aparecem, o botão some e
   o foco vai para o primeiro item que estava escondido.
3. **Dado** uma categoria com 6 itens ou menos, **quando** aparece, **então** não há botão.
4. **Dado** uma seção em lista, **quando** aparece, **então** todos os itens aparecem, sem botão.
5. **Dado** uma busca ativa, **quando** os resultados aparecem, **então** todos os itens
   encontrados aparecem, sem botão.
6. **Dado** um link direto para um item que estaria escondido pelo limite, **quando** o painel
   fecha, **então** o foco volta a um card existente (a categoria é expandida).

---

### História 5 - Administrador edita seções, categorias e itens pelo painel (Prioridade: P1)

O administrador entra no painel. Em "Catálogo", há a lista "Seções", onde cadastra ou altera cada
seção: nome, apresentação (lista ou grade), pílula de destaque, título, descrição, logotipo,
cor e cor de apoio, aviso do detalhe e selo da marca. Em cada categoria escolhe a seção e preenche,
se quiser, um nome curto e uma descrição. Em cada item, além dos campos de hoje, preenche a
disponibilidade. A pré-visualização ao lado mostra a página no novo visual com o rascunho.

**Por que esta prioridade**: pedido explícito ("o painel tem que alterar todos os campos que tem
ali"); sem isso o visual ficaria preso ao conteúdo de hoje (Princípios III e IV).

**Teste independente**: no painel, criar uma seção nova em grade com cor própria, mover uma
categoria para ela e conferir na pré-visualização a faixa, a cor dos chips e a pílula do detalhe;
apagar um nome obrigatório e conferir o erro.

**Cenários de aceitação**:

1. **Dado** o painel aberto em "Catálogo", **quando** o administrador vê o formulário, **então**
   há a lista "Seções" antes de "Selos" e "Categorias", com os campos desta spec e dicas em
   português.
2. **Dado** uma categoria, **quando** o administrador escolhe a seção, **então** a escolha é feita
   numa lista com os nomes das seções cadastradas no rascunho, inclusive as recém-criadas.
3. **Dado** uma seção com cor preenchida, **quando** a pré-visualização atualiza, **então** a
   faixa, o chip ativo, o rótulo na barra e a pílula do detalhe usam essa cor, com texto preto ou
   branco escolhido pelo contraste.
4. **Dado** um campo obrigatório vazio (nome da seção) ou inválido (cor fora do formato, texto
   longo demais, duas seções com o mesmo nome), **quando** o administrador tenta publicar,
   **então** o painel mostra o erro em português e a publicação não acontece; o build também
   recusa o conteúdo inválido.
5. **Dado** uma seção removida que ainda tinha categorias, **quando** a página é publicada,
   **então** essas categorias continuam aparecendo, num grupo final sem faixa (ver casos de
   borda), e o build não falha.
6. **Dado** o administrador mudando a ordem das seções, **quando** publica, **então** a página e a
   barra seguem a nova ordem.

### Casos de borda

- **Catálogo sem nenhuma seção** (conteúdo antigo): todas as categorias aparecem como um grupo
  único em grade, sem faixa, sem rótulo na barra e com as cores do tema. Nada quebra.
- **Categoria sem seção ou com seção removida**: vai para um grupo final sem faixa, em grade, com
  as cores do tema, depois das seções cadastradas.
- **Seção sem nenhuma categoria visível com itens visíveis**: não aparece na página nem na barra.
- **Seção em grade sem logotipo, título e descrição**: não tem faixa; as categorias aparecem
  direto.
- **Seção em grade com só o título**: a faixa aparece só com o título (e descrição, se houver).
- **Logotipo largo ou alto demais**: cabe numa área máxima de 156 px de largura e 104 px de altura,
  mantendo a proporção.
- **Cor da seção**: o texto sobre ela é branco sempre que o contraste atinge 4,5:1; senão, preto
  ou branco, o de maior contraste. Com cor clara (ex.: amarelo), fica preto; o rótulo da
  seção na barra, se a cor não tiver contraste suficiente com o fundo da página, usa a cor do
  texto.
- **Sem cor de apoio**: o grafismo da faixa e os ícones das categorias usam a própria cor da seção.
- **Sem cor**: a seção usa a cor principal do tema (e a secundária como apoio).
- **Pílula de destaque vazia**: a categoria em lista não mostra pílula.
- **Nome curto vazio**: o chip mostra o nome completo.
- **Selo da marca da seção removido do cadastro de Selos**: é ignorado; os selos dos itens dessa
  seção passam a aparecer no detalhe.
- **Busca**: as faixas das seções ficam escondidas para os resultados ficarem perto do campo; as
  categorias encontradas mantêm a aparência da sua seção (bloco em lista ou grade). A barra mostra
  só os chips das categorias com resultado, ainda agrupados por seção.
- **Item na grade com nome longo**: o nome quebra em até 3 linhas no card; inteiro no detalhe.
- **Disponibilidade com várias linhas**: as quebras de linha são mantidas no detalhe.
- **Negrito malformado** (ex.: `**` sem fechar): o texto aparece como digitado, sem negrito e sem
  quebrar a página.
- **Tela larga (computador)**: o conteúdo continua centralizado com a largura máxima de hoje; a
  grade usa 3 colunas ou, quando couber, 6 (cards com no mínimo 160 px), para os 6 itens iniciais
  sempre fecharem a linha; a lista usa 2 colunas; o detalhe aparece como janela
  centralizada em vez de painel colado na base. Setas e arrasto da barra (004) continuam.
- **Movimento reduzido**: o painel abre sem deslizar e a barra muda de chip sem animação.

## Requisitos *(obrigatório)*

### Requisitos funcionais

**Seções e organização da página**

- **FR-001**: O catálogo MUST permitir cadastrar **seções** (até 10), cada uma com: identificador
  gerado pelo painel, **nome** (obrigatório, até 30 caracteres, sem repetição), **apresentação**
  ("lista" ou "grade", padrão "grade"), e opcionais: **pílula de destaque** (até 24), **título da
  faixa** (até 60), **descrição da faixa** (até 200), **logotipo da faixa** (JPEG, PNG, WebP ou
  SVG), **cor** e **cor de apoio** (formato #RRGGBB), **aviso do detalhe** (até 300) e **selo da
  marca** (um dos Selos cadastrados).
- **FR-002**: Cada categoria MUST poder indicar a sua seção e ganhar dois campos opcionais: **nome
  curto** (até 20 caracteres, usado no chip) e **descrição** (até 200, exibida abaixo do título da
  categoria).
- **FR-003**: Cada item MUST ganhar o campo opcional **disponibilidade** (até 200 caracteres,
  quebras de linha mantidas).
- **FR-004**: A página MUST exibir as seções na ordem do cadastro, cada uma com suas categorias na
  ordem do catálogo; categorias sem seção válida formam um grupo final sem faixa, em grade, com
  as cores do tema. Seções sem categorias exibidas MUST NOT aparecer.
- **FR-005**: Em seção **lista**, cada categoria MUST aparecer como bloco com fundo areia (cor
  secundária do tema, suavizada), título com ícone na cor da seção, pílula de destaque à direita
  (se houver), descrição da categoria (se houver) e uma linha por item com foto, nome, descrição
  (até 2 linhas), preço (se houver) e seta indicando que abre o detalhe. Todos os itens aparecem.
- **FR-006**: Em seção **grade**, a seção MUST mostrar a faixa (se tiver logotipo, título ou
  descrição) com fundo na cor da seção, grafismo circular na cor de apoio, logotipo, título e
  descrição; cada categoria MUST mostrar ícone na cor de apoio, nome, contagem de itens, descrição
  (se houver), aviso de álcool (se houver item alcoólico, como hoje) e os itens em grade de duas
  colunas no celular.
- **FR-007**: O card da grade MUST mostrar foto grande (ou o ícone da categoria), nome (até 3
  linhas), preço (se houver) e etiquetas. O selo MUST NOT aparecer em nenhum card (lista ou grade).
- **FR-008**: Em seção grade, cada categoria com mais de 6 itens exibidos MUST mostrar só os 6
  primeiros e o botão "Ver os N itens"; ao ser acionado, todos aparecem, o botão some e o foco vai
  para o primeiro item revelado. Durante a busca, o limite não se aplica.
- **FR-009**: Abrir um item pelo link direto MUST expandir a categoria dele, se o item estiver
  além dos 6 primeiros.

**Cabeçalho, barra e rodapé**

- **FR-010**: O cabeçalho MUST mostrar, alinhados à esquerda, o logotipo, o nome do hotel como
  título principal e a mensagem de boas-vindas, sobre a foto de capa coberta por um véu na cor
  principal (sem foto, fundo na cor principal), como no Figma.
- **FR-011**: O topo fixo MUST manter a busca da 004 no visual do Figma (campo com fundo areia
  suave) e mostrar os chips agrupados por seção, com divisor entre grupos e rótulo da seção antes
  dos chips do grupo, exceto quando a seção tem uma só categoria com o mesmo nome da seção.
- **FR-012**: O chip MUST mostrar o ícone e o nome curto da categoria (ou o nome, sem nome curto).
- **FR-013**: O chip da categoria que ocupa o topo da área de leitura MUST ficar preenchido com a
  cor da sua seção (texto com contraste automático) e ser marcado como o atual para tecnologias
  assistivas; os demais ficam com contorno areia. Ao mudar o chip ativo, a barra MUST rolar na
  horizontal para deixá-lo inteiro à vista sem alterar a rolagem vertical da página.
- **FR-014**: As setas, o arrasto, o esmaecimento das bordas e a busca da 004 MUST continuar
  funcionando com a barra agrupada.
- **FR-015**: O fim da página MUST mostrar, num bloco com fundo areia suave, o título
  "Informações", o texto de informações gerais, os contatos da recepção (se houver, como hoje) e
  o texto do rodapé.
- **FR-016**: O texto de informações gerais MUST aceitar negrito marcado com `**texto**`; nenhuma
  outra formatação é interpretada e o texto nunca é tratado como HTML.

**Detalhe do item**

- **FR-017**: O detalhe MUST abrir como painel que sobe da base no celular (cantos superiores
  arredondados, puxador decorativo) e como janela centralizada em tela larga, sobre o fundo
  escurecido.
- **FR-018**: O detalhe MUST mostrar, nesta ordem: pílula com o nome da seção na cor da seção
  (omitida para o grupo sem seção) e nome da categoria; botão de fechar (só ícone, com nome
  acessível "Fechar"); foto grande ou ícone da categoria; nome; preço (se houver); etiquetas e
  selo (o selo só quando diferente do selo da marca da seção); caixa "Disponibilidade" (se
  houver); descrição (se houver); aviso de álcool (se alcoólico); caixa de aviso da seção (se
  houver).
- **FR-019**: Tocar no fundo escurecido MUST fechar o detalhe pelo mesmo caminho do botão de fechar
  (volta no histórico, como hoje); Esc e o "voltar" continuam funcionando.

**Painel e conteúdo**

- **FR-020**: Todo campo novo desta spec MUST ser editável no painel, com dica em português, e
  validado pelas mesmas regras no painel, na pré-visualização e no build.
- **FR-021**: A escolha da seção na categoria e do selo da marca na seção MUST ser feita numa lista
  com os nomes cadastrados no rascunho atual, sem digitar identificadores.
- **FR-022**: A pré-visualização do painel MUST mostrar o rascunho no novo visual, incluindo
  seções, cores, faixa e detalhe.
- **FR-023**: Uma categoria que aponta para seção inexistente e uma seção que aponta para selo
  inexistente MUST ser aceitas e tratadas como "sem seção" e "sem selo", sem falhar o build.
- **FR-024**: O conteúdo publicado hoje MUST ser migrado para o novo formato: seção "Frigobar"
  (lista, pílula "No seu quarto") com a categoria Frigobar e a descrição "Itens que já estão no
  frigobar do seu quarto."; seção "MIX 24" (grade, cores do Figma, logotipo branco, título,
  descrição, aviso do detalhe e selo da marca MIX24) com as demais categorias e seus nomes
  curtos; a frase de disponibilidade hoje guardada na descrição dos itens passa para o campo
  disponibilidade; boas-vindas e informações gerais com os textos do Figma.

**Qualidade**

- **FR-025**: A página MUST continuar sem rolagem horizontal de 360 px em diante, atender WCAG 2.1
  AA (contraste de texto, inclusive sobre as cores das seções; foco visível; navegação por
  teclado e leitor de tela) e manter as metas de desempenho da constituição.

### Entidades principais

- **Seção**: agrupamento de categorias com identidade visual própria (ex.: Frigobar, MIX 24).
  Tem nome, apresentação (lista ou grade), textos da faixa e da pílula, logotipo, cores, aviso do
  detalhe e, opcionalmente, o selo da sua marca. A ordem das seções define a ordem na página.
- **Categoria** (existente): ganha a referência à seção, o nome curto e a descrição.
- **Item** (existente): ganha a disponibilidade. Preço, foto, etiquetas e selo continuam.
- **Selo** (existente): continua cadastrado; a seção pode apontar o selo da sua marca.

## Critérios de sucesso *(obrigatório)*

### Resultados mensuráveis

- **SC-001**: Com o conteúdo migrado, a página num celular de 390 px reproduz as duas telas do
  Figma: mesmas zonas, na mesma ordem, mesmos textos e mesmas cores, conferido lado a lado.
- **SC-002**: Um administrador consegue criar uma seção nova, mover uma categoria para ela e ver o
  resultado na pré-visualização em menos de 5 minutos, sem ajuda de desenvolvedor.
- **SC-003**: 100% dos textos, imagens e cores visíveis nas telas do Figma que descrevem o hotel ou
  as marcas são editáveis pelo painel; só os textos de sistema listados nas Premissas ficam fixos.
- **SC-004**: Do topo, o hóspede chega ao detalhe de qualquer item da MIX 24 em no máximo 3 toques
  (chip, "Ver os N itens" se preciso, card).
- **SC-005**: A verificação automática de acessibilidade não encontra violações sérias ou
  críticas na página nem com o detalhe aberto.
- **SC-006**: O desempenho em celular continua dentro das metas da constituição (LCP < 2,5 s em
  4G, Lighthouse Performance ≥ 90) e o código da página pública continua dentro do limite de
  tamanho do projeto.

## Premissas

- **Texto de sistema** (Princípio III, constituição v1.0.1), centralizado no módulo de textos e
  não editável: "Informações" (título do bloco final), "Disponibilidade" (rótulo da caixa), "Ver
  os N itens", "1 item"/"N itens", "Fechar" (nome acessível do botão) e o nome acessível da barra.
  O aviso de álcool continua fixo junto das etiquetas.
- O rótulo da etiqueta "Só em algumas unidades" passa a ser "Algumas unidades", como no Figma
  (etiquetas são fixas no sistema desde a 001/002).
- O limite de 6 itens na grade é fixo (decisão do usuário) e não vira campo do painel.
- O puxador do painel de detalhe é decorativo: arrastar o painel para fechar fica fora do escopo.
- O Figma só desenha o celular. Em tela larga valem as regras de borda acima; as decisões da 004
  sobre largura máxima, setas e arrasto continuam.
- O grafismo da faixa é desenhado pela página a partir da cor de apoio (não é imagem enviada).
- A barra de status ("9:41") nas telas do Figma é do celular, não da página.
- A nota "Snacks, Mercearia, Higiene e Diversos seguem o mesmo padrão" do Figma confirma que todas
  as categorias da MIX 24 usam a grade.
- A migração do conteúdo (FR-024) usa os textos e cores do Figma (laranja #F37B20) e o vermelho
  #E82429 do Figma com texto branco forçado (4,45:1, logo abaixo do mínimo de 4,5:1; o painel
  avisa e o hotel aceitou, por ser a cor da marca). Usa
  também o logotipo branco da MIX 24 exportado do Figma; depois disso o hotel pode mudar tudo
  pelo painel.
- O administrador continua usando o mesmo painel e o mesmo fluxo de rascunho/publicação; nenhum
  serviço novo é necessário.
