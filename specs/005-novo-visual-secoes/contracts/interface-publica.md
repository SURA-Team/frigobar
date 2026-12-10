# Contrato: interface pública — delta da feature 005

Complementa [../../004-navegacao-busca/contracts/interface-publica.md](../../004-navegacao-busca/contracts/interface-publica.md).
Itens não citados aqui continuam valendo.

## 1. Topo fixo

- `.barra-topo` contém o formulário `role="search"` ("Buscar itens") e o `<nav
  aria-label="Categorias">`. **Mudança**: o campo fica sempre visível em qualquer largura; não
  existem mais os botões "Buscar itens" (lupa) e "Fechar busca" (voltar) da 004. Esc com texto
  limpa o campo; Esc com o campo vazio não faz nada.
- Em < 720 px: campo numa linha, chips na linha de baixo. Em ≥ 720 px: campo à esquerda e chips à
  direita (como na 004).

## 2. Chips agrupados

- A lista `.atalhos__lista` contém, por grupo, um `<li>` de divisor (`aria-hidden`, a partir do
  2º grupo), um `<li class="atalhos__rotulo">` com o nome da seção (quando houver rótulo) e um
  `<li>` por categoria com o link `.atalhos__link` (`href="#cat/<slug>"`).
- O link mostra o ícone e o nome curto (ou o nome). O link ativo tem `aria-current="true"` e
  `data-ativo="true"`; fica preenchido com `--cor-secao` e texto `--cor-sobre-secao`.
- Setas, arrasto e esmaecimento seguem o §5 da 004.

## 3. Seções e categorias

- Cada grupo é um `<section class="secao" data-apresentacao="lista|grade">` com as variáveis
  `--cor-secao`, `--cor-secao-apoio`, `--cor-sobre-secao` e `--cor-secao-rotulo`.
- A faixa (`.secao__faixa`) só existe com logotipo, título ou descrição e fora da busca. O título
  da faixa é `<h2>`; o logotipo tem o nome da seção como texto alternativo.
- Cada categoria continua `<section id="cat/<slug>">` com o título `<h2>`/`<h3>` (h3 dentro de
  seção com faixa) e a lista `<ul class="categoria__itens">` de botões que abrem o detalhe.
- Grade com mais de 6 itens: botão "Ver os N itens" (`.categoria__ver-todos`) depois da lista.

## 4. Detalhe

- `<dialog class="detalhe">` com conteúdo em `.detalhe__painel`. Clique no próprio `<dialog>`
  (fundo) fecha. O botão de fechar é só ícone com `aria-label="Fechar"` e recebe o foco ao abrir.
- Ordem: `.detalhe__origem` (pílula da seção + categoria), botão fechar, foto, `<h2>` nome, preço,
  etiquetas/selo, `.detalhe__disponibilidade` (rótulo "Disponibilidade"), descrição, aviso de
  álcool, `.detalhe__aviso-secao`.

## 5. Bloco final

- `<section class="info">` com `<h2>` "Informações", texto com `<strong>` nos trechos `**...**`,
  contatos (se houver) e o texto do rodapé, no mesmo bloco areia.
