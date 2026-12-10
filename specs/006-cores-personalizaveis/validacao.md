# Validação — Feature 006: cores personalizáveis com aviso de contraste

**Data**: 2026-12-10 · **Branch**: `006-cores-personalizaveis` (a partir da 005)

## Verificações automáticas

| Verificação | Resultado |
| --- | --- |
| `npm run lint` (ESLint + Prettier) | ✅ |
| `npm run typecheck` | ✅ |
| `npm test` (Vitest, a partir de `C:\`) | ✅ 21 arquivos, 304 testes |
| `npm run build` (conteúdo real) | ✅ conclui; log mostra o aviso da seção MIX 24 (4,45:1) |
| `npm run size` | ✅ 90,4 KB gzip (limite 100 KB) |
| `npm run test:e2e` (360 px e 1280 px, com axe) | ✅ 53 testes |

Testes novos ou alterados: `tests/unit/tema-personalizado.test.ts` (variáveis iguais às de antes
com os campos vazios, cada campo na sua variável, automático, seção sem cor usa a cor de botão,
schema), `contrast.test.ts` (7 regras), `validate-content.test.ts` (contraste só avisa; formato
continua erro), `PaletteWidget.test.tsx` (não bloqueia, campos novos, intensidade),
`mesclarConteudo.test.ts` (avisos por arquivo, normalização dos campos novos).

## Conferência manual (painel local)

- Identidade visual: "Texto dos botões" = `#D5BDA1` → ⚠ na lista (2,82:1), aviso amarelo "pode
  publicar assim" na pré-visualização e chip do Frigobar com o texto novo. Sem erros no console.
- Com os campos novos vazios, as variáveis CSS são as mesmas de antes (teste automático) e os e2e de
  cor das etiquetas continuam passando sem mudança.

## Pendências manuais

- Conferir no painel publicado (com login) depois do merge, salvando um tema com aviso.
