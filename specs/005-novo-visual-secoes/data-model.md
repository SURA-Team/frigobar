# Modelo de dados (Fase 1): Novo visual com seções

Delta sobre o modelo das features 001–004. Formato dos arquivos: [contracts/content-files.md](contracts/content-files.md).

## Seção (nova) — `catalog.json › secoes[]`

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `id` | texto | sim | gerado pelo painel; `^[a-z0-9]{1,40}$`; único |
| `nome` | texto | sim | 1–30 caracteres; único (sem diferenciar caixa/acentos) |
| `apresentacao` | `"lista"` \| `"grade"` | não | padrão `"grade"` |
| `destaque` | texto | não | até 24; pílula das categorias em lista |
| `titulo` | texto | não | até 60; título da faixa |
| `descricao` | texto | não | até 200; texto da faixa |
| `logo` | caminho `uploads/...` | não | JPEG, PNG, WebP ou SVG |
| `cor` | `#RRGGBB` | não | padrão: cor principal do tema |
| `corApoio` | `#RRGGBB` | não | padrão: `cor` |
| `textoSobreCor` | `auto` \| `branco` \| `preto` | não | padrão `auto`; forçado abaixo de 4,5:1 só gera aviso no painel |
| `aviso` | texto | não | até 300; caixa no fim do detalhe dos itens da seção |
| `selo` | id de selo | não | selo da marca; órfão = sem selo |

Limite: 10 seções. A ordem da lista é a ordem na página e na barra.

## Categoria (alterada)

| Campo novo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `secao` | id de seção | não | ausente/vazio/órfão = grupo final sem seção |
| `nomeCurto` | texto | não | até 20; texto do chip |
| `descricao` | texto | não | até 200; abaixo do título da categoria |

## Item (alterado)

| Campo novo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `disponibilidade` | texto | não | até 200; quebras de linha mantidas |

## Valores derivados (não armazenados, `src/content/derive.ts`)

- **GrupoExibido**: `{ secao?: SecaoExibida; categorias: CategoriaComSlug[] }`, na ordem de
  `secoes[]`, seguido do grupo sem seção (se houver categoria nele). Grupos sem categorias
  exibidas são descartados.
- **SecaoExibida**: `id`, `nome`, `apresentacao`, textos e logo da seção, mais as cores
  resolvidas `cor`, `corApoio`, `corSobre` (preto/branco por contraste) e `corRotulo` (cor da
  seção se contraste ≥ 4,5:1 com o fundo do tema; senão cor do texto). O grupo sem seção usa
  apresentação grade e cores do tema, sem nome.
- **rotuloNaBarra**: o grupo mostra rótulo na barra se tiver seção e não for "uma categoria só com
  o mesmo nome da seção".
- **seloExibido** do item: só quando o selo existe e é diferente do selo da seção da categoria.

## Regras de exibição ligadas ao estado

- Categoria em grade: `expandida` (local) começa falso; mostra 6 itens se não expandida, sem busca
  e sem item aberto além do 6º.
- Chip ativo: slug da categoria no topo da área de leitura; inicial = primeira categoria exibida.
