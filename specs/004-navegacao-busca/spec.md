# Especificação da Feature: Navegação no computador e busca de itens

**Branch da feature**: `004-navegacao-busca`

**Criada em**: 2026-12-02

**Status**: Rascunho

**Entrada**: descrição do usuário: "Navegação no computador e busca: barra de categorias com setas e
arrastar com o mouse no computador (hoje fica cortada), e barra de pesquisa por itens e
categorias". Contexto: a barra de atalhos de categoria fica fixa no topo e rola na horizontal.
No celular o hóspede desliza com o dedo, mas no computador com mouse não há barra de rolagem
visível nem outro jeito de alcançar as categorias que não cabem: elas ficam cortadas na borda
direita e parecem não existir. O catálogo tem hoje 8 categorias e cerca de 40 itens, e não há como
procurar um item pelo nome.

**Depende de**: feature 001 (`specs/001-pagina-publica-frigobar/`): página pública, atalhos de
categoria, cards e detalhe do item, links diretos; feature 002 (`specs/002-selo-etiquetas-itens/`):
etiquetas dos itens.

## Esclarecimentos

### Sessão 2026-12-02

- P: No celular, onde fica o campo de busca? → R: Lupa no início da barra fixa de categorias;
  tocar troca a barra pelo campo. No computador o campo fica sempre aberto no topo fixo (FR-010).

## Cenários de uso e testes *(obrigatório)*

### História 1 - Hóspede alcança todas as categorias usando o mouse (Prioridade: P1)

O hóspede abre a página no computador (ou o hotel a exibe num totem/notebook). A barra de
categorias não cabe inteira na largura da janela. Uma seta na borda direita mostra que há mais
categorias; ao clicar nela, a barra avança e revela as seguintes. Ele também pode clicar e
arrastar a barra para o lado. Chegando ao fim, a seta da direita some e aparece a da esquerda.

**Por que esta prioridade**: é um defeito percebido hoje. Categorias cortadas e inalcançáveis
fazem o hóspede achar que o frigobar não tem aqueles itens.

**Teste independente**: num computador com mouse, numa janela em que a barra não cabe inteira,
alcançar e clicar na última categoria usando só o mouse (sem teclado, sem trackpad).

**Cenários de aceitação**:

1. **Dado** uma janela em que a barra não cabe inteira e a barra no início, **quando** a página
   carrega, **então** aparece uma seta na borda direita e nenhuma na esquerda.
2. **Dado** a seta da direita visível, **quando** o hóspede clica nela, **então** a barra avança
   suavemente, revelando as próximas categorias, e a seta da esquerda passa a aparecer.
3. **Dado** a barra no fim, **quando** o hóspede olha a borda direita, **então** não há seta
   nesse lado.
4. **Dado** a barra com categorias escondidas, **quando** o hóspede clica e arrasta a barra com o
   mouse, **então** ela acompanha o cursor, e soltar o botão não abre a categoria em que o
   arrasto começou ou terminou.
5. **Dado** uma janela larga em que todas as categorias cabem, **quando** a página carrega,
   **então** nenhuma seta aparece e a barra fica como hoje.
6. **Dado** um celular ou tablet de toque, **quando** o hóspede usa a barra, **então** desliza
   com o dedo como hoje e nenhuma seta aparece.

---

### História 2 - Hóspede encontra um item digitando o nome (Prioridade: P1)

O hóspede quer saber se há escova de dente no frigobar. Em vez de percorrer as categorias, ele
digita "escova" no campo de busca. A página passa a mostrar só os itens que correspondem, ainda
agrupados pelas categorias, e ele toca no item para ver os detalhes.

**Por que esta prioridade**: é a outra metade do pedido e o jeito mais rápido de chegar a um item
quando o hóspede já sabe o que quer, independentemente de quantas categorias existam.

**Teste independente**: com o catálogo publicado, digitar parte do nome de um item existente,
sem acento, e conferir que ele aparece e abre o detalhe.

**Cenários de aceitação**:

1. **Dado** o catálogo publicado, **quando** o hóspede digita "agua", **então** aparecem só os
   itens cujo nome, descrição ou etiqueta contém "água" (com ou sem acento, em qualquer caixa),
   agrupados por categoria, na ordem normal do catálogo.
2. **Dado** uma busca em andamento, **quando** o hóspede digita mais uma letra ou apaga uma,
   **então** os resultados se atualizam na hora, sem botão de enviar e sem recarregar a página.
