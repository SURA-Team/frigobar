# Contrato: arquivos de conteúdo

Interface entre o **CMS** (que escreve) e o **site** (que lê). Qualquer mudança neste contrato
exige atualizar juntos: `src/content/schema.ts`, `src/admin/config.ts` e este documento.
Regras de validação completas: [../data-model.md](../data-model.md).

Caminhos de mídia são **relativos** (sem `/` inicial), ex.: `uploads/coca-cola.jpg`, para
funcionar com qualquer base path.

## `content/site.json`

```json
{
  "nomeHotel": "Andrade Hotéis",
  "tituloPagina": "Menu · Andrade Hotéis",
  "boasVindas": "Seja bem-vindo! Confira os itens do seu frigobar.",
  "logo": "uploads/logo.svg",
  "iconePagina": "uploads/icone.png",
  "fotoCapa": "uploads/capa.jpg",
  "informacoesGerais": "Os itens consumidos são cobrados no check-out.\nEm caso de dúvidas, fale com a recepção.",
  "rodape": "Andrade Hotéis",
  "contatos": {
    "telefone": "(51) 3333-4444",
    "whatsapp": "(51) 99999-8888",
    "email": "recepcao@exemplo.com.br",
    "ramal": "9"
  },
  "urlPublica": "https://sura-team.github.io/frigobar/",
  "enderecoDefinitivo": false
}
```

Campos opcionais podem ser omitidos ou vazios (`""`); ambos significam "não preenchido".

### Ícone e título da página (feature 003)

Dois campos opcionais, editados em **Textos e contatos**:

```json
{
  "nomeHotel": "Andrade Hotéis",
  "tituloPagina": "Menu · Andrade Hotéis",
  "logo": "uploads/logo.svg",
  "iconePagina": "uploads/icone.png"
}
```

| Campo | Significado | Ausente ou `""` |
|---|---|---|
| `tituloPagina` | Texto da aba do navegador, do histórico, dos favoritos e nome sugerido do atalho na tela inicial. Uma linha, até 60 caracteres; espaços nas pontas são removidos. | Título "Frigobar · {nomeHotel}" |
| `iconePagina` | Imagem do ícone da página. PNG, JPEG, WebP ou SVG (`PADROES.logo`), até 10 MB, de preferência quadrada e com 512×512 px ou mais. | Nenhuma tag de ícone no HTML |

- O build gera três PNG quadrados (`fit: contain`): 32 e 192 px com fundo transparente, e 180 px
  com `cores.fundo` do tema para o `apple-touch-icon`. O arquivo original, inclusive SVG, não é
  publicado.
- Só o `index.html` da página pública recebe o título e os ícones; o painel (`admin/`) não muda.
- Detalhes: [specs/003-favicon-titulo-pagina/](../../003-favicon-titulo-pagina/).

## `content/theme.json`

```json
{
  "cores": {
    "principal": "#1F3A5F",
    "secundaria": "#C8A96A",
    "fundo": "#FFFFFF",
    "texto": "#1A1A1A",
    "destaque": "#C8A96A",
    "botao": "",
    "textoBotao": "",
    "intensidadeVeu": 88
  },
  "fontes": {
    "titulos": { "origem": "padrao", "padrao": "playfair-display" },
    "textos": { "origem": "propria", "nome": "Marca Sans", "arquivo": "uploads/fonts/marca-sans.woff2" }
  }
}
```

Desde a feature 006, `cores` aceita também `botao`, `textoBotao`, `etiqueta`, `textoEtiqueta`,
`etiquetaEspecial`, `textoEtiquetaEspecial`, `veu`, `textoCabecalho` (`#RRGGBB` ou vazio = padrão
ou automático) e `intensidadeVeu` (0–100, padrão 88). Contraste abaixo do mínimo só gera aviso; ver
[../../006-cores-personalizaveis/contracts/content-files.md](../../006-cores-personalizaveis/contracts/content-files.md).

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
          "descricao": "",
          "preco": 6,
          "foto": "uploads/agua.jpg",
          "etiquetas": [],
          "selo": "k3f9a2qp",
          "visivel": true
        },
        {
          "nome": "Cerveja long neck",
          "descricao": "Cerveja pilsen 355 ml.",
          "preco": 14.5,
          "etiquetas": ["alcoolico"],
          "selo": "",
          "visivel": true
        },
        {
          "nome": "Gelo em cubos",
          "etiquetas": [],
          "visivel": true
        }
      ]
    }
  ]
}
```

`preco` é opcional: ausente ou `""` (como o painel grava um número apagado) oculta o valor;
`0` aparece como "Cortesia".

### Selos e etiquetas (feature 002)

- `selos` é opcional (padrão `[]`), com até 10 selos. Cada selo tem:
  - `id`: gerado pelo painel, `^[a-z0-9]{1,40}$`, único;
  - `nome`: 1–40 caracteres, único sem diferenciar maiúsculas nem acentos; é o texto alternativo
    da imagem;
  - `imagem`: `uploads/...` em JPEG, PNG, WebP ou SVG, até 10 MB.
- `selo` no item é opcional e guarda o `id` de um selo. Como `preco`, ausente ou `""` significa
  "não preenchido" (sem selo). Um item tem no máximo um selo.
- Etiquetas aceitas: `alcoolico`, `sem-gluten`, `sem-lactose`, `vegano`, `novo`, `zero-acucar`,
  `com-gas`, `cafeina`, `proteico`, `algumas-unidades`, `festivo`. Só `alcoolico` gera aviso
  legal.

Detalhes e decisões: [../../002-selo-etiquetas-itens/contracts/content-files.md](../../002-selo-etiquetas-itens/contracts/content-files.md).

### Seções, nome curto e disponibilidade (feature 005)

- `secoes` é opcional (padrão `[]`), com até 10 seções, na ordem de exibição. Cada seção tem
  `id` (gerado pelo painel, único), `nome` (1–30, único), `apresentacao` (`lista` ou `grade`,
  padrão `grade`) e, opcionais, `logo` (`uploads/...`, JPEG/PNG/WebP/SVG), `cor` e `corApoio`
  (`#RRGGBB`), `textoSobreCor` (`auto`, `branco` ou `preto`), `aviso` e `selo` (id do selo da
  marca). Desde a feature 007, `titulo`, `descricao` e `destaque` saem da seção e vão para
  `site.textosSecoes`, e o `aviso` muda de formato (ver abaixo).
