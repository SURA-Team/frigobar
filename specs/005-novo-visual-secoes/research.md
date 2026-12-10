# Pesquisa (Fase 0): Novo visual com seções

Decisões técnicas para a feature 005. Sem itens "NEEDS CLARIFICATION" em aberto: as quatro
decisões de produto foram respondidas pelo usuário (ver Esclarecimentos da spec).

## R1. Onde ficam as seções no conteúdo

- **Decisão**: lista plana `secoes[]` em `catalog.json` (antes de `selos`), e cada categoria
  guarda só o `id` da seção em `secao`. Mesmo padrão dos selos (feature 002): `id` gerado pelo
  widget `identificador`, escolha pelo widget de referência que lê o rascunho.
- **Por quê**: não muda a estrutura de `categorias[]` (migração mínima, links `#cat/` e `#item/`
  intactos); o administrador continua reordenando categorias como hoje; o painel já tem a
  mecânica de referência testada.
- **Alternativas**: aninhar `secoes[].categorias[].itens[]` (três níveis de lista no Decap,
  mover categoria entre seções exige recortar e colar, migração grande); seção como campo de
  texto livre na categoria (erros de digitação, sem lugar para cores e textos da seção).

## R2. Categoria sem seção válida

- **Decisão**: categorias sem `secao`, ou apontando para seção removida, formam um grupo final
  implícito: apresentação em grade, sem faixa, sem rótulo na barra, cores do tema. Um catálogo
  sem `secoes` vira um grupo só, assim.
- **Por quê**: o build nunca falha por referência órfã (como selos, R4 da 002) e conteúdo antigo
  continua válido. A grade é a apresentação genérica do Figma; a lista é o bloco específico
  "no seu quarto".

## R3. Cores da seção como variáveis CSS

- **Decisão**: `derive.ts` resolve, para cada seção, `cor` (padrão: principal do tema), `corApoio`
  (padrão: a própria `cor`; para o grupo sem seção, a secundária do tema), `corSobre` (preto ou
  branco: branco sempre que atinge 4,5:1, como nas faixas do Figma; senão, o de maior contraste) e `corRotulo` (a `cor` se tiver contraste ≥ 4,5:1 com o fundo do
  tema, senão a cor do texto). O componente aplica como `style` com `--cor-secao`,
  `--cor-secao-apoio`, `--cor-sobre-secao` e `--cor-secao-rotulo` no contêiner da seção, no chip e
  na pílula do detalhe.
- **Por quê**: o CSS continua sem cor fixa (Princípio III) e a garantia de contraste é automática,
  sem bloquear o administrador: preto ou branco sempre atinge 4,5:1 sobre qualquer cor. A CSP já
  permite `style` inline (`'unsafe-inline'` em `style-src`); de todo modo o React aplica estilo
  pelo CSSOM.
- **Alternativas**: classes geradas no build (não funcionam na pré-visualização do rascunho);
  validar contraste e recusar a cor (fricção desnecessária, já que o texto se adapta).

## R4. Chip ativo pela rolagem

- **Decisão**: hook `useCategoriaAtiva(slugs)` com `scroll` passivo + `requestAnimationFrame`:
  ativa a última categoria cujo topo está acima da linha logo abaixo do topo fixo (altura medida
  de `.barra-topo` no mesmo quadro); no fim da página, a última. Ao mudar, a lista de chips rola
  na horizontal com `scrollTo({ left })` calculado pelo `offsetLeft` do chip (nunca
  `scrollIntoView`, que pode mexer na rolagem vertical). Chip ativo recebe `aria-current="true"`
  e `data-ativo`.
- **Por quê**: ~10 medições por quadro são baratas e já depois do layout (diferente da medição na
  montagem, que a 004 evitou). `IntersectionObserver` com margem dependente da altura variável
  do topo fica mais complexo e não resolve o "fim da página".
- **Sem jsdom**: o hook só lê o DOM dentro do callback; nos testes de componente o primeiro chip
  fica ativo.

## R5. Detalhe como painel da base

- **Decisão**: continua o `<dialog>` nativo da 001 (foco, Esc, histórico). No modo estreito
  (container query < 720 px) ele é posicionado na base, largura total, `max-height: 92dvh`, cantos
  superiores de 28 px, puxador decorativo e animação de subida desligada com movimento reduzido.
  Em ≥ 720 px, janela centralizada (até 560 px; foto em cima). O conteúdo fica num `div` interno:
  clique cujo alvo é o próprio `<dialog>` (o fundo escurecido) chama o mesmo `onFechar` do botão.
