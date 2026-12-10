# Contrato: arquivos de conteúdo — delta da feature 005

Complementa [../../001-pagina-publica-frigobar/contracts/content-files.md](../../001-pagina-publica-frigobar/contracts/content-files.md),
que é atualizado junto com o schema.

## `content/catalog.json`

```json
{
  "secoes": [
    {
      "id": "frigobar",
      "nome": "Frigobar",
      "apresentacao": "lista",
      "destaque": "No seu quarto"
    },
    {
      "id": "mix24",
      "nome": "MIX 24",
      "apresentacao": "grade",
      "titulo": "Conveniência MIX 24",
      "descricao": "Bebidas, snacks, higiene e mais. Consulte disponibilidade e valores na recepção.",
      "logo": "uploads/mix24-logo-branco.svg",
      "cor": "#E82429",
      "corApoio": "#F37B20",
      "textoSobreCor": "branco",
      "aviso": "Valores e disponibilidade: consulte a recepção. Os itens consumidos são cobrados no check-out.",
      "selo": "wu7lucaf"
    }
  ],
  "selos": [{ "id": "wu7lucaf", "nome": "MIX24", "imagem": "uploads/mix24_logo-1.jpg" }],
  "categorias": [
    {
      "nome": "Frigobar",
      "icone": "glass-water",
      "secao": "frigobar",
      "descricao": "Itens que já estão no frigobar do seu quarto.",
      "visivel": true,
      "itens": [
        { "nome": "Água mineral sem gás 200ml", "descricao": "Copo", "preco": 3, "visivel": true }
      ]
    },
    {
      "nome": "Bebidas não alcoólicas",
      "nomeCurto": "Bebidas",
      "icone": "cup-soda",
      "secao": "mix24",
      "visivel": true,
      "itens": [
        {
          "nome": "Chá Matte Leão Natural 300ml",
          "disponibilidade": "Apenas nas unidades do Rio de Janeiro",
          "etiquetas": ["algumas-unidades"],
          "selo": "wu7lucaf",
          "visivel": true
        }
      ]
    }
  ]
}
```

## Regras

- `secoes` é opcional (padrão `[]`), até 10. Campos e limites: [../data-model.md](../data-model.md).
- Campos de texto opcionais vazios (`""`), só com espaços ou `null` = não preenchidos.
- `apresentacao` ausente = `"grade"`.
- `secao` (categoria) e `selo` (seção) guardam ids. Ids órfãos são aceitos e ignorados.
- Nome de seção repetido (sem diferenciar caixa e acentos) ou `id` repetido: erro de validação.

## Garantias

1. **Compatibilidade**: `catalog.json` sem `secoes`, sem `secao`, `nomeCurto`, `descricao` nas
   categorias e sem `disponibilidade` nos itens continua válido (tudo num grupo em grade).
2. **Referência estável**: renomear a seção não muda o `id`; as categorias continuam ligadas.
3. **Remoção segura**: remover uma seção move as categorias dela para o grupo final; o build não
   falha.
4. **Links**: `#cat/<slug>` e `#item/<slug>` não mudam (slugs continuam vindo dos nomes).