3. **Dado** resultados na tela, **quando** o hóspede toca num item, **então** o detalhe abre como
   hoje e, ao fechar, ele volta aos mesmos resultados, com o termo ainda no campo.
4. **Dado** uma busca sem nenhum resultado, **quando** a página atualiza, **então** aparece uma
   mensagem dizendo que nada foi encontrado para aquele termo, com uma ação para limpar a busca.
5. **Dado** uma busca ativa, **quando** o hóspede limpa o campo (botão de limpar, apagando o
   texto ou tecla Esc), **então** a página volta a mostrar o catálogo completo.
6. **Dado** o celular com a página rolada até o meio, **quando** o hóspede toca na lupa da barra
   fixa, **então** a barra vira o campo de busca com o teclado aberto; **quando** ele toca em
   voltar, **então** a busca é limpa e a barra de categorias reaparece.
7. **Dado** um item oculto pelo administrador, **quando** o hóspede busca pelo nome exato dele,
   **então** ele não aparece.

---

### História 3 - Hóspede busca pelo nome da categoria (Prioridade: P2)

O hóspede digita "higiene" ou "snack". A categoria correspondente aparece com todos os seus itens
visíveis, mesmo que o nome dos itens não contenha a palavra.

**Por que esta prioridade**: completa a busca "por itens e categorias" pedida, mas a barra de
categorias já cobre boa parte desse caso.

**Teste independente**: buscar parte do nome de uma categoria e conferir que todos os itens
visíveis dela aparecem.

**Cenários de aceitação**:

1. **Dado** a categoria "Higiene" com 8 itens visíveis, **quando** o hóspede digita "higi",
   **então** aparecem os 8 itens sob o título "Higiene".
2. **Dado** um termo que corresponde ao nome de uma categoria e a itens de outras, **quando** a
   página atualiza, **então** aparecem a categoria inteira e os itens correspondentes das demais,
   cada um sob o título da sua categoria.
3. **Dado** uma busca ativa no computador, **quando** o hóspede olha a barra de categorias,
   **então** ela mostra só as categorias que têm resultado, e clicar numa delas rola até ela
   dentro dos resultados.

---

### Casos de borda

- **Arrasto curto**: um clique em que o mouse se move só alguns pixels continua sendo um clique e
  abre a categoria normalmente. Só movimento além de um pequeno limite conta como arrasto.
- **Arrasto que sai da barra**: se o hóspede arrasta e solta o botão fora da barra (ou fora da
  janela), o arrasto termina ali, sem a barra "grudar" no cursor depois.
- **Janela redimensionada ou zoom do navegador**: as setas aparecem ou somem conforme passa a
  haver, ou não, categorias escondidas.
- **Computador com tela de toque**: o toque desliza a barra como no celular; o mouse, quando
  usado, tem as setas e o arrasto.
- **Teclado**: ao navegar com Tab pelos atalhos, o atalho que recebe o foco fica inteiramente
  visível na barra, mesmo que estivesse escondido.
- **Movimento reduzido**: com a preferência do sistema "reduzir movimento", o clique na seta move a
  barra sem animação.
- **Uma categoria só**: não há atalhos de categoria (regra da 001), mas a busca continua
  disponível: o topo fixo mostra só a lupa (celular) ou só o campo (computador).
- **Catálogo vazio** (nenhum item visível): o campo de busca não aparece; vale a mensagem de
  catálogo vazio da 001.
- **Termo só com espaços**: conta como busca vazia; o catálogo completo continua na tela.
- **Várias palavras** ("coca zero"): o item só aparece se todas as palavras forem encontradas no
  item (nome, descrição, etiquetas) ou na sua categoria, em qualquer ordem.
- **Caracteres especiais** ("1,5l", "coca-cola", "ç"): a busca trata pontuação e cedilha sem
  erro. "coca cola" e "coca-cola" encontram o mesmo item; "acucar" encontra "açúcar".
- **Item de bebida alcoólica nos resultados**: aparece com a mesma etiqueta de aviso de sempre.
- **Link direto** (`#cat/...` ou link de item): continua funcionando como hoje; a página abre sem
  busca ativa.
- **Botão "voltar" do navegador**: digitar não cria entradas no histórico; "voltar" não percorre
  buscas anteriores.
- **Pré-visualização do painel**: a busca e a barra funcionam no preview como na página pública,
  porque usam os mesmos componentes.

## Requisitos *(obrigatório)*

### Requisitos funcionais

**Barra de categorias no computador**