- **Por quê**: reaproveita a acessibilidade e o controle de histórico já testados; o fechamento
  pelo fundo precisa que o `dialog` não tenha área própria além do fundo.

## R6. "Ver os N itens"

- **Decisão**: estado local `expandida` em cada categoria de grade; limite `ITENS_INICIAIS_GRADE
  = 6`. Expande também quando o item aberto (link direto ou busca) está além dos 6. Ao expandir pelo
  botão, o foco vai para o 7º card. Durante a busca o limite não se aplica (prop `semLimite`).
- **Por quê**: simples, sem mexer na URL; o foco não se perde quando o botão some.

## R7. Busca com seções

- **Decisão**: o campo fica sempre visível também no celular (topo em duas linhas, como no
  Figma); a lupa e o botão "voltar" da 004 saem. Esc limpa o campo. O índice ganha o texto de
  disponibilidade e o nome da seção (buscar "mix" traz a MIX 24). Durante a busca as faixas das
  seções somem e os grupos com resultado mantêm a aparência (lista/grade).
- **Por quê**: o Figma mostra o campo aberto; sem a troca barra ↔ campo some o caso especial do
  teclado do iOS (R10 da 004). Disponibilidade é texto que o hóspede procura ("Rio").

## R8. Negrito nas informações

- **Decisão**: função pura `partesComNegrito(texto)` que divide por `/\*\*([^*\n]+?)\*\*/` em
  partes `{ texto, negrito }`; o componente monta `<strong>` e texto comum (nunca HTML), com
  `white-space: pre-line` para as quebras. `**` sem par fica literal.
- **Alternativas**: biblioteca de markdown (peso no bundle e formatações não pedidas).

## R9. Selo no detalhe

- **Decisão**: `derive` marca `seloExibido` só quando o selo do item existe **e** é diferente do
  `selo` da seção da categoria (selo da seção órfão = nenhum). Cards nunca mostram selo.

## R10. Logotipo da faixa

- **Decisão**: campo `logo` da seção, tipo de mídia `logo` (variantes 400/800 WebP; SVG copiado),
  exibido em caixa de até 156 × 104 px com `object-fit: contain`. A migração usa o SVG branco do
  Figma salvo em `public/uploads/mix24-logo-branco.svg`.
- **Grafismo**: círculo desenhado com `radial-gradient` da `--cor-secao-apoio`, posicionado no
  canto inferior direito da faixa (decorativo, `aria-hidden`).

## R11. Ícones

- **Decisão**: só ícones do `lucide-react` já usado: `ChevronRight` (seta do card e do botão),
  `X` (fechar), `MapPin` (disponibilidade), `ConciergeBell` (aviso da seção), `TriangleAlert`
  (álcool). Nada de SVG do Figma além do logotipo, que é conteúdo.

## R12. Migração do conteúdo publicado

- **Decisão**: editar `content/catalog.json` e `content/site.json` no próprio PR (FR-024): seções
  `frigobar` (lista, pílula "No seu quarto") e `mix24` (grade, `#E82429`/`#F37B20`, texto branco, logotipo
  branco, título "Conveniência MIX 24", descrição e aviso do Figma, selo da marca = selo MIX24
  existente); `secao` em cada categoria; nomes curtos ("Bebidas", "Alcoólicas"...); descrição da
  categoria Frigobar; descrição "Apenas nas unidades do Rio de Janeiro" movida para
  `disponibilidade`; boas-vindas e informações com os textos do Figma.
- **Vermelho**: o `#E82429` do Figma com texto branco dá 4,45:1, abaixo do AA (4,5:1) para o
  texto pequeno da faixa, do chip e da pílula; com ele a página trocaria o texto para preto. A
  migração usou primeiro `#E62429` (4,52:1). **Revisto com o usuário**: a cor da marca tem de ser
  a do Figma, com texto branco. A seção ganhou `textoSobreCor` (automático, branco ou preto); a
  MIX 24 usa `#E82429` com `branco`. Abaixo de 4,5:1 o painel avisa, mas não impede publicar
  (constituição, Princípio V: "alertar ou impedir").
- **Por quê**: o visual depende das seções; publicar sem migrar mostraria tudo no grupo genérico.
  Depois do merge, o hotel muda tudo pelo painel.
