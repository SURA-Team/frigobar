# Pesquisa (Phase 0): selos personalizados e novas etiquetas

Decisões técnicas da feature 002. Parte da base da feature 001
([../001-pagina-publica-frigobar/research.md](../001-pagina-publica-frigobar/research.md)):
Decap CMS 3.21 com widgets próprios, schema Zod validado no build, imagens otimizadas por
`scripts/optimize-images.ts` e pré-visualização com os mesmos componentes da página.

Nenhuma dependência nova.

---

## R1 — Onde ficam os selos cadastrados

**Decisão**: na raiz de `content/catalog.json`, em uma lista `selos`, antes de `categorias`.

**Racional**: os itens que usam o selo estão no mesmo arquivo. Assim, o widget de escolha do
selo no item (R3) lê os selos **do rascunho em edição**: o administrador cadastra um selo e já o
aplica aos itens no mesmo rascunho, sem publicar antes. No painel, o campo "Selos" aparece acima
de "Categorias", na ordem natural (cadastrar → aplicar).

**Alternativas consideradas**:
- `site.json` + widget `relation` do Decap: o `relation` busca a versão salva no repositório, não
  o rascunho aberto. Com `editorial_workflow`, um selo novo só apareceria para os itens depois de
  publicado, o que obriga a publicar duas vezes.
- Arquivo novo `content/selos.json` (coleção própria): mesma limitação do `relation`, mais um
  arquivo no contrato e no CI.

## R2 — Referência estável do item para o selo

**Decisão**: cada selo tem um `id` gerado automaticamente pelo painel (8 caracteres `[a-z0-9]`),
que não aparece para o administrador. O item guarda só o `id` do selo escolhido.

**Racional**: a spec exige que renomear ou trocar a imagem do selo continue valendo para todos os
itens que o usam (FR-009). Uma referência pelo nome quebraria ao renomear. Uma referência pela
posição na lista quebraria ao reordenar.

**Como**: widget `identificador` (só leitura) que, se o valor estiver vazio ao montar ou ao
renderizar de novo, gera o id com `crypto.getRandomValues` e chama `onChange`. Se mesmo assim
um selo for salvo sem id, o schema recusa: a pré-visualização mostra o erro e a publicação fica
bloqueada. O schema exige ids únicos. Se um id se repetir
(ex.: JSON editado à mão), a mensagem é: "Dois selos com o mesmo identificador; remova um deles e
cadastre de novo".

**Alternativas consideradas**: o widget `uuid` da comunidade é uma dependência a mais para uma
função de 10 linhas. Um `hidden` com `default` não gera valor diferente para cada selo.

## R3 — Escolha do selo no item (painel)

**Decisão**: widget customizado `selo`. Ele lista os selos do rascunho atual, com miniatura e
nome, e a opção "Nenhum" (padrão). Grava o `id` escolhido, ou `""` para "Nenhum".

**Racional**: o Decap entrega aos widgets `getEntry()`, que lê o rascunho atual direto do store
(o `entry` antigo está depreciado e pode estar desatualizado). Isso atende ao rascunho único (R1)
e ao "no máximo um selo por item" por construção: é uma escolha única, não multi-seleção.
Acessibilidade: `radiogroup` com navegação por setas, no mesmo padrão do `IconWidget`.

**Atualização (implementação)**: no Decap real, um campo de item recolhido não renderiza de
novo quando a lista de selos muda no mesmo rascunho. O widget mostrava só "Nenhum" até receber
foco. A solução é um único verificador, compartilhado pelos widgets de selo, que a cada 700 ms
compara a lista de selos do rascunho e só faz os widgets renderizarem de novo quando ela muda.
Isso foi validado no `cms:local` (ver `validacao.md`).

**Referência órfã** (o item aponta para um selo removido): o widget mostra "Selo removido — escolha
outro ou Nenhum" e não marca nenhuma opção. Nada é apagado sozinho.

**Alternativas consideradas**: `select` com opções fixas na config (o administrador não poderia
cadastrar selos). `relation` (ver R1).

## R4 — Selo removido com itens que o usavam

**Decisão**: uma referência órfã é **válida** no schema e é **ignorada na exibição**: o item
aparece sem selo. A publicação não falha (FR-009).

**Racional**: o Decap não permite que remover um item da lista `selos` limpe campos em outros
pontos do formulário. Tornar a referência órfã um erro bloquearia a publicação toda vez que um
selo saísse de uso, contra a spec.

**Alternativa considerada**: erro bloqueante com a lista dos itens afetados. Foi descartado
porque contraria o FR-009 e pune a operação mais comum (o parceiro saiu).

## R5 — Imagem do selo: otimização e exibição

