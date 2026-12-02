# Contrato: alterações nos arquivos de conteúdo (feature 003)

O contrato vivo continua em
[../../001-pagina-publica-frigobar/contracts/content-files.md](../../001-pagina-publica-frigobar/contracts/content-files.md).
Na implementação, este trecho é incorporado lá, na seção de `content/site.json`.

## `content/site.json`: dois campos opcionais novos

```json
{
  "nomeHotel": "Andrade Hotéis",
  "tituloPagina": "Menu · Andrade Hotéis",
  "boasVindas": "Seja bem-vindo! Confira os itens do seu frigobar.",
  "logo": "uploads/logo.svg",
  "iconePagina": "uploads/icone.png",
  "fotoCapa": "uploads/capa.jpg",
  "...": "demais campos sem mudança"
}
```

| Campo | Significado | Ausente ou `""` |
|---|---|---|
| `tituloPagina` | Texto da aba do navegador, do histórico, dos favoritos e nome sugerido do atalho na tela inicial. Uma linha, até 60 caracteres. | Título "Frigobar · {nomeHotel}" (comportamento anterior) |
| `iconePagina` | Imagem do ícone da página (favicon e atalho na tela inicial). PNG, JPEG, WebP ou SVG, até 10 MB, de preferência quadrada e com 512×512 px ou mais. | Sem ícone próprio: nenhuma tag de ícone no HTML |

## Garantias

- **Compatível com o conteúdo existente**: um `site.json` sem os dois campos continua válido, e a
  página publicada fica igual à anterior (SC-004).
- **Mesmas regras em todo lugar**: os formatos aceitos de `iconePagina` vêm de `PADROES.logo` e
  as mensagens de `MENSAGENS`, compartilhados por schema e painel.
- **Saída no HTML** da página pública (só em `index.html`; `admin/` e `admin/qrcode.html` não
  mudam):
  - `<title>` = título efetivo, escapado;
  - com ícone: `<link rel="icon" sizes="32x32">`, `<link rel="icon" sizes="192x192">` (PNG
    transparente) e `<link rel="apple-touch-icon">` (PNG 180×180 com a cor de fundo do tema),
    todos com o base path configurado.
