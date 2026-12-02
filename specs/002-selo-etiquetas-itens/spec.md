# Especificação da Feature: Selos personalizados e novas etiquetas para itens

**Branch da feature**: `002-selo-etiquetas-itens`

**Criada em**: 2026-12-02

**Status**: Rascunho

**Entrada**: descrição do usuário: "Preciso de uma nova spec para poder adicionar um selo
personalizado, com uma imagem de logo por exemplo; deve ser possível acrescentar apenas 1 selo.
Também preciso acrescentar etiquetas para itens de consumo." Acompanha a lista real de itens
que o frigobar terá (ver "Catálogo de referência", abaixo) e duas imagens de referência:

- Card da lista "Água mineral sem gás 500 ml — R$ 6,00", com o logotipo "mix24" logo abaixo do
  nome, alinhado à esquerda.
- Detalhe do item "Cerveja long neck — R$ 14,50", com a etiqueta "Alcoólico" à esquerda e o
  logotipo "mix24" à direita, na mesma linha.

**Depende de**: feature 001 (`specs/001-pagina-publica-frigobar/`): card do item, detalhe do
item, etiquetas fixas (FR-004a), painel de edição e validação do conteúdo.

## Esclarecimentos

### Sessão 2026-12-02

- P: "Apenas 1 selo" significa um selo único para o site todo ou vários selos com no máximo um
  por item? → R: Vários selos cadastráveis pelo administrador (ex.: mix24 e outros parceiros);
  cada item exibe **no máximo um** deles.
- P: Quais etiquetas novas acrescentar? → R: Lista fixa proposta: "Zero açúcar", "Com gás",
  "Contém cafeína", "Proteico" e "Só em algumas unidades". Etiquetas criadas pelo administrador
  continuam fora do escopo.