- Na categoria: `nomeCurto` (≤ 20), `secao` (id; órfão é aceito e vai para o grupo final) e
  `descricao` (≤ 200). No item: `disponibilidade` (≤ 200).
- `informacoesGerais` (site) aceita `**negrito**`.

Detalhes e decisões: [../../005-novo-visual-secoes/contracts/content-files.md](../../005-novo-visual-secoes/contracts/content-files.md).

### Textos, avisos de pagamento e ícone próprio (feature 007)

**`site.json`**:

- `textos` (opcional): os textos de interface que o hóspede lê (busca, barra de categorias,
  catálogo, detalhe do item, informações, contatos) e `etiquetas` (nome de cada etiqueta, ≤ 24).
  Todo campo é opcional; ausente ou `""` = texto padrão (`src/content/textosPadrao.ts`). Os
  textos com marcador obrigatório (`{n}`, `{termo}`, `{categoria}`, `{ramal}`) sem o marcador são recusados.
- `textosSecoes` (opcional, até 10): `{ secao, titulo?, descricao?, destaque? }` — `secao` é o
  `id` de uma seção do catálogo (único na lista), `titulo` ≤ 60, `descricao` ≤ 200, `destaque`
  ≤ 24. Seção inexistente é ignorada.

**`catalog.json`**:

- `avisos` (opcional, até 20): `{ id, nome, titulo?, texto }` — `id` gerado pelo painel e único,
  `nome` 1–40 e único (só no painel), `titulo` ≤ 40, `texto` 1–300.
- `aviso` na seção e no item (opcional): `{ "padrao": "<id>" }` (aviso-padrão) ou
  `{ "titulo"?: "...", "texto": "..." }` (texto próprio, título ≤ 40, texto ≤ 300); não aceita
  `padrao` junto com texto. Na seção, o texto puro de antes (`"aviso": "..."`) continua aceito e é
  lido como `{ texto }`. Exibição: o do item, senão o da seção, senão nenhum; aviso-padrão
  removido cai no nível seguinte, sem erro.
- `iconeArquivo` na categoria (opcional): `uploads/*.svg` ou `*.png`. Substitui `icone`, que
  continua obrigatório e serve de reserva quando o arquivo falta ou passa de 200 KB (o build só
  avisa).
- Caminhos de mídia gravados como `/uploads/...` são normalizados para `uploads/...`.

```json
{
  "avisos": [
    { "id": "recepcao", "nome": "Pago na recepção", "texto": "Valores e disponibilidade: consulte a recepção." }
  ],
  "secoes": [{ "id": "frigobar", "nome": "Frigobar", "aviso": { "padrao": "recepcao" } }],
  "categorias": [
    {
      "nome": "Snacks",
      "icone": "popcorn",
      "iconeArquivo": "uploads/icone-snacks.svg",
      "itens": [{ "nome": "Mix de castanhas", "aviso": { "titulo": "Pagamento", "texto": "Pago no balcão." } }]
    }
  ]
}
```

Detalhes e decisões: [../../007-sveltia-cms-textos/contracts/content-files.md](../../007-sveltia-cms-textos/contracts/content-files.md).

## Garantias do contrato

1. Conteúdo que não passa no schema **nunca** é publicado: o build falha e o GitHub Pages
   mantém a versão anterior.
2. A ordem das listas é a ordem de exibição.
3. Campos desconhecidos fazem a validação falhar (schema estrito), evitando erros de digitação
   silenciosos.
4. **Compatibilidade**: um `catalog.json` sem `selos` e sem `selo` nos itens continua válido.
5. **Referência estável**: renomear um selo ou trocar a imagem dele não muda o `id`; os itens
   continuam ligados ao selo.
6. **Remoção segura**: um `selo` que aponta para um selo removido é aceito e ignorado na exibição;
   o build não falha. O mesmo vale para seção, aviso-padrão e `textosSecoes` órfãos (feature 007).
