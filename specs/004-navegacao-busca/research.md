# Pesquisa (Phase 0): Navegação no computador e busca de itens

**Feature**: [spec.md](spec.md) | **Plano**: [plan.md](plan.md)

O contexto técnico não tinha pontos em aberto: a posição da busca no celular foi resolvida na
spec (Esclarecimentos). As decisões abaixo registram as escolhas de desenho e as alternativas
descartadas.

## R1. Estrutura do topo fixo

**Decisão**: um componente novo `BarraTopo` passa a ser o elemento fixo (`position: sticky`) no
lugar do `nav.atalhos`. Ele contém a busca (`Busca`) e a barra de categorias (`CategoryNav`):

| Largura do contêiner `.pagina` | Busca fechada | Busca aberta |
|---|---|---|
| Estreita (< 720 px) | `[lupa] [‹ atalhos ›]` | `[voltar] [campo ✕]` (a barra some) |
| Larga (≥ 720 px) | `[campo ✕] [‹ atalhos ›]` numa linha só | igual: o campo está sempre aberto |

A troca entre os dois modos é feita só por CSS, com a mesma container query `pagina
(min-width: 720px)` que a 001 já usa para o layout largo. Um atributo `data-busca-aberta` no
`BarraTopo` controla o modo estreito. Em tela larga, a lupa e o voltar ficam escondidos e o
atributo não tem efeito.

**Racional**:
- O limite estreito/largo fica idêntico ao da 001, como pede o FR-010.
- O preview do CMS continua fiel, pela mesma razão da R15 da 001: lá a página roda num iframe
  largo com moldura de celular, e media query de largura erraria.
- Uma linha só no computador mantém o topo fixo baixo. O campo tem largura fixa (cerca de
  18 rem) e a barra usa o resto, com setas quando não couber.

**Alternativas descartadas**:
- Detectar a largura em JS (`matchMedia`/`ResizeObserver`) para escolher o modo: duplica a regra
  de layout, quebra no preview e causa um quadro com o layout errado antes da medição.
- Campo acima da barra em duas linhas no computador: ocupa mais altura fixa sem ganho, porque o
  campo não precisa da largura toda.

## R2. Quando mostrar setas: mouse x toque

**Decisão**: as setas só existem visualmente sob `@media (hover: hover) and (pointer: fine)`
(ponteiro principal é mouse ou trackpad). O arrasto só reage a eventos com
`pointerType === 'mouse'`. O sinal de continuidade (esmaecimento) vale para qualquer
dispositivo (FR-005).

**Racional**:
- Celulares e tablets informam ponteiro principal `coarse` e sem `hover`: nenhuma seta aparece
  (FR-007, SC-007).
- O toque continua usando a rolagem nativa: nenhum código de arrasto roda com o dedo.
- Notebook com tela de toque: o ponteiro principal é o trackpad, então as setas aparecem; o
  toque continua nativo (caso de borda da spec).

**Alternativas descartadas**:
- `any-pointer: fine`: alguns Android relatam ponteiro fino por causa de caneta ou teclado com
  trackpad, e as setas apareceriam no celular.
- Mostrar setas sempre que houver overflow: ocupam espaço no celular, onde o deslizar já
  resolve.

## R3. Estado de rolagem da barra (o que está escondido)

**Decisão**: hook `useRolagemHorizontal(ref)` devolve `{ antes, depois }`:
- `antes = scrollLeft > 1`;
- `depois = scrollLeft + clientWidth < scrollWidth - 1`, com 1 px de tolerância para frações de
  pixel do zoom.

O hook recalcula:
- no evento `scroll` da lista (passivo, agrupado por `requestAnimationFrame`);
- num `ResizeObserver` sobre a lista (janela, zoom, rotação, troca de layout) **e sobre cada
  `<li>`**. Observar só a lista não basta: quando a fonte do tema carrega (`font-display:
  swap`), os atalhos mudam de largura e o `scrollWidth` muda, mas a largura da lista continua a
  mesma (análise U1). A medição acontece **dentro do callback** do observer, que roda logo
  depois do layout do quadro. Também é o observer que entrega a primeira medição: não há
  leitura na montagem;
- quando a lista de categorias muda (busca ativa, FR-017).

O resultado vai para `data-antes`/`data-depois` no `<nav class="atalhos">`. O CSS usa esses
atributos para mostrar cada seta e para ligar o esmaecimento. O esmaecimento são duas faixas
(`::before`/`::after` do `<nav>`) com gradiente da cor de fundo do tema, que só mudam de
opacidade no lado com conteúdo escondido. Sem overflow, os dois atributos ficam falsos: nada
muda (FR-006).

