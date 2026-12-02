# Quickstart: validação da feature 002

Roteiro para **provar** que selos e novas etiquetas funcionam de ponta a ponta. Os comandos de
ambiente, os gates e o fluxo de publicação são os da feature 001
([../001-pagina-publica-frigobar/quickstart.md](../001-pagina-publica-frigobar/quickstart.md)).
Formato dos dados: [data-model.md](data-model.md) e
[contracts/content-files.md](contracts/content-files.md).

## Pré-requisitos

- Ambiente da feature 001 funcionando (`npm install`, navegadores do Playwright).
- Os fixtures de teste (`tests/fixtures/`) passam a ter dois selos (um PNG largo e um SVG
  quadrado). Os selos são aplicados a itens com e sem etiquetas, e um dos itens aponta para um
  selo removido.

## Gates automatizados

```powershell
npm run lint
npm run typecheck
npm run validate       # content/ real continua válido sem edição (SC-006)
npm test               # schema, derive, mídia, widgets, preview e componentes
npm run build
npm run size           # JS da página pública continua ≤ 100 KB gzip
npm run test:e2e       # jornadas do hóspede + axe em 360×740
```

O que os testes precisam cobrir:

| Área | Cenários |
|------|----------|
| Schema | selos válidos; nome vazio/longo/repetido (com acento e maiúscula); 11 selos; id repetido; formato de imagem; item sem `selo`, com `""`, com id existente e com id órfão (válido); `catalog.json` antigo sem `selos` (válido); etiquetas novas aceitas e repetidas recusadas |
| Derivação | o item recebe o selo resolvido; o id órfão resulta em sem selo |
| Mídia | a imagem de cada selo entra em `listarMidias` como `selo`; arquivo ausente ou acima de 10 MB gera erro em `selos[i].imagem` |
| Componentes | card: selo após as etiquetas, sem linha vazia quando não há etiquetas nem selo; detalhe: etiquetas à esquerda e selo à direita; `alt` igual ao nome; etiquetas novas com rótulo e ícone |
| Painel | widget `identificador` gera id quando vazio e mantém o existente; widget `selo` lista os selos do rascunho, marca o atual, grava `""` em "Nenhum" e avisa quando o id é órfão; config tem "Selos" acima de "Categorias" |
| Pré-visualização | o selo recém-enviado (blob) aparece no card e no detalhe; nome repetido aparece como erro |
| E2E (360×740) | o card com selo e 4 etiquetas não tem rolagem horizontal (SC-003); o detalhe mostra o selo à direita; o item com selo órfão abre sem selo; axe sem violações |

## Validação manual no painel (`npm run cms:local`)

1. Em **Catálogo → Selos**, cadastre "mix24" com um PNG horizontal. Confira que o campo de
   identificação é preenchido sozinho.
2. Tente cadastrar "MIX24": a pré-visualização mostra o erro de nome repetido.
3. Cadastre um segundo selo com um SVG quadrado.
4. Em "Água mineral sem gás 500 ml", escolha "mix24". Em "Cerveja long neck" (com "Alcoólico"),
   escolha "mix24". Em outro item, escolha o segundo selo.
5. Na pré-visualização, modo celular:
   - o card da água mostra o selo abaixo do nome, à esquerda, com o preço no lugar;
   - o detalhe da cerveja mostra "Alcoólico" à esquerda, o selo à direita e o aviso legal;
   - os dois selos têm a mesma altura.
6. Troque a imagem do "mix24": os dois itens mudam juntos (SC-005).
7. Renomeie "mix24" para "Mix 24": os itens continuam com o selo (texto alternativo novo).
8. Remova o segundo selo: o item que o usava aparece sem selo e o campo dele mostra "Selo
   removido". `npm run validate` passa.
9. Aplique "Zero açúcar" e "Contém cafeína" a um item e confira rótulo e ícone no card e no
   detalhe.
10. Cronometre de 1 a 4 com 5 itens: deve levar até 5 minutos (SC-001).

## Validação na página publicada

- Lighthouse mobile ≥ 90 e LCP < 2,5 s com selo em todos os itens de uma categoria (SC-004).
- Leitor de tela (TalkBack ou VoiceOver): o card com selo anuncia o nome do selo; o detalhe
  anuncia o selo como imagem com o nome (FR-008).
- Registrar os resultados em `specs/002-selo-etiquetas-itens/validacao.md`.
