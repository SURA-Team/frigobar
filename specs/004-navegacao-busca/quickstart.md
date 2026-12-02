# Quickstart (Phase 1): validar a barra de categorias e a busca

**Feature**: [spec.md](spec.md) | **Contrato**: [contracts/interface-publica.md](contracts/interface-publica.md)

Roteiro para provar que a feature funciona de ponta a ponta. As regras de correspondência e os
nomes acessíveis estão no contrato; aqui ficam só os passos e o que conferir.

## Pré-requisitos

- Node 24 LTS e `npm ci` feito.
- **Windows**: rode tudo a partir de `C:\...` (drive em maiúscula), por causa do Vitest.
- Testes usam `tests/fixtures/`, nunca `content/`.

## 1. Testes automáticos

```powershell
npm run lint; npm run typecheck; npm test
```

Devem passar, entre outros:

| Área | O que é verificado |
|---|---|
| Busca (funções puras) | Toda a tabela da seção 2 do contrato; `normalizarParaBusca` com acento, cedilha, hífen, vírgula e espaços; nenhum item oculto no índice; 200 itens sintéticos filtrados em menos de 20 ms por consulta (SC-005) |
| `Busca` | Esc com texto limpa e mantém o foco; Esc com o campo vazio fecha (tela estreita); ✕ limpa; voltar limpa e fecha; Enter não envia |
| `App` com busca | Contagem no singular e no plural; mensagem sem resultado com o termo; "Ver todas as categorias" restaura; barra de atalhos filtrada; termo fora da URL |
| `CategoryNav` | `data-antes`/`data-depois` conforme medidas simuladas; seta chama `scrollBy` com o sentido certo; clique depois de arrasto cancelado; clique simples navega; `pointerdown` seguinte zera o cancelamento |

## 2. E2E com as fixtures

```powershell
npm run test:e2e
```

- **celular-360** (`hospede.spec.ts`):
  - nenhuma seta visível, mesmo com a barra cortada;
  - a lupa abre o campo focado, e "agua" mostra só as duas águas;
  - abrir e fechar um item mantém o termo e os resultados;
  - voltar restaura a barra e o catálogo completo;
  - a URL nunca contém o termo.
- **computador-1280** (`computador.spec.ts`):
  - em 1280 px, as 3 categorias cabem: nenhuma seta e nenhum esmaecimento;
  - com `page.setViewportSize({ width: 420, height: 800 })`, sem toque:
    - a seta direita aparece e a esquerda não;
    - um clique na seta direita leva ao fim, e então só a esquerda aparece;
    - arrastar da direita para a esquerda rola a barra, e a URL não ganha `#cat/…`;
    - um clique simples num atalho leva à categoria;
  - digitar "castanha" mostra 2 itens em 2 categorias, e a barra mostra só essas 2.
- **acessibilidade** (`acessibilidade.spec.ts`): axe sem violações na página inicial, com a busca
  "agua" ativa e no estado sem resultado ("xyz").

## 3. Orçamento e desempenho

```powershell
npm run build; npm run size
```

- O JS da página pública continua ≤ 100 KB gzip. Antes da feature: 85,1 KB. Esperado: menos de
  3 KB a mais.
- `npm run lighthouse`: Performance ≥ 90 no celular, Acessibilidade sem regressão (SC-006).

## 4. Validação manual com o conteúdo real (8 categorias)

Com `npm run dev` ou o preview do build sobre `content/`:

1. **Computador, janela de 1280 px e de 1024 px** (SC-001):
   - a barra mostra a seta direita, e a categoria cortada na borda fica esmaecida;
   - chegar a "Diversos" e clicar nela usando só o mouse, com no máximo 3 cliques de seta;
   - repetir com um arrasto só.
2. **Arrasto x clique** (SC-002): 10 arrastos começando sobre um atalho, sem nenhuma categoria
   aberta por engano; 10 cliques simples, todos abrindo a categoria.
3. **Teclado**: Tab do campo até o último atalho. Cada atalho focado fica inteiro na barra, e as
   setas nunca recebem o foco.
4. **Movimento reduzido** (Windows: Configurações → Acessibilidade → Efeitos visuais → Efeitos
   de animação desligado): a seta move a barra sem animação.
5. **Celular real (iPhone e Android)** (SC-007):
   - a barra desliza com o dedo e não há setas;
   - a lupa abre o teclado na hora, inclusive no iPhone;
   - buscar no meio da página leva aos resultados, sem ficar olhando o rodapé;
   - Enter (Buscar) fecha o teclado;
   - voltar restaura a barra.
6. **Exemplos da spec com o conteúdo real**: "agua", "acucar", "higi" (todos os 8 itens de
   Higiene), "coca zero" e uma busca sem resultado.
7. **Preview do CMS** (`npm run cms:local`): na moldura de celular aparecem a lupa e a busca, que
   filtra o rascunho.
8. **Teste com pessoas** (SC-003): 5 pessoas, cada uma encontra pela busca um item pedido em
   menos de 10 s. Registrar os tempos em `validacao.md`.

Registre os resultados e as pendências manuais em `specs/004-navegacao-busca/validacao.md`, como
nas features anteriores.
