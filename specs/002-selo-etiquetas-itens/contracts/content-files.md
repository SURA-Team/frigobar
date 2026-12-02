# Contrato: arquivos de conteúdo — alterações da feature 002

Este documento registra só o que muda no `content/catalog.json`. O contrato completo, que
continua sendo a referência viva, está em
[../../001-pagina-publica-frigobar/contracts/content-files.md](../../001-pagina-publica-frigobar/contracts/content-files.md).
A implementação desta feature **MUST** atualizar aquele arquivo junto com `src/content/schema.ts` e
`src/admin/config.ts`, como manda o `CLAUDE.md`.

`site.json` e `theme.json` não mudam.

## `content/catalog.json`

```json
{
  "selos": [
    { "id": "k3f9a2qp", "nome": "mix24", "imagem": "uploads/selo-mix24.png" }
  ],
  "categorias": [
    {
      "nome": "Bebidas",
      "icone": "cup-soda",
      "visivel": true,
      "itens": [
        {
          "nome": "Água mineral sem gás 500 ml",
          "preco": 6,
          "foto": "uploads/agua.jpg",
          "etiquetas": [],
          "selo": "k3f9a2qp",
          "visivel": true
        },
        {
          "nome": "Coca-Cola zero 350 ml",
          "preco": 8,
          "etiquetas": ["zero-acucar", "cafeina"],
          "selo": "",
          "visivel": true
        }
      ]
    }
  ]
}
```

### Campos novos

| Caminho | Tipo | Obrigatório | Observação |
|---------|------|-------------|------------|
| `selos` | lista | não (padrão `[]`) | 0–10 selos |
| `selos[].id` | texto | sim | Gerado pelo painel; único; `^[a-z0-9]{1,40}$` |
| `selos[].nome` | texto | sim | 1–40 caracteres; único (sem diferenciar maiúsculas/acentos); texto alternativo |
| `selos[].imagem` | caminho de mídia | sim | `uploads/...` em JPEG, PNG, WebP ou SVG; até 10 MB |
| `categorias[].itens[].selo` | texto | não | `id` de um selo. Ausente ou `""` = sem selo. Um id que não existe em `selos` é aceito e ignorado na exibição |

### Valores novos em `etiquetas`

`zero-acucar`, `com-gas`, `cafeina`, `proteico`, `algumas-unidades`, `festivo`, além dos
existentes (`alcoolico`, `sem-gluten`, `sem-lactose`, `vegano`, `novo`). A cor de cada etiqueta
é definida pelo sistema e não aparece no JSON.

## Garantias adicionais

1. **Compatibilidade**: um `catalog.json` sem `selos` e sem `selo` nos itens continua válido e é
   exibido como antes.
2. **Referência estável**: renomear um selo ou trocar a imagem dele não altera o `id`; os itens
   continuam ligados ao selo.
3. **Remoção segura**: remover um selo da lista não faz o build falhar. Os itens que o usavam
   aparecem sem selo.
4. Continua valendo: schema estrito (campo desconhecido falha), a ordem das listas é a ordem de
   exibição e mídia usa caminho relativo.