**Decisão**:
- Novo tipo de mídia `selo` em `listarMidias`: o arquivo é validado (existência e tamanho) como
  as demais imagens e otimizado em WebP com larguras **160 e 320 px**. SVG é copiado sem
  conversão, como o logotipo.
- Na página, o selo tem **altura fixa de 24 px** no card e no detalhe, `width: auto`,
  **largura máxima de 96 px** e `object-fit: contain`. O componente calcula `sizes` pela
  proporção que está no manifesto (`min(96, 24 × largura/altura)` px). Assim, o navegador baixa
  a variante de 160 px em quase todos os celulares.
- `loading="lazy"` no card, como as fotos. O selo nunca é o elemento de LCP.

**Racional**: um logotipo enviado com 2–5 MB seria baixado inteiro em cada card. Larguras de
160/320 px cobrem 96 px CSS em telas até 3x. A altura fixa atende ao FR-007: selos diferentes
ficam alinhados e um logotipo largo não empurra o preço.

**Alternativas consideradas**: reaproveitar as larguras de foto (400/800), que dariam download
3–5x maior que o necessário. Servir o original, que fere o Princípio V.

## R6 — Layout no card e no detalhe

**Decisão**:
- **Card**: a linha de etiquetas vira uma linha de "marcas" (`.card__marcas`) com as etiquetas e,
  depois delas, o selo. Ela usa `flex-wrap` e o selo nunca quebra ao meio. Sem etiquetas, o selo
  ocupa a linha sozinho, abaixo do nome (FR-005). Sem selo e sem etiquetas, a linha não é
  renderizada (sem espaço vazio).
- **Detalhe**: a linha tem as etiquetas à esquerda e o selo à direita (`margin-inline-start: auto`)
  (FR-006). Com muitas etiquetas, o selo desce para a linha seguinte, alinhado à direita.
- Componente novo `SeloItem`: um `<img>` com `alt` igual ao nome do selo (FR-008). Ele não é
  interativo. No card, que é um `<button>`, o `<img>` é conteúdo inline válido e o nome do selo
  entra no nome acessível do botão, o que é aceitável porque informa a marca.

## R7 — Novas etiquetas

**Decisão**: acrescentar ao registro fixo de `src/icons/tags.ts` (ícones do `lucide-react`, que
já é dependência):

| id | Rótulo | Ícone |
|----|--------|-------|
| `zero-acucar` | Zero açúcar | `CandyOff` |
| `com-gas` | Com gás | `Bubbles` |
| `cafeina` | Contém cafeína | `Coffee` |
| `proteico` | Proteico | `Dumbbell` |
| `algumas-unidades` | Só em algumas unidades | `MapPin` |

**Racional**: o registro já alimenta o schema (`ETIQUETA_IDS`), o painel (opções do `select`) e
a página (`TagBadge`). Acrescentar entradas não exige mudar esses pontos (Princípio III, sem
duplicação). As etiquetas usam a cor de destaque já validada por contraste. Custo no bundle:
cerca de 1–2 KB gzip, pelos 5 ícones.

**Ampliação (PR #19)**: etiqueta `festivo` ("Festivo", ícone `PartyPopper`). Cada definição de
etiqueta ganha `cor: 'principal' | 'destaque'`, com padrão `destaque`. `novo` e `festivo` usam
`principal` (FR-010a). O `TagBadge` aplica a classe `etiqueta--principal`, que usa
`--cor-principal` e `--cor-sobre-principal`. São os mesmos tokens dos botões, e o contraste deles
já é bloqueado pela regra `sobre-principal` de `validarContrasteTema`. Nenhum token nem regra de
contraste novos.

Nenhuma das novas gera aviso automático. `AVISO_ALCOOL` continua exclusivo de `alcoolico`
(FR-012).

## R8 — Pré-visualização do painel

**Decisão**: `mesclarConteudo.normalizarCatalogo` passa a normalizar `selos` (ignora entradas
sem id, nome ou imagem enquanto o administrador ainda preenche) e `item.selo`. `trocarMidias`
troca a imagem do selo pela URL do upload ainda não publicado (blob), como já faz com fotos. Com
isso, a pré-visualização mostra o selo no card e no detalhe antes de publicar (FR-009a).

`errosDoRascunho` já roda o schema Zod. Nome repetido, limite de 10 e id repetido aparecem na
pré-visualização sem código extra.

## R9 — Compatibilidade com o conteúdo existente

**Decisão**: `selos` tem `default([])` e `item.selo` é opcional (vazio = sem selo). O
`catalog.json` atual e os fixtures continuam válidos sem edição (FR-013, SC-006). O schema
continua estrito: campos desconhecidos continuam falhando.
