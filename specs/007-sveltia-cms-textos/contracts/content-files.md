# Contrato: arquivos de conteúdo (delta da feature 007)

Este documento lista só o que muda. O contrato completo continua em
`specs/001-pagina-publica-frigobar/contracts/content-files.md` e é atualizado na implementação.
Os campos, os limites e as regras estão em [../data-model.md](../data-model.md).

## site.json

```jsonc
{
  // ...campos de hoje, sem mudança...
  "textos": {
    "rotuloBusca": "O que você procura?",      // opcional; vazio = padrão
    "contagemVarios": "{n} itens encontrados", // {n} obrigatório
    "etiquetas": { "cafeina": "Com cafeína" }  // só as etiquetas alteradas
  },
  "textosSecoes": [
    { "secao": "mix24", "titulo": "Conveniência MIX 24", "descricao": "Bebidas, snacks..." },
    { "secao": "frigobar", "destaque": "No seu quarto" }
  ]
}
```

## catalog.json

```jsonc
{
  "avisos": [
    { "id": "k3m9x2", "nome": "Pago na recepção",
      "texto": "Valores e disponibilidade: consulte a recepção. Os itens consumidos são cobrados no check-out." },
    { "id": "p7q1z8", "nome": "Autoatendimento",
      "texto": "Os produtos MIX 24 são comercializados no formato de autoatendimento, com pagamento antecipado, realizado antes da retirada dos produtos." }
  ],
  "secoes": [
    { "id": "frigobar", "nome": "Frigobar", "apresentacao": "lista", "aviso": { "padrao": "k3m9x2" } }
    // sem titulo/descricao/destaque (vão para site.textosSecoes)
  ],
  "categorias": [
    {
      "nome": "Bebidas", "icone": "glass-water", "iconeArquivo": "uploads/icone-bebidas.svg",
      "itens": [
        { "nome": "Água", "aviso": { "padrao": "p7q1z8" } },
        { "nome": "Vinho", "aviso": { "titulo": "Sob encomenda", "texto": "Peça na recepção." } }
      ]
    }
  ]
}
```

## Compatibilidade

- **Sem campos novos**: um `site.json` sem `textos` e sem `textosSecoes` e um `catalog.json` sem
  `avisos` são válidos. A página fica igual à de hoje, menos as faixas, que precisam de
  `textosSecoes`. Por isso a migração é feita no PR (data-model, "Migração").
- **Aviso antigo**: `secoes[].aviso` em texto puro continua válido.
- **Campos que saíram**: `secoes[].titulo`, `descricao` e `destaque` são **erro**, com uma mensagem
  apontando para Textos → Seções.
- **Caminhos de mídia**: `"/uploads/x.png"` é aceito e normalizado para `"uploads/x.png"`.

## Página pública (`virtual:conteudo`)

O módulo entrega o conteúdo já resolvido:

- `site.textos` completo;
- as seções com `titulo`, `descricao` e `destaque` vindos de `textosSecoes`;
- `aviso` normalizado para o formato de objeto.

A página nunca resolve padrões nem migra formato no navegador. O Zod continua fora do bundle
público.
