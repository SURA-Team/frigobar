# Validação — Feature 005: novo visual com seções

**Data**: 2026-12-10 · **Branch**: `005-novo-visual-secoes`

## Verificações automáticas

| Verificação | Resultado |
| --- | --- |
| `npm run lint` (ESLint + Prettier) | ✅ sem erros |
| `npm run typecheck` | ✅ sem erros |
| `npm test` (Vitest, a partir de `C:\`) | ✅ 20 arquivos, todos passando |
| `npm run build` (conteúdo real e de teste) | ✅ conteúdo válido, 41 imagens |
| `npm run size` | ✅ JS da página pública: 89,8 KB gzip (limite 100 KB) |
| `npm run test:e2e` (celular 360 px e computador 1280 px, com axe) | ✅ 51 testes passando |

Testes novos da 005:

- `tests/unit/secoes.test.ts`: schema das seções e dos campos novos, `agruparPorSecao`, regra do
  selo da marca, cores com contraste, `**negrito**` e busca por disponibilidade, nome curto e
  nome da seção. A tarefa T009 previa vários arquivos; os casos ficaram num só.
- `tests/unit/components/secoes.test.tsx`: ordem e apresentação dos grupos, faixa, pílula, "Ver
  os N itens" com foco no 7º card, sem limite na busca e na lista, chips agrupados com
  `aria-current`, detalhe com disponibilidade, aviso da seção e fechamento pelo fundo, negrito
  no rodapé. A categoria de grade com mais de 6 itens é montada no próprio teste, sem mudar as
  fixtures (a T008 previa isso nas fixtures; os e2e da 004 contam os 5 itens de Bebidas).
- Painel: campos de seção em `config.test.ts`, seções em `mesclarConteudo.test.ts`, widget
  `secao` em `SeloWidget.test.tsx`, logotipo de seção via blob em `PagePreview.test.tsx`.
- e2e: faixa e grade de 2 colunas no celular, chip ativo acompanhando a rolagem na cor da seção,
  detalhe em painel na base com fechamento pelo fundo, janela centralizada de até 560 px no
  computador, selo só no detalhe e só se diferente do da marca, axe no detalhe com selo.

## Comparação com o Figma

- **390 px** (frames 83:11 e 83:472): cabeçalho à esquerda com véu verde, busca sempre visível,
  chips agrupados (Frigobar · divisor · MIX 24), bloco Frigobar areia com pílula "No seu
  quarto", faixa vermelha com logotipo branco e grafismo laranja, grade de 2 colunas, "Ver os
  12 itens", detalhe em painel com pílula MIX 24, caixa de disponibilidade e aviso da seção.
  Sem rolagem horizontal e sem erros no console.
- **1280 px**: mesma estrutura, grade com 5 colunas, bloco de lista com cards lado a lado e
  detalhe em janela centralizada. Sem rolagem horizontal e sem erros no console.

## Desvios registrados

- **Vermelho da MIX 24**: `#E82429` do Figma com texto branco forçado (`textoSobreCor:
  "branco"`), por decisão do hotel. O contraste é 4,45:1, logo abaixo do AA (4,5:1) para o texto
  pequeno da faixa, do chip ativo e da pílula; a pré-visualização do painel mostra o aviso. Os
  testes de acessibilidade (axe) rodam sobre o conteúdo de teste, que segue o AA.
- **Grade no computador**: colunas fixas (3 a partir de 720 px, 6 a partir de 1120 px) em vez do
  `auto-fill` da T016, que deixava o 6º item sozinho na segunda linha. A lista usa 2 colunas.

## Pendências manuais

- Conferir no celular de verdade (iPhone e Android), pelo QR code, depois do deploy.
- Conferir no painel (`/admin/`) que um administrador consegue criar uma seção, escolher a seção
  na categoria e ver a pré-visualização sem publicar.
