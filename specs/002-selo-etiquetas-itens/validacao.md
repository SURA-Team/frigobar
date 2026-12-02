# Validação da feature 002

Registro das validações de [quickstart.md](quickstart.md) e dos critérios de sucesso da
[spec](spec.md). Atualize este arquivo a cada rodada de validação.

## Rodada 1 — 2026-12-02 (implementação, ambiente local)

### Gates automatizados (T038)

| Gate | Resultado |
|------|-----------|
| `npm run lint` | ✅ sem erros |
| `npm run typecheck` | ✅ sem erros |
| `npm run validate` (`content/` real, sem edição) | ✅ conteúdo válido (SC-006) |
| `npm test` | ✅ 145 testes em 14 arquivos (eram 88 na 001) |
| `npm run build` (`content/` real) | ✅ |
| `npm run size` | ✅ 83,4 KB gzip (era 82,6 KB; limite 100 KB) |
| `npm run test:e2e` (360×740 e 1280, axe) | ✅ 31 testes: selo no card e no detalhe, selo órfão, altura de 24 px, preço no lugar, sem rolagem em 360 px (SC-003), etiquetas novas sem aviso extra, acessibilidade sem violações com selos |

Observação de ambiente: no Windows, o Vitest só roda com o caminho em `C:\` maiúsculo; com
`c:\` todos os arquivos falham com "failed to find the current suite" (registrado no
`CLAUDE.md`).

Ajustes em testes existentes: `computador.spec.ts` passou a localizar a foto do detalhe por
`img.detalhe__foto`, porque agora há duas imagens no detalhe. Também passou a contar os 5 itens
de Bebidas do fixture e a conferir que o 4º card cai na segunda linha.

### Painel (T039) — teste de fumaça automatizado, sem salvar

Rodado contra o `cms:local` com Playwright, bloqueando qualquer escrita no `decap-server`.
`content/` e `public/uploads/` ficaram intactos.

| Verificação | Resultado |
|-------------|-----------|
| "Adicionar selo" gera o identificador sozinho | ✅ ex.: `85sdk0ej` |
| O campo "Selo" de um item recolhido lista o selo recém-adicionado no **mesmo rascunho** | ❌ na 1ª tentativa (só "Nenhum" até o campo receber foco) → corrigido com verificador compartilhado (research R3) → ✅ |
| Selo sem imagem aparece como erro na pré-visualização | ✅. A mensagem era "esperava um texto, recebeu undefined" e foi corrigida para "Envie um arquivo." (vale também para o logotipo) |
| "Selos" acima de "Categorias", com dica e limite | ✅ |

### Painel (T039) — validação manual, 2026-12-02

Feita por uma pessoa no `cms:local`, com upload real do logotipo da mix24 e publicação.

| Passo | Resultado |
|-------|-----------|
| 1. Cadastrar selo (identificador gerado sozinho, nome, imagem) | ✅ |
| 2. Nome repetido ("MIX24") acusado na pré-visualização | ✅ |
| 3. Aplicar o selo a 5 itens, cronometrado (SC-001: meta ≤ 5 min) | ✅ **menos de 1 minuto** |
| 4. Card com selo abaixo do nome e preço no lugar; detalhe da Cerveja com etiqueta à esquerda, selo à direita e aviso de álcool | ✅ |
| 5. Trocar a imagem (vale para todos os itens, SC-005) e renomear (itens continuam com o selo) | ✅ |
| 6. Remover o selo (itens sem selo; campo mostra "Selo removido") | ✅ |
| 7. Etiquetas "Zero açúcar" e "Contém cafeína" no card e no detalhe | ✅ |
| 8. Publicar e conferir a página do hóspede | ✅ |

O `content/catalog.json` gravado pelo painel passou em `npm run validate`. Isso confirma que o
formato escrito pelo Decap é aceito pelo schema do build.

### Página (T040) — Lighthouse local (celular 360 px, 4G simulado)

Build de uma cópia dos fixtures com o selo "mix24" em **todos** os itens de Bebidas,
comparada com a mesma página sem nenhum selo, na mesma máquina:

| Cenário | Desempenho | Acessibilidade | LCP | CLS |
|---------|------------|----------------|-----|-----|
| Com selo em toda a categoria | 92 / 79 / 97 | 100 | 2,54 / 2,54 / 2,51 s | 0,003 |
| Sem selos (referência) | 76 / 98 / 97 | 100 | 2,55 / 2,44 / 2,46 s | 0,003 |

- SC-004: **os selos não mudam o desempenho**. As duas séries ficam na mesma faixa (variação
  normal entre rodadas).
- O LCP oscila em torno de 2,5 s com e sem selos, como já acontecia na 001 (2,48–2,49 s). O
  elemento de LCP é a capa do topo, não o selo, que carrega com `lazy`. Isso é uma pendência da
  página como um todo, não desta feature.

## Rodada 2 — 2026-12-02 (ampliação: etiqueta "Festivo" e cor principal, T041–T045, PR #21)

| Gate | Resultado |
|------|-----------|
| lint, typecheck, validate (`content/` real) | ✅ |
| `npm test` | ✅ 146 testes. Em 1 de 4 rodadas da suíte completa, um teste do `SeloWidget` falhou e não se repetiu (passou sozinho e em 3 rodadas seguidas); provável tempo limite com a máquina carregada. A mensagem não foi capturada |
| `npm run test:e2e` | ✅ 32 testes. Inclui a cor calculada: "Festivo" e "Novo" com `rgb(31, 58, 95)` (principal), "Vegano" com `rgb(200, 169, 106)` (destaque). O axe passa sem violação de contraste |
| `npm run size` | ✅ 83,9 KB gzip (limite 100 KB) |

### Pendências

- [x] Validação manual completa no painel (quickstart, passos 1–10, com cronômetro do SC-001).
- [ ] Leitor de tela real (TalkBack/VoiceOver): o card com selo anuncia o nome do selo; o detalhe
  anuncia o selo como imagem (FR-008). O axe e os testes de nome acessível passam.
- [ ] Lighthouse na página publicada (GitHub Pages) depois do merge.
