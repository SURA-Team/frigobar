# Quickstart: validar a feature 005

## Pré-requisitos

- Node 24, `npm ci` feito.
- Windows: rodar o Vitest a partir de `C:\...` (drive em maiúscula).

## Automático

```bash
npm run lint
npm run typecheck
npm test                 # unidade e componentes (fixtures em tests/fixtures)
npm run build            # valida content/, otimiza imagens, gera dist/
npm run size             # JS da página pública ≤ 100 KB gzip
npm run test:e2e         # hóspede, computador, acessibilidade (axe), QR code, segurança
```

Esperado: tudo verde; o build aceita o `content/` migrado.

## Manual (celular, 390 px)

1. `npm run build && npm run preview`; abrir no DevTools em 390 × 844.
2. Comparar com as telas do Figma "A · Menu — rolagem completa" e "A · Detalhe do item": ordem das
   zonas, textos, cores (verde #007C70, areia #D5BDA1, vermelho #E82429 com texto branco, laranja #F37B20).
3. Rolar até o fim: o chip ativo muda de "Frigobar" (verde) para as categorias da MIX 24
   (vermelho) e a barra acompanha.
4. Em "Bebidas não alcoólicas": 6 cards e "Ver os 12 itens"; tocar mostra os 12.
5. Tocar em "Chá Matte Leão": painel sobe com "MIX 24", categoria, caixa "Disponibilidade" e
   aviso da seção; sem selo MIX24. Fechar tocando no fundo.
6. Buscar "rio": aparecem os itens com disponibilidade no Rio de Janeiro, sem a faixa.

## Manual (painel)

1. `npm run cms:local`; abrir `/admin/`, "Catálogo".
2. Em "Seções", criar uma seção "Teste" em grade com cor `#FFD400`; numa categoria, escolher
   "Teste" em "Seção". A pré-visualização mostra a categoria no grupo novo, chip ativo amarelo
   com texto preto e rótulo da barra na cor do texto (contraste insuficiente).
3. Apagar o nome da seção: aviso "Este rascunho não pode ser publicado".