- **FR-001**: Quando houver categorias escondidas à direita e/ou à esquerda da barra, e o hóspede
  usar mouse, a barra MUST mostrar uma seta em cada lado que tiver categorias escondidas, e
  nenhuma seta no lado que não tiver.
- **FR-002**: Clicar numa seta MUST avançar a barra naquela direção em aproximadamente a largura
  visível, mantendo parte da última categoria visível como referência, com movimento suave (sem
  animação se o sistema pedir movimento reduzido).
- **FR-003**: Clicar e arrastar a barra com o mouse MUST rolá-la acompanhando o cursor.
- **FR-004**: Um arrasto MUST NOT abrir a categoria sobre a qual começou ou terminou. Um clique
  sem arrasto (movimento abaixo de um pequeno limite) MUST continuar abrindo a categoria como
  hoje.
- **FR-005**: Em qualquer dispositivo, a borda da barra do lado com categorias escondidas MUST dar
  um sinal visual de que há mais conteúdo (ex.: esmaecimento), para a categoria cortada não
  parecer a última.
- **FR-006**: Quando todas as categorias couberem na largura, a barra MUST ficar como hoje: sem
  setas e sem sinal de continuidade.
- **FR-007**: Em telas de toque, o gesto de deslizar a barra MUST continuar funcionando como hoje,
  e as setas MUST NOT aparecer.
- **FR-008**: Ao receber foco pelo teclado, um atalho MUST ficar inteiramente visível na barra. As
  setas são um complemento para o mouse: cada categoria continua alcançável por Tab, e as setas
  não precisam entrar na ordem de foco. Para quem usa mouse, cada seta MUST ter rótulo acessível
  ("Categorias anteriores" / "Próximas categorias") e área de clique de pelo menos 44×44 px.
- **FR-009**: As setas e o sinal de continuidade MUST reagir a mudanças de largura (janela
  redimensionada, zoom, rotação da tela) e à própria rolagem da barra.

**Busca**

- **FR-010**: A página pública MUST oferecer a busca sempre que houver ao menos um item visível,
  sempre ao alcance no topo fixo da página, inclusive depois de rolar:
  - **Telas estreitas (celular)**: um botão de lupa no início da barra fixa de categorias. Tocar
    nele troca a barra pelo campo de busca, já com o foco e o teclado abertos, e um botão de
    voltar ao lado do campo. Voltar limpa a busca e traz a barra de categorias de volta.
  - **Telas largas (computador, tablet na horizontal)**: o campo fica sempre aberto no topo
    fixo, junto da barra de categorias, sem precisar tocar na lupa.
  - O limite entre telas estreitas e largas é o mesmo em que a página já muda para o layout de
    telas largas (feature 001).
  - O botão de lupa e o de voltar MUST ter rótulo acessível ("Buscar itens" / "Fechar busca") e
    área de toque de pelo menos 44×44 px.
- **FR-011**: Os resultados MUST se atualizar enquanto o hóspede digita, sem botão de enviar e sem
  recarregar a página. Enter no campo MUST NOT recarregar nem navegar; no celular, fecha o
  teclado.
- **FR-012**: A busca MUST considerar o nome e a descrição do item, os nomes das etiquetas
  exibidas no item e o nome da categoria. Preço e selo não entram na busca.
- **FR-013**: A busca MUST ignorar maiúsculas e minúsculas, acentos, cedilha, pontuação e espaços
  extras, e MUST encontrar trechos dentro de palavras ("refri" encontra "Refrigerante").
- **FR-014**: Com várias palavras, um item MUST aparecer só se cada palavra for encontrada no item
  ou na sua categoria, em qualquer ordem.
- **FR-015**: Com busca ativa, a página MUST mostrar só as categorias com resultado, na ordem do
  catálogo e com seus títulos, e dentro delas só os itens correspondentes, na ordem do catálogo.
  Quando o nome da categoria corresponder ao termo, MUST mostrar todos os itens visíveis dela.
- **FR-016**: Itens ocultos, categorias ocultas e categorias sem itens visíveis MUST NOT aparecer
  nos resultados, como já não aparecem na página.
- **FR-017**: Com busca ativa em tela larga, a barra de categorias MUST mostrar só as categorias
  com resultado; clicar numa delas MUST rolar até ela dentro dos resultados, sem limpar a busca.
  (Em tela estreita, a barra fica trocada pelo campo enquanto a busca está aberta.)
- **FR-018**: A página MUST indicar quantos itens foram encontrados, e essa contagem MUST ser
  anunciada a leitores de tela quando o hóspede para de digitar, sem interromper a cada tecla.