**Ajustes medidos na implementação** (perfil de CPU com CPU 4× mais lenta, conteúdo real):
- A primeira versão media na montagem e agendava as medições do observer para o
  `requestAnimationFrame` seguinte. Nesse quadro o layout já estava sujo de novo (imagens
  carregando), e a leitura de `scrollWidth` forçava um layout síncrono de **~76 ms** durante o
  carregamento. Medir dentro do callback do observer eliminou essa tarefa.
- `document.fonts.ready`, previsto pela análise U1, foi retirado: no teste ele resolvia em
  ~40 ms, antes de a fonte do tema chegar (~1 s). Quem detecta a troca de fonte é o observer
  nos `<li>`.
- O esmaecimento começou como `mask-image` na lista. Máscara num contêiner com rolagem obriga a
  repintar a lista quando aparece e a cada quadro de rolagem. As faixas por opacidade ficam com
  o compositor.

Com esses ajustes, o Lighthouse mobile da 004 ficou na mesma faixa do `main` na mesma máquina
(validacao.md).

**Racional**: são poucos eventos, sem estilo inline (a CSP aceita, mas não é preciso), e o mesmo
estado atende setas e esmaecimento.

**Alternativas descartadas**:
- `IntersectionObserver` no primeiro e no último atalho: não detecta bem a borda com frações de
  pixel e exige observar elementos que mudam com a busca.
- Animações guiadas pela rolagem (`animation-timeline: scroll()`) só em CSS: o Safari do iOS
  ainda não suporta de forma ampla.

## R4. Setas

**Decisão**: dois `<button type="button">` sobrepostos às bordas da barra, com ícone
`ChevronLeft`/`ChevronRight` (lucide, já usado), `aria-label` "Categorias anteriores" /
"Próximas categorias", 44×44 px e fundo na cor do tema, para não ficarem sobre o texto do
atalho.
- O clique faz `scrollBy({ left: ±(clientWidth − 96), behavior })`, ou seja, uma "página" menos a
  área das setas. A última categoria visível continua parcialmente à vista como referência.
- `behavior` é `'auto'` com `prefers-reduced-motion: reduce` e `'smooth'` nos demais casos,
  mesma regra do `rolarParaCategoria` da 001.
- As setas têm `tabIndex={-1}`: o teclado alcança cada atalho por Tab (FR-008). Elas mantêm o
  rótulo para quem navega com leitor de tela no modo de leitura.
- A lista recebe `scroll-padding-inline` igual à largura da seta. Cada atalho chama
  `scrollIntoView({ block: 'nearest', inline: 'nearest' })` ao receber foco. Assim o atalho
  focado fica inteiro, fora da área das setas.

**Alternativas descartadas**:
- Rolar um atalho por clique: com 8 categorias, exige muitos cliques (SC-001 pede no máximo 3).
- Setas fora da barra, reduzindo a área da lista: com a seta sumindo no fim, a lista mudaria de
  largura e "pularia".

## R5. Arrastar com o mouse

**Decisão**: hook `useArrastarParaRolar(ref)` com Pointer Events:

1. `pointerdown` com `pointerType === 'mouse'` e botão principal: guarda `x` e `scrollLeft`
   iniciais. Ainda não captura o ponteiro.
2. `pointermove`: ao passar de **6 px** de deslocamento, entra no modo arrasto. Chama
   `setPointerCapture`, aplica a classe `arrastando` (cursor `grabbing`, `user-select: none`) e
   passa a fazer `scrollLeft = inicial − dx`.
3. `pointerup`, `pointercancel` e `lostpointercapture` encerram o arrasto. A captura do ponteiro
   garante o fim do arrasto mesmo com o botão solto fora da barra ou da janela (caso de borda).
4. Um listener de `click` em fase de captura na lista cancela (`preventDefault` +
   `stopPropagation`) o primeiro clique depois de um arrasto (FR-004, SC-002). Um clique com
   movimento abaixo de 6 px segue normal.
5. Os atalhos recebem `draggable={false}` e a lista cancela `dragstart`. Sem isso, o navegador
   começaria a arrastar o link como URL.

A lista **não** usa `scroll-behavior: smooth` no CSS. Com ele, cada atribuição de `scrollLeft`
durante o arrasto seria animada e a barra ficaria "atrasada" em relação ao cursor. A suavidade
das setas vem só do `scrollBy({ behavior })`.

Com overflow, o cursor sobre a barra é `grab` (sob `pointer: fine`).

**Racional**: Pointer Events são suportados em todos os navegadores-alvo. O código é pequeno, sem
dependência, e o limite de 6 px é o padrão usual para distinguir clique de arrasto.