- P (ampliação, PR #19): é preciso uma etiqueta para festividades, e alguma etiqueta deve mudar de
  cor? → R: Sim. Nova etiqueta **"Festivo"** (produtos de temporada: Natal, Páscoa, Réveillon), e
  as etiquetas **"Novo"** e **"Festivo"** passam a usar a **cor principal** do tema; as demais
  continuam na cor de destaque.
- P: A carga do catálogo real faz parte desta feature? → R: Não. A feature entrega selos e
  etiquetas; o hotel cadastra o catálogo pelo painel. A lista serve de referência para validar
  que as etiquetas e o selo atendem aos itens reais.

## Cenários de uso e testes *(obrigatório)*

### História 1 - Hóspede identifica os itens de um parceiro pelo selo (Prioridade: P1)

O hotel tem parceiros (por exemplo, a marca "mix24") que fornecem parte dos itens do frigobar.
Os itens de cada parceiro mostram o logotipo dele, na lista e no detalhe, para que o hóspede
reconheça a marca.

**Por que esta prioridade**: é o pedido central da feature e o que o hóspede vê.

**Teste independente**: com dois selos cadastrados, aplicar um deles a dois itens e o outro a um
terceiro item; abrir a página no celular e conferir que cada item mostra apenas o seu selo, no
card e no detalhe, e que os demais itens não mostram selo.

**Cenários de aceitação**:

1. **Dado** o selo "mix24" aplicado ao item "Água mineral sem gás 500 ml", sem etiquetas,
   **quando** o hóspede vê a lista, **então** o card mostra a imagem do selo logo abaixo do nome,
   alinhada à esquerda, sem alterar a posição do preço.
2. **Dado** o selo "mix24" aplicado à "Cerveja long neck", que tem a etiqueta "Alcoólico",
   **quando** o hóspede abre o detalhe do item, **então** a etiqueta aparece à esquerda e o selo à
   direita, na mesma linha, e o aviso legal de bebida alcoólica continua sendo exibido.
3. **Dado** um item com etiquetas e com selo, **quando** o hóspede vê o card na lista, **então** o
   selo aparece na mesma área das etiquetas, depois delas, sem cortar nem sobrepor texto em telas
   de 360 px de largura.
4. **Dado** um item sem selo, **quando** a página é exibida, **então** nada é mostrado no lugar do
   selo (sem espaço vazio reservado).
5. **Dado** dois itens com selos diferentes, **quando** a página é exibida, **então** cada um
   mostra o seu próprio selo, ambos na mesma altura.
6. **Dado** um leitor de tela, **quando** ele passa pelo selo, **então** anuncia o nome do selo
   (ex.: "mix24") em vez de ignorá-lo ou ler o nome do arquivo.

---

### História 2 - Administrador cadastra selos e escolhe o selo de cada item (Prioridade: P1)

O administrador cadastra pelo painel um ou mais selos, cada um com nome e imagem. Ao editar um
item, escolhe qual selo o item exibe, ou nenhum. Ele também pode trocar a imagem de um selo ou
removê-lo depois.

**Por que esta prioridade**: sem o cadastro pelo painel, o selo dependeria de programador, o que
viola a regra de edição por administradores.

**Teste independente**: pelo painel, cadastrar dois selos, aplicar cada um a um item, publicar e
conferir a página; depois remover um dos selos e conferir que ele some dos itens que o usavam,
sem afetar o outro.

**Cenários de aceitação**:

1. **Dado** nenhum selo cadastrado, **quando** o administrador abre o painel, **então** encontra
   um lugar para cadastrar selos, cada um com nome e imagem.
2. **Dado** um selo já cadastrado, **quando** o administrador cadastra outro com nome diferente,
   **então** os dois ficam disponíveis para os itens.
3. **Dado** um selo chamado "mix24", **quando** o administrador cadastra outro selo com o mesmo
   nome (sem diferenciar maiúsculas nem acentos), **então** a pré-visualização mostra o erro com
   mensagem clara em português e a publicação fica bloqueada até o nome ser corrigido (mesmo
   comportamento do nome de categoria repetido na feature 001).
4. **Dado** selos cadastrados, **quando** o administrador edita um item, **então** escolhe em uma
   lista qual selo o item exibe, ou "nenhum"; não é possível escolher mais de um.
5. **Dado** um selo aplicado a vários itens, **quando** o administrador troca a imagem desse selo,
   **então** todos esses itens passam a mostrar a nova imagem após a publicação, sem editar item
   por item.
6. **Dado** um selo aplicado a itens, **quando** o administrador remove esse selo, **então** a
   página publicada deixa de mostrar selo nesses itens, sem erro de publicação, e os itens com
   outros selos não mudam.
7. **Dado** o envio de um arquivo que não é imagem aceita, **quando** o administrador tenta salvar
   o selo, **então** o painel recusa com mensagem clara em português, como nas demais imagens do
   site.
8. **Dado** o painel de pré-visualização, **quando** o administrador edita um item com selo,
   **então** a pré-visualização mostra o selo como ele aparecerá para o hóspede.

---

### História 3 - Etiquetas adequadas ao catálogo real (Prioridade: P2)

O catálogo real do frigobar inclui bebidas, bomboniere, snacks, mercearia, higiene e itens
diversos. O administrador precisa de etiquetas que façam sentido para esses itens, para destacar
informações úteis ao hóspede.

**Por que esta prioridade**: complementa a página com informação útil, mas a página já funciona
com as etiquetas atuais.

**Teste independente**: aplicar cada etiqueta nova a um item pelo painel e conferir, na página,
o rótulo e o ícone no card e no detalhe.

**Cenários de aceitação**:

1. **Dado** o painel de edição de um item, **quando** o administrador abre a lista de etiquetas,
   **então** encontra as cinco etiquetas atuais e as seis novas (FR-010), cada uma com rótulo em
   português.
2. **Dado** a "Coca-Cola zero 350 ml" com as etiquetas "Zero açúcar" e "Contém cafeína",
   **quando** o hóspede vê a lista e o detalhe, **então** as duas etiquetas aparecem com o mesmo
   visual das etiquetas existentes (rótulo e ícone).
3. **Dado** o "Chá Matte Leão Natural 300 ml" com a etiqueta "Só em algumas unidades", **quando**
   o hóspede vê o item, **então** entende que o item pode não estar no frigobar do seu quarto.
4. **Dado** um item com várias etiquetas e um selo, **quando** a página é exibida em 360 px,
   **então** as etiquetas quebram de linha sem rolagem horizontal e o selo continua visível.
5. **Dado** um item com as etiquetas "Festivo" e "Vegano", **quando** o hóspede vê o card,
   **então** "Festivo" aparece na cor principal do tema e "Vegano" na cor de destaque, ambas
   com texto legível.

---

### Casos de borda

- Imagem de selo muito larga ou muito alta (ex.: banner horizontal, logotipo quadrado): o selo é
  exibido em altura fixa, mantendo a proporção, com largura máxima limitada para não empurrar o
  preço nem quebrar o card.
- Imagem de selo com fundo transparente sobre fundo escuro do tema: o selo é exibido como foi
  enviado; o painel orienta o uso de imagem que funcione sobre o fundo do site (não há
  verificação automática de contraste de imagens).
- Selo removido com itens que o usavam: esses itens passam a ser exibidos sem selo; a publicação
  não falha. Se um selo com o mesmo nome for cadastrado de novo, não há garantia de que os itens
  voltem a exibi-lo — o administrador refaz a escolha.
- Selo renomeado: os itens que o usam continuam exibindo-o, agora com o novo nome como texto
  alternativo.
- Item oculto (não visível) com selo: continua oculto; o selo não muda a visibilidade.
- Arquivo da imagem de um selo ausente ou inválido no conteúdo publicado: a publicação falha com
  mensagem clara apontando o selo, como já acontece com as demais imagens.
- Item com muitas etiquetas e selo no card: a descrição continua limitada a 2 linhas e o selo
  ocupa no máximo uma linha.
- Selo sem nome: o painel exige o nome, porque ele é o texto lido por leitores de tela.
- Item com a etiqueta "Com gás" e "Zero açúcar" ao mesmo tempo (ex.: água com gás): permitido;
  o sistema não restringe combinações de etiquetas.

## Requisitos *(obrigatório)*

### Requisitos funcionais

**Selos personalizados**

- **FR-001**: O sistema MUST permitir que o administrador cadastre, pelo painel, selos
  personalizados, cada um composto de **nome** (obrigatório, até 40 caracteres) e **imagem**
  (obrigatória).
- **FR-002**: O sistema MUST permitir até **10** selos cadastrados, com nomes únicos (sem
  diferenciar maiúsculas nem acentos). Cada item MUST exibir **no máximo um** selo.
- **FR-003**: A imagem do selo MUST aceitar os mesmos formatos do logotipo do site (JPEG, PNG,
  WebP ou SVG) e respeitar o mesmo limite de tamanho de arquivo das demais imagens.
- **FR-004**: Cada item MUST ter uma opção de selo, editável pelo painel, que permite escolher um
  dos selos cadastrados ou "nenhum" (padrão).
- **FR-005**: No card da lista, o selo MUST aparecer abaixo do nome do item, na área das
  etiquetas, depois delas, alinhado à esquerda; quando o item não tiver etiquetas, o selo ocupa
  sozinho essa área (referência: card "Água mineral sem gás 500 ml").
- **FR-006**: No detalhe do item, o selo MUST aparecer na linha das etiquetas, alinhado à direita,
  com as etiquetas à esquerda (referência: detalhe "Cerveja long neck").
- **FR-007**: Todo selo MUST ser exibido na mesma altura fixa, preservando a proporção da imagem,
  com largura máxima que não empurre o preço nem cause rolagem horizontal em telas a partir de
  360 px.
- **FR-008**: O selo MUST ter como texto alternativo o seu nome, para leitores de tela. O selo é
  informativo: não é botão nem link.
- **FR-009**: Trocar a imagem ou o nome de um selo MUST refletir em todos os itens que o usam,
  sem editar item por item. Remover um selo MUST fazer os itens que o usavam serem exibidos sem
  selo, sem falhar a publicação.
- **FR-009a**: A pré-visualização do painel MUST mostrar o selo como ele aparece para o hóspede,
  no card e no detalhe.

**Etiquetas**

- **FR-010**: A lista fixa de etiquetas MUST ganhar seis opções novas, cada uma com rótulo e
  ícone:
  - **Festivo** — produtos de temporada ou de datas comemorativas (Natal, Páscoa, Réveillon);
  - **Zero açúcar** — bebidas e alimentos sem açúcar (ex.: Coca-Cola zero);
  - **Com gás** — bebidas gaseificadas (ex.: Água com gás);
  - **Contém cafeína** — refrigerantes de cola, energéticos, chá mate;
  - **Proteico** — itens ricos em proteína (ex.: Bebida Whey);
  - **Só em algumas unidades** — itens que não estão em todos os hotéis da rede (ex.: Chá Matte
    Leão e Biscoito Globo, só no Rio; Protetor solar).
- **FR-010a**: As etiquetas **"Novo"** e **"Festivo"** MUST usar a **cor principal** do tema como
  fundo, com o texto em preto ou branco escolhido automaticamente pelo contraste (a mesma regra
  já conferida para botões). As demais etiquetas continuam na cor de destaque. Trocar a cor
  principal no painel MUST refletir nessas etiquetas sem outra edição.
- **FR-011**: As etiquetas novas MUST seguir o padrão visual e de acessibilidade das existentes
  (rótulo em português, ícone, contraste conforme o tema) e MUST poder ser combinadas entre si,
  com as existentes e com o selo no mesmo item.
- **FR-012**: As etiquetas existentes (Alcoólico, Sem glúten, Sem lactose, Vegano, Novo) e o
  aviso legal automático de "Alcoólico" MUST continuar funcionando sem mudança. As etiquetas
  novas MUST NOT gerar avisos automáticos.
- **FR-013**: Todo conteúdo já publicado antes desta feature MUST continuar válido sem edição
  manual: itens sem selo e catálogo sem selos cadastrados são situações normais.

### Catálogo de referência

Lista fornecida pelo hotel, usada **apenas como referência** para validar que selos e etiquetas
atendem aos itens reais. A carga desses itens na página está fora do escopo: o hotel cadastra
pelo painel.

| Categoria | Itens |
|-----------|-------|
| Bebidas | Água com gás 500 ml; Água sem gás 500 ml; Água sem gás 1,5 L; Cervejas; Bebida Whey 250 ml; Chá Matte Leão Natural 300 ml (Rio); Coca-Cola original 350 ml; Coca-Cola zero 350 ml; Energético (473 ml ou 250 ml); Fanta Laranja 350 ml; Guaraná Antarctica 350 ml; Isotônico 500 ml; Suco de uva 290 ml; Vodka Smirnoff Ice 269 ml |
| Bomboniere | Chocolate em barra 80 g; Tablete de chocolate 20 g; Chicletes; Barra de cereal |
| Diversos | Adaptador de tomada universal; Carregador Tipo C; Chinelo Havaianas; Fone de ouvido |
| Mercearia | Cup noodles; Pipoca micro-ondas |
| Higiene | Absorvente; Shampoo; Condicionador; Creme dental; Desodorante; Escova dental; Fio dental; Protetor solar (só em algumas unidades) |
| Snacks | Biscoitos; Biscoito Globo (Rio); Doritos; Pringles |

### Entidades principais

- **Selo**: marca visual de um parceiro ou fornecedor. Atributos: nome (único; usado como texto
  alternativo) e imagem. Podem existir de zero a 10 selos. Não tem cor, ícone nem texto visível
  além da própria imagem.
- **Item** (alterado): ganha a escolha de selo — um dos selos cadastrados ou nenhum. Continua com
  nome, descrição, preço opcional, foto opcional, etiquetas e visibilidade.
- **Etiqueta** (alterada): a lista fixa definida pelo sistema passa de 5 para 11 opções (FR-010).
  Cada etiqueta tem rótulo, ícone e cor (principal para "Novo" e "Festivo", destaque para as
  demais — FR-010a).

## Critérios de sucesso *(obrigatório)*

### Resultados mensuráveis

- **SC-001**: Um administrador sem conhecimento técnico cadastra um selo e o aplica a 5 itens em
  até 5 minutos, apenas pelo painel.
- **SC-002**: Em 100% dos itens com selo, o selo escolhido (e só ele) aparece no card e no
  detalhe; em 100% dos itens sem selo, nenhum selo aparece.
- **SC-003**: Em telas de 360 px, nenhum card com selo e até 4 etiquetas causa rolagem horizontal
  ou sobreposição de texto.
- **SC-004**: A página continua dentro das metas da constituição (LCP < 2,5 s em 4G e desempenho
  mobile ≥ 90) com selos aplicados a todos os itens de uma categoria.
- **SC-005**: Trocar a imagem de um selo exige uma única edição no painel, independentemente de
  quantos itens o usam.
- **SC-006**: Todo o conteúdo já publicado antes desta feature continua válido, sem edição manual.
- **SC-007**: Cada item do catálogo de referência que tenha característica coberta por FR-010
  (açúcar zero, gás, cafeína, proteína, disponibilidade limitada) pode ser etiquetado com as
  opções disponíveis.

## Premissas

- O selo não é filtrável nem clicável e não gera aviso automático (diferente da etiqueta
  "Alcoólico").
- A página é uma só para todas as unidades da rede; mostrar ou esconder itens por unidade (ex.:
  itens só do Rio) está fora do escopo. A disponibilidade limitada é indicada pela etiqueta
  "Só em algumas unidades".
- Itens não alimentícios (Higiene, Diversos) usam o mesmo card e detalhe dos demais; não recebem
  tratamento especial.
- Limite de 10 selos é uma margem confortável para parceiros de uma rede pequena; pode ser
  revisto em outra spec.
- Não há verificação automática de contraste para a imagem do selo; o painel apenas orienta.
- Etiquetas criadas livremente pelo administrador continuam fora do escopo (mantém FR-004a da
  feature 001).
