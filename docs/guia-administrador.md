# Guia do administrador do frigobar

Este guia é para quem atualiza a página do frigobar (preços, itens, fotos e textos). Não é
preciso saber programar.

**Endereço do painel**: `https://sura-team.github.io/frigobar/admin/`

---

## Antes de começar (uma vez só)

1. **Crie uma conta no GitHub** (gratuita): acesse <https://github.com/signup>, informe seu
   e-mail, crie uma senha e um nome de usuário.
2. **Peça acesso** à pessoa responsável pelo site, informando seu nome de usuário do GitHub.
   Você vai receber um convite por e-mail: clique em **Aceitar**.
3. Abra o endereço do painel e clique em **Entrar com GitHub**.

> 📷 *Espaço para captura de tela: tela de entrada do painel.*

---

## Como o painel funciona

- Toda alteração vira primeiro um **rascunho**. Os hóspedes **não** veem rascunhos.
- À direita da tela aparece a **pré-visualização**: é exatamente a página do hóspede, do tamanho
  de um celular. Use os botões **Celular / Computador** acima dela para ver também como a página
  fica numa tela grande.
- Quando estiver tudo certo, você **publica**. Em até 10 minutos a mudança aparece para os
  hóspedes.

---

## Alterar um item (preço, nome, foto…)

1. No painel, clique em **Catálogo** → **Catálogo do frigobar**.
2. Clique na categoria (ex.: *Bebidas*) para abri-la e depois no item.
3. Altere o que precisar:
   - **Preço**: use ponto para os centavos, ex.: `12.50`. Preço `0` aparece como "Cortesia".
     Deixe **em branco** para não mostrar o preço ao hóspede.
   - **Foto**: clique em *Escolher uma imagem* e envie do celular ou do computador (JPEG, PNG ou
     WebP, até 10 MB; fotos do iPhone funcionam normalmente). Prefira foto **horizontal** e
     **bem iluminada**.
   - **Mostrar para o hóspede**: desligue para esconder o item sem apagá-lo.
   - **Etiquetas**: marque as que se aplicam ao item (pode marcar várias):
     - *Alcoólico*: bebidas alcoólicas (cervejas, Smirnoff Ice). Mostra automaticamente o aviso
       "Venda proibida para menores de 18 anos".
     - *Sem glúten*, *Sem lactose*, *Vegano*: restrições alimentares.
     - *Novo*: item que acabou de entrar no frigobar.
     - *Festivo*: produtos de temporada ou de datas comemorativas (Natal, Páscoa, Réveillon).

     *Novo* e *Festivo* aparecem na **cor principal** (a mesma dos botões); as demais etiquetas
     usam a **cor de destaque**. As duas cores são escolhidas em **Identidade visual**.
     - *Zero açúcar*: bebidas e alimentos sem açúcar (ex.: Coca-Cola zero).
     - *Com gás*: bebidas gaseificadas (ex.: água com gás).
     - *Contém cafeína*: refrigerantes de cola, energéticos, chá mate.
     - *Proteico*: itens ricos em proteína (ex.: Bebida Whey).
     - *Só em algumas unidades*: itens que não estão em todos os hotéis da rede, como o Chá Matte
       Leão e o Biscoito Globo, no Rio, e o protetor solar.
   - **Selo**: escolha o logotipo do parceiro que aparece no item, ou *Nenhum*. Cada item tem no
     máximo um selo. Veja "Selos de parceiros", abaixo.
4. Confira a pré-visualização à direita.
5. Clique em **Salvar**. Isso cria o rascunho.

Para **mudar a ordem** de categorias ou itens, arraste pelo ícone ☰.

> 📷 *Espaço para captura de tela: edição de um item com a pré-visualização.*

---

## Selos de parceiros

O selo é uma imagem pequena (ex.: o logotipo da *mix24*) que aparece no item, abaixo do nome na
lista e à direita das etiquetas quando o hóspede abre o item.

**Cadastrar um selo** (até 10):

1. Em **Catálogo** → **Catálogo do frigobar**, abra **Selos**, no topo, e clique em
   *Adicionar selo*.
2. Preencha o **Nome do selo** (ex.: `mix24`). É o que leitores de tela falam para quem não
   enxerga a imagem. Não repita nomes.
3. Envie a **Imagem do selo** (JPEG, PNG, WebP ou SVG, até 10 MB). Prefira um logotipo **com
   fundo próprio** ou que fique legível sobre o fundo da página. Confira na pré-visualização.
4. O campo *Identificador* é preenchido sozinho; não precisa mexer.

**Aplicar o selo a um item**: abra o item e, em **Selo**, clique no selo desejado. Para tirar,
escolha *Nenhum*. Dá para cadastrar o selo e aplicá-lo aos itens no **mesmo rascunho**.

**Trocar a imagem ou o nome**: edite o selo em **Selos**. A mudança vale para todos os itens que
usam aquele selo, sem precisar abrir item por item.

**Remover um selo**: apague-o em **Selos**. Os itens que o usavam passam a aparecer **sem selo**,
e o campo *Selo* desses itens mostra o aviso "Selo removido — escolha outro ou Nenhum". A
publicação continua funcionando normalmente.

---

## Ícone e título da página

