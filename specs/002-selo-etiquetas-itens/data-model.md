# Modelo de dados (Phase 1): selos personalizados e novas etiquetas

Alterações sobre o modelo da feature 001
([../001-pagina-publica-frigobar/data-model.md](../001-pagina-publica-frigobar/data-model.md)).
Tudo vive em `content/catalog.json`; `site.json` e `theme.json` não mudam.

## Selo (novo)

Marca visual de um parceiro ou fornecedor, cadastrada pelo administrador.

| Campo | Tipo | Obrigatório | Regras |
|-------|------|-------------|--------|
| `id` | texto | sim | Gerado pelo painel; `^[a-z0-9]{1,40}$`; único entre os selos. Não aparece ao administrador nem ao hóspede. |
| `nome` | texto | sim | 1–40 caracteres após `trim`; único entre os selos, sem diferenciar maiúsculas nem acentos (`normalizarNome`). É o texto alternativo da imagem. |
| `imagem` | caminho de mídia | sim | `uploads/...`; JPEG, PNG, WebP ou SVG (`PADROES.logo`); até 10 MB (`LIMITES.imagemBytes`); o arquivo precisa existir. |

**Regras da lista** (`catalogo.selos`):
- 0 a 10 selos; padrão `[]`.
- A ordem é a do painel e não afeta a página.

**Mensagens de erro** (português, exibidas no painel, na pré-visualização e no build):
- Nome vazio: "Informe o nome do selo."
- Nome longo: "O nome do selo deve ter até 40 caracteres."
- Nome repetido: `Já existe um selo chamado "<nome>". Use outro nome.`
- Mais de 10: "O catálogo pode ter até 10 selos."
- Id repetido: "Dois selos com o mesmo identificador; remova um deles e cadastre de novo."
- Imagem: as mesmas mensagens do logotipo (`MENSAGENS.logo`, arquivo ausente, tamanho).

## Item (alterado)

Campo novo:

| Campo | Tipo | Obrigatório | Regras |
|-------|------|-------------|--------|
| `selo` | texto | não | `id` de um selo de `catalogo.selos`. Ausente ou `""` = sem selo. Um item tem no máximo um selo (o campo é um valor único). |

- Um `selo` que não corresponde a nenhum selo cadastrado (selo removido) é **válido** e ignorado
  na exibição (research R4).
- Os demais campos (nome, descrição, preço, foto, etiquetas, visível) não mudam.

## Etiqueta (alterada)

A lista fixa passa de 5 para 11 ids. As novas estão em [research.md R7](research.md):
`zero-acucar`, `com-gas`, `cafeina`, `proteico`, `algumas-unidades` e `festivo`. As regras não
mudam: zero ou mais por item, sem repetição. Só `alcoolico` gera aviso legal.

A cor é propriedade fixa da etiqueta, definida pelo sistema e não armazenada no conteúdo:
`principal` para `novo` e `festivo`, `destaque` para as demais (FR-010a).

## Catálogo (alterado)

```text
Catalogo
├── selos: Selo[]          (novo; 0–10; padrão [])
└── categorias: Categoria[] (sem mudança)
     └── itens: Item[]
          ├── etiquetas: EtiquetaId[]  (lista ampliada)
          └── selo?: Selo.id           (novo)
```

## Valores derivados (não armazenados)

- **Selo exibido do item**: `selos.find(s => s.id === item.selo)`, resolvido em
  `src/content/derive.ts` junto com os slugs. Os componentes recebem o selo já resolvido
  (`{ nome, imagem }`) ou nada.
- **Mídias**: `listarMidias` inclui a imagem de **cada selo cadastrado**, do tipo `selo`, em
  `catalog.json`, campo `selos[i].imagem`. O selo é validado e otimizado mesmo que nenhum item o
  use, para o administrador ver o erro ao cadastrar e não só ao aplicar.

## Estados

O selo não tem ciclo de vida próprio: existe ou não na lista. Situações do item:

| Situação | `item.selo` | Exibição |
|----------|-------------|----------|
| Sem selo | ausente ou `""` | nada |
| Com selo | id existente | imagem do selo no card e no detalhe |
| Selo removido | id inexistente | nada (o painel avisa no campo do item) |
