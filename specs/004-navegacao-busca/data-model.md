# Modelo de dados (Phase 1): Navegação no computador e busca de itens

**Feature**: [spec.md](spec.md) | **Pesquisa**: [research.md](research.md)

**Nenhum arquivo de conteúdo muda.** `content/site.json`, `content/catalog.json`, o schema Zod,
a config do CMS e o contrato vivo `specs/001-pagina-publica-frigobar/contracts/content-files.md`
continuam iguais. Tudo abaixo é estado da página no navegador, derivado do conteúdo já publicado.

## Estado da busca (no `App`)

| Campo | Tipo | Valor inicial | Regras |
|---|---|---|---|
| `consulta` | texto | `''` | O que o hóspede digitou, sem alteração (o campo mostra isso). Não vai para URL, histórico nem armazenamento (FR-022). |
| `buscaAberta` | booleano | `false` | Só tem efeito em tela estreita. `true` troca a barra pelo campo. Em tela larga, o campo está sempre visível. |

**Derivados**:
- `termos = termosDaBusca(consulta)`: lista de palavras normalizadas.
- `buscaAtiva = termos.length > 0`. Consulta só com espaços = inativa.

**Transições**:

```text
                 lupa (estreita)
  [fechada] ───────────────────────▶ [aberta, vazia]
      ▲                                   │ digita
      │ voltar / Esc com campo vazio      ▼
      └────────────────────────────── [aberta, com termo]
                                          │ Esc / ✕ / apagar tudo
                                          ▼
                                     [aberta, vazia]  (foco continua no campo)
```

Em tela larga, só existem "vazia" e "com termo". "Voltar" não aparece.

## Índice de busca (derivado, em memória)

Montado uma vez por conteúdo (`useMemo` sobre as categorias exibidas), só com itens visíveis de
categorias exibidas (FR-016).

| Campo | Origem |
|---|---|
| `slug` do item | `atribuirSlugs` (001) |
| `texto` | `normalizarParaBusca(nome + ' ' + descricao + ' ' + rótulos das etiquetas + ' ' + nome da categoria)` |

**Normalização** (`normalizarParaBusca`):
1. Decompõe com NFD e remove as marcas de acento (`semAcentos`, compartilhada com `slugificar`).
2. Passa para minúsculas.
3. Troca tudo o que não é `a-z` ou `0-9` por espaço.
4. Junta espaços repetidos e tira os das pontas.

**Fora do texto**: preço, selo, `id` de etiqueta (usa-se o rótulo exibido) e itens ocultos.

## Resultado da busca

| Campo | Tipo | Regra |
|---|---|---|
| `categorias` | `CategoriaComSlug[]` | Com busca ativa: só as categorias com pelo menos um item correspondente, na ordem do catálogo, cada uma só com os itens correspondentes, na ordem do catálogo (FR-015). Sem busca: as categorias exibidas sem alteração. |
| `total` | número | Soma dos itens em `categorias`. |

**Correspondência**: um item entra quando `termos.every(t => texto.includes(t))` (FR-013,
FR-014). Como o nome da categoria faz parte do texto, uma busca pelo nome da categoria traz todos
os itens visíveis dela.

A seção de cada categoria mantém o id `cat/<slug>` e cada card mantém o slug: links diretos,
atalhos e devolução de foco funcionam igual (contrato `public-urls.md` da 001, sem mudança).

## Estado de rolagem da barra (no `CategoryNav`)

| Campo | Regra |
|---|---|
| `antes` | `scrollLeft > 1`: há categorias escondidas à esquerda. |
| `depois` | `scrollLeft + clientWidth < scrollWidth − 1`: há categorias escondidas à direita. |
| `arrastando` | `true` depois de 6 px de movimento com o botão do mouse pressionado; `false` ao soltar ou cancelar. |
| `cancelarProximoClique` | Fica `true` ao terminar um arrasto e é consumido pelo primeiro `click` seguinte. Volta a `false` no próximo `pointerdown`, porque soltar fora da barra não gera `click` e o clique seguinte, legítimo, não pode ser cancelado. |

`antes`/`depois` viram `data-antes`/`data-depois` e controlam setas e esmaecimento (R3).