Os dois ficam em **Textos e contatos**. Eles aparecem na aba do navegador, no histórico, nos
favoritos e no atalho que o hóspede cria com "Adicionar à tela inicial". A pré-visualização do
painel não mostra o ícone nem o título da aba. Para conferir, publique e abra a página.

### Ícone da página (favicon)

1. Em **Ícone da página (favicon)**, logo abaixo do **Logotipo**, envie a imagem (JPEG, PNG,
   WebP ou SVG, até 10 MB).
2. Use uma imagem **quadrada**, de preferência com **512×512 px ou mais**, e um desenho simples
   que continue legível bem pequeno. Um logotipo horizontal fica ilegível no tamanho da aba.
3. Prefira um ícone **com fundo próprio**, ou com cores que apareçam tanto em fundo claro quanto
   escuro: no modo escuro do celular, um desenho escuro e transparente some na aba.

Se a imagem não for quadrada, ela aparece inteira e centralizada, sem esticar. No atalho do
iPhone, as partes transparentes recebem a cor de fundo da página.

**Remover**: apague a imagem do campo e publique. A página volta a mostrar o ícone padrão do
navegador.

> Depois de trocar o ícone, quem já tinha visitado a página pode continuar vendo o ícone antigo
> por um tempo, porque o navegador guarda o ícone em cache. Quem abre a página pela primeira vez
> já vê o novo.

### Título da página

Em **Título da página**, logo abaixo do **Nome do hotel**, digite o texto da aba (até 60
caracteres, uma linha só). Exemplo: `Menu · Andrade Hotéis`. Em branco, o título é
`Frigobar · {nome do hotel}`.

---

## Busca na página

O hóspede pode buscar itens digitando no campo do topo da página. No celular, o campo abre pela
lupa ao lado das categorias; no computador, fica sempre aberto. Não há nada a configurar: a busca
usa o que já está publicado.

A busca procura no **nome** e na **descrição** do item, nas **etiquetas** (ex.: "Sem glúten") e
no **nome da categoria**. Acentos e maiúsculas não importam: "agua" encontra "Água". Buscar o nome
de uma categoria mostra todos os itens dela. Preço e selo não entram na busca, e itens ocultos
nunca aparecem.

Para o hóspede achar o que procura, prefira nomes como o hóspede falaria ("Água com gás 500 ml",
não "AG C/G 500") e use a descrição para detalhes que alguém poderia buscar, como sabor ou marca.

---

## Publicar

1. Confira que **não há aviso vermelho** no topo da pré-visualização. Se houver, ele diz
   exatamente o que corrigir (ex.: "Já existe uma categoria chamada Bebidas").
2. No topo, mude o status para **Pronto**.
3. **Aguarde 1 a 2 minutos**: depois de salvar, o sistema faz uma verificação automática do
   rascunho. Enquanto ela roda, "Publicar" mostra erro — basta esperar e tentar de novo.
4. Clique em **Publicar** → **Publicar agora**.
5. Em até **10 minutos** a página dos hóspedes mostra a mudança.

> 📷 *Espaço para captura de tela: botões de status e Publicar.*

### Se "Publicar" der erro

| O que aparece | O que fazer |
|---|---|
| Aviso vermelho na pré-visualização | Corrija o que o aviso lista, salve e tente de novo. |
| Erro logo depois de salvar | A verificação automática ainda está rodando: espere 1–2 minutos e tente de novo. |
| Erro de **conflito** | Outra pessoa publicou uma alteração no mesmo conteúdo antes de você. Clique em **Excluir alterações não publicadas**, abra o catálogo de novo e refaça a sua alteração. |

---

## Desfazer uma publicação

Se algo foi publicado por engano, dá para voltar à versão anterior em poucos minutos:

1. Acesse <https://github.com/SURA-Team/frigobar/pulls?q=is%3Apr+is%3Amerged> (lista de
   publicações).
2. Abra a publicação que quer desfazer (o título diz o que foi alterado e quando).
3. Clique em **Revert** (no fim da página).
4. Na tela seguinte, clique em **Create pull request** e depois em **Merge pull request** →
   **Confirm merge**.
5. Em até 10 minutos a página volta a mostrar o conteúdo anterior.

> 📷 *Espaço para capturas de tela de cada clique (botão Revert, Create pull request, Merge).*

### Recuperar um salvamento anterior do mesmo rascunho

Cada vez que você clica em **Salvar**, o sistema guarda uma versão. Se outra pessoa salvou por
cima do seu rascunho, abra o rascunho no GitHub (link *Ver no GitHub* no painel), aba
**Commits**, e peça ajuda à pessoa responsável para restaurar a versão desejada.

---

## Boas práticas

- **Avise a equipe** antes de editar o catálogo, para duas pessoas não editarem ao mesmo tempo.
- Use nomes curtos e claros (até 60 caracteres para itens, 40 para categorias).
- Não repita nomes de categoria.
- Fotos: horizontais, fundo limpo, boa luz, até 10 MB.
- O QR code dos quartos **não muda** quando você altera itens ou preços.

## Precisa de ajuda?

Fale com a pessoa responsável pelo site. Para a configuração técnica, veja
[configuracao-cms.md](configuracao-cms.md).
