# Modelo de dados (Phase 1): Ícone (favicon) e título da página

**Feature**: [spec.md](spec.md) | **Pesquisa**: [research.md](research.md)

O modelo completo da 001 continua em
[../001-pagina-publica-frigobar/data-model.md](../001-pagina-publica-frigobar/data-model.md).
Aqui ficam só as mudanças.

## Site (`content/site.json`): campos novos

| Campo | Tipo | Obrigatório | Regras | Mensagem de erro |
|---|---|---|---|---|
| `tituloPagina` | texto | não | Remove os espaços das pontas; vazio ou só espaços = não preenchido; até 60 caracteres; sem quebra de linha (`\n` ou `\r`) | "O título da página deve ter até 60 caracteres." / "O título da página deve ter uma linha só." |
| `iconePagina` | caminho de mídia | não | Mesmas regras do `logo`: começa com `uploads/`, sem `..` nem `\`, extensão `.png`, `.jpg`, `.jpeg`, `.webp` ou `.svg`; o arquivo existe; até 10 MB | "Use ícone JPEG, PNG, WebP ou SVG." (mais as mensagens de caminho, existência e tamanho que já existem) |

- Os dois campos podem ser omitidos ou vazios (`""`). Os dois significam "não preenchido", como
  nos demais campos opcionais.
- O conteúdo atual (sem os campos) continua válido sem edição.
- Ordem no painel: `nomeHotel`, **`tituloPagina`**, `boasVindas`, `logo`, **`iconePagina`**,
  `fotoCapa`, e o restante como hoje.

## Valores derivados (build)

### Título efetivo

```text
títuloEfetivo = tituloPagina (já sem espaços nas pontas), se preenchido
              = "Frigobar · " + nomeHotel, caso contrário
```

O resultado sempre passa por `escaparHtml()` antes de entrar no `<title>`.

### Ícones gerados (`src/generated/icones-pagina.json`, fora do Git)

```ts
interface IconesPagina {
  /** 32×32, fundo transparente. */
  pequeno: string; // ex.: "_img/ab12cd34ef56-icone-32.png"
  /** 192×192, fundo transparente. */
  grande: string; // ex.: "_img/ab12cd34ef56-icone-192.png"
  /** 180×180, fundo = tema.cores.fundo. */
  toque: string; // ex.: "_img/9f8e7d6c5b4a-toque-180.png"
}

type ArquivoIconesPagina = IconesPagina | null; // null = sem ícone cadastrado
```

- URLs relativas à raiz do site, sem base path, como no `image-manifest.json`. O plugin
  acrescenta o `base` do Vite.
- Hash do `pequeno` e do `grande`: os 12 primeiros caracteres do SHA-256 dos bytes da imagem.
- Hash do `toque`: os 12 primeiros caracteres do SHA-256 dos bytes da imagem mais a cor de
  fundo.
- Arquivo ausente (ex.: `npm run dev` antes de `npm run images`) é tratado como `null`: a página
  sai sem tags de ícone e não falha.

### Tags no `<head>` (com ícone)

```html
<link rel="icon" type="image/png" sizes="32x32" href="{base}{pequeno}" />
<link rel="icon" type="image/png" sizes="192x192" href="{base}{grande}" />
<link rel="apple-touch-icon" href="{base}{toque}" />
```

Sem ícone, nenhuma dessas tags é emitida (FR-006).

## Estados

Os campos não têm ciclo de vida próprio. Seguem o fluxo de rascunho e publicação do painel (rascunho =
PR), como todo o conteúdo de `site.json` (FR-013).