- **FR-019**: Sem resultados, a página MUST mostrar uma mensagem com o termo buscado, sugerir
  conferir a grafia e oferecer uma ação para limpar a busca e ver todas as categorias.
- **FR-020**: O campo MUST ter um botão para limpar quando houver texto, e a tecla Esc MUST limpar
  a busca. Limpar MUST restaurar o catálogo completo e manter o foco no campo.
- **FR-021**: Abrir um item nos resultados MUST abrir o detalhe como hoje; ao fechar, o hóspede
  MUST voltar aos mesmos resultados, com o termo no campo e na mesma posição da página.
- **FR-022**: O termo buscado MUST NOT ir para o endereço da página nem para o histórico do
  navegador. Recarregar a página começa sem busca. Links diretos de categoria e de item MUST
  continuar funcionando.
- **FR-023**: O campo MUST ter rótulo acessível, área de toque de pelo menos 44 px de altura e
  cores derivadas do tema com o contraste já exigido pela constituição (WCAG 2.1 AA).
- **FR-024**: A busca MUST funcionar só com o conteúdo já carregado na página, sem consultar
  nenhum serviço externo, e sem custo.
- **FR-025**: Informações gerais, contatos e rodapé MUST continuar visíveis no fim da página
  durante a busca.

### Entidades principais

- **Termo de busca**: o texto digitado pelo hóspede. Existe só enquanto a página está aberta; não
  é salvo, enviado nem colocado no endereço.
- **Resultado da busca**: as categorias exibidas (com seus títulos) e, em cada uma, os itens que
  correspondem ao termo, ou todos os itens visíveis quando o nome da categoria corresponde.

Nenhum arquivo de conteúdo muda: a feature não cria campos novos no painel.

## Critérios de sucesso *(obrigatório)*

### Resultados mensuráveis

- **SC-001**: Num computador com mouse, em janelas de 1024 px e 1280 px de largura, 100% das
  categorias são alcançáveis e clicáveis usando só o mouse, com no máximo 3 cliques de seta ou um
  arrasto.
- **SC-002**: Em 10 arrastos da barra começando sobre um atalho, nenhum abre categoria por
  engano; em 10 cliques simples, todos abrem a categoria.
- **SC-003**: Em teste com pelo menos 5 pessoas, todas encontram pela busca um item pedido (ex.:
  "escova de dente") em menos de 10 segundos a partir da página aberta.
- **SC-004**: "agua", "Água" e "ÁGUA" trazem exatamente os mesmos resultados; o mesmo vale para
  "acucar" e "açúcar".
- **SC-005**: Os resultados aparecem sem atraso perceptível (até 0,2 s após cada tecla) num
  celular intermediário, com o catálogo atual e com um catálogo de 200 itens.
- **SC-006**: As metas da constituição continuam atendidas: LCP < 2,5 s em 4G, Lighthouse
  Performance ≥ 90 no celular, sem rolagem horizontal da página a partir de 360 px e sem falhas
  de acessibilidade WCAG 2.1 AA na barra e na busca.
- **SC-007**: No celular, a barra desliza com o dedo como antes e nenhuma seta aparece.

## Premissas

- **Textos da interface da busca** (rótulo e dica do campo, "Nenhum item encontrado…", contagem
  de resultados, rótulos das setas) são **texto de sistema** pelo Princípio III da constituição
  (v1.0.1), como a mensagem de catálogo vazio da 001. Ficam centralizados num módulo de textos
  e não são editáveis no painel.
- **Roda do mouse**: a roda vertical sobre a barra continua rolando a página, não a barra, para
  não "prender" a rolagem quando o cursor passa pela barra fixa no topo. A rolagem horizontal do
  trackpad e Shift + roda continuam funcionando como hoje.
- **Sem tolerância a erro de digitação**: a busca encontra trechos exatos (ignorando acento, caixa
  e pontuação). Sinônimos e correção de grafia ("cerveija") ficam fora do escopo.
- **Sem destaque da categoria atual** na barra conforme a página rola: não foi pedido e fica para
  outra feature, se houver interesse.
- **Busca por preço ou por selo** fica fora: preço é número e o selo é uma marca que o hóspede não
  costuma digitar.
- O administrador não precisa fazer nada: a busca usa o conteúdo já publicado, e a barra se
  adapta sozinha ao número de categorias.
- A largura máxima do conteúdo em telas largas (1200 px) não muda. Com as 8 categorias atuais, a
  barra pode caber inteira em telas grandes; as setas existem para janelas menores e catálogos
  maiores.