**Alternativas descartadas**:
- Biblioteca de carrossel (Embla, Swiper): de 5 a 20 KB a mais por um comportamento de 40 linhas
  (Princípio VI).
- Mouse Events + listeners em `window`: funciona, mas a captura de ponteiro já resolve o
  "soltar fora" sem listener global.
- Roda vertical rolando a barra: descartada na spec (Premissas).

## R6. Normalização e correspondência da busca

**Decisão**: módulo novo `src/content/busca.ts`, só com funções puras:

- `normalizarParaBusca(texto)`: decompõe com NFD, remove as marcas de acento (a mesma faixa que o
  `slugificar` já usa, extraída para uma função `semAcentos` compartilhada em `derive.ts`),
  passa para minúsculas, troca tudo o que não é `[a-z0-9]` por espaço e junta espaços repetidos.
  Exemplos: "Coca-Cola" → "coca cola"; "1,5l" → "1 5l"; "Açúcar" → "acucar".
- `termosDaBusca(consulta)`: normaliza e quebra em palavras. Consulta vazia ou só com espaços =
  nenhum termo = sem busca.
- `criarIndiceBusca(categorias)`: para cada item visível, monta um texto normalizado com nome,
  descrição, rótulos das etiquetas (`ETIQUETAS[id].rotulo`) e nome da categoria.
- `filtrarCatalogo(categorias, indice, termos)`: um item corresponde quando **cada** termo é
  trecho (`includes`) do seu texto indexado (FR-013/FR-014). Devolve as categorias com
  resultado, na ordem original, só com os itens correspondentes, e o total de itens.

Como o nome da categoria faz parte do texto de cada item, uma busca que bate com o nome da
categoria inclui todos os itens dela (FR-015), sem caso especial. Preço e selo ficam fora do
texto (FR-012).

**Racional**: regra simples, previsível e testável com tabelas de exemplos. Atende todos os
exemplos da spec ("agua"/"ÁGUA", "acucar"/"açúcar", "coca cola"/"coca-cola", "refri", "higi").

**Alternativas descartadas**:
- Fuse.js ou outra busca aproximada: dependência nova, resultados menos previsíveis, e tolerância
  a erro de digitação está fora do escopo (Premissas).
- Casar só o começo das palavras: "gas" encontraria "gás", mas "late" não encontraria
  "Chocolate". A spec pede trechos dentro de palavras.
- Tratar a categoria como bloco separado ("categoria inteira se o nome casar, senão itens"):
  com várias palavras ("bebidas zero") não encontraria um item cuja categoria tem uma palavra e
  o nome tem a outra.

## R7. Atualização e desempenho

**Decisão**:
- O termo é um estado controlado no `App`.
- O índice é calculado com `useMemo` a partir das categorias exibidas e o filtro roda a cada
  tecla, de forma síncrona, também com `useMemo`.
- O anúncio da contagem para leitores de tela usa uma região `aria-live="polite"` separada,
  atualizada só 700 ms depois da última tecla. A contagem visível aparece na hora (FR-018).

**Racional**: com 200 itens e poucos termos, o filtro custa bem menos de 1 ms, e não precisa de
debounce nem de `useDeferredValue` para cumprir os 0,2 s do SC-005. O atraso só no anúncio
evita que o leitor de tela fale a cada tecla.

**Alternativas descartadas**: debounce no próprio filtro, que deixaria os resultados atrasados
para quem enxerga sem necessidade.

## R8. Ciclo de vida do termo e integração com o detalhe e os links

**Decisão**:
- O termo não vai para a URL, nem para o `history`, nem para o armazenamento local (FR-022).
- O `useItemAberto` não muda. Abrir um item faz `pushState(#item/…)` como hoje e fechar volta
  pelo histórico. O termo continua no estado do `App`, e os cards filtrados continuam montados
  (mesma `key` = slug), então o foco volta ao card de origem (FR-021).
- Links diretos `#cat/…` e `#item/…` continuam como estão: a página abre sem busca.
- Um atalho clicado durante a busca usa o mesmo `rolarParaCategoria`, porque a seção filtrada
  mantém o id `cat/<slug>` (FR-017).

## R9. Posição da página ao buscar

**Decisão**: a cada mudança de termo, se o início do `<main>` estiver acima da borda inferior do
topo fixo (página já rolada além do início do catálogo), a página rola sem animação até o
catálogo começar logo abaixo do topo fixo.

**Racional**:
- No celular, o hóspede pode abrir a lupa no meio da página. Quando os resultados encolhem, o
  navegador o deixaria olhando o rodapé ou um espaço vazio.
