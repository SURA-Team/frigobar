# Contrato: arquivos de conteúdo (delta da feature 006)

Base: [../../001-pagina-publica-frigobar/contracts/content-files.md](../../001-pagina-publica-frigobar/contracts/content-files.md).

## `content/theme.json`

```json
{
  "cores": {
    "principal": "#007C70",
    "secundaria": "#D5BDA1",
    "fundo": "#FFFFFF",
    "texto": "#1A1A1A",
    "destaque": "#D5BDA1",
    "botao": "",
    "textoBotao": "#FFFFFF",
    "etiqueta": "",
    "textoEtiqueta": "",
    "etiquetaEspecial": "",
    "textoEtiquetaEspecial": "",
    "veu": "",
    "intensidadeVeu": 88,
    "textoCabecalho": ""
  },
  "fontes": { "...": "sem mudança" }
}
```

- Os campos novos são opcionais; ausentes ou `""` usam os padrões do
  [data-model](../data-model.md). Um `theme.json` antigo continua válido sem mudança.
- `intensidadeVeu`: inteiro de 0 a 100; ausente ou vazio = 88.

## Garantias

1. Cor em formato inválido impede publicar (o build falha), como hoje.
2. Contraste abaixo do mínimo **não** impede publicar: o build registra
   `Aviso de contraste (theme.json): <descrição>: contraste X:1, mínimo Y:1.` e conclui.
3. Com todos os campos novos vazios, as variáveis CSS e a página ficam iguais às de antes.