- Se a página ainda está no cabeçalho, nada se move, e o hóspede vê os resultados aparecerem
  logo abaixo.

**Alternativa descartada**: rolar sempre para o topo da página. Esconderia os resultados atrás
da foto de capa no celular.

## R10. Lupa no celular abre o teclado

**Decisão**: o clique na lupa chama `flushSync(() => setBuscaAberta(true))` e, em seguida,
`campo.focus()`, ainda dentro do gesto do usuário. O campo é `<input type="search">` com:
- `enterKeyHint="search"`;
- fonte de 16 px, para o Safari do iOS não dar zoom ao focar;
- botão "x" nativo escondido por CSS (`::-webkit-search-cancel-button`), porque a página tem seu
  próprio botão de limpar, com rótulo e 44 px.

O formulário tem `role="search"`. No `submit`, ele cancela o envio e tira o foco do campo, o que
fecha o teclado no celular (FR-011).

**Racional**: o Safari do iOS só abre o teclado se o `focus()` acontecer de forma síncrona no
gesto. Num `useEffect` depois da renderização, o teclado não abriria.

**Teclado**:
- **Esc** com texto limpa e mantém o foco (FR-020).
- **Esc** com o campo já vazio, em tela estreita, fecha a busca como o botão voltar e devolve o
  foco à lupa.
- **Voltar** limpa e fecha.

## R11. Barra de categorias durante a busca e catálogo com uma categoria

**Decisão**:
- A presença da barra de atalhos continua decidida pelo catálogo completo, como na 001: só
  existe com mais de uma categoria exibida.
- Com a barra presente e a busca ativa, ela recebe só as categorias com resultado. Pode ter uma
  só, ou nenhuma quando não há resultado. Isso evita que a barra apareça e suma enquanto se
  digita.
- A busca existe sempre que há pelo menos um item visível. Com uma categoria só, o topo fixo
  mostra apenas a busca (caso de borda da spec).
- Catálogo sem itens: o `BarraTopo` não aparece e vale o `EmptyState` da 001.

## R12. Textos fixos de interface

**Decisão**: os textos novos ficam num módulo só, `src/components/textos.ts`:
- rótulo e dica do campo;
- "Limpar busca", "Buscar itens", "Fechar busca";
- "Categorias anteriores", "Próximas categorias";
- contagem no singular e no plural;
- mensagem sem resultado e o botão "Ver todas as categorias".

**Racional**: aplica a exceção de "texto de sistema" do Princípio III (constituição v1.0.1), que
exige o módulo centralizado. A mensagem de catálogo vazio da 001 (`EmptyState`) também passa para
esse módulo, para cumprir a mesma regra. O aviso legal de álcool já está centralizado em
`src/icons/tags.ts` e não muda. Centralizar facilita transformar esses textos em campos do painel
no futuro, se o hotel pedir.

## R13. Estratégia de testes

**Decisão**:
- **Unitários** (Vitest, sobre fixtures):
  - `busca.test.ts`: tabela de exemplos de normalização e correspondência, incluindo todos os
    exemplos da spec, itens ocultos, várias palavras, termo só com espaços e categoria inteira.
  - `navegacao-busca.test.tsx`: `Busca` (Esc em dois passos, limpar, voltar, Enter sem envio),
    `App` com o filtro (contagem, sem resultados, barra filtrada) e `CategoryNav` (setas
    conforme `scrollLeft`/`scrollWidth`/`clientWidth` simulados no jsdom; clique cancelado
    depois de arrasto).
- **E2E** (Playwright, fixtures com 3 categorias):
  - `computador.spec.ts`:
    - janela de 420 px sem toque: as 3 categorias não cabem, as setas aparecem, um clique na
      direita leva ao fim, e um arrasto rola a barra sem abrir a categoria;
    - janela de 1280 px: nenhuma seta;
    - busca "agua" mostra só as águas.
  - `hospede.spec.ts` (360 px com toque): nenhuma seta, a lupa abre o campo, "agua" filtra, o
    voltar restaura e o item abre e fecha mantendo os resultados.
  - `acessibilidade.spec.ts`: axe também com a busca ativa e no estado sem resultados.
- **Manual** (quickstart): conteúdo real com 8 categorias em 1024/1280 px (SC-001), celular real
  (SC-007, teclado do iOS), teste com pessoas (SC-003) e Lighthouse (SC-006).

**Racional**: o jsdom não calcula layout, então o comportamento visual das setas é provado no
Playwright e o jsdom cobre a lógica com medidas simuladas. As fixtures continuam com 3
categorias: os testes existentes não mudam.
