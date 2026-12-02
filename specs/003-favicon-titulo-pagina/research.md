# Pesquisa (Phase 0): Ícone (favicon) e título da página configuráveis pelo painel

**Feature**: [spec.md](spec.md) | **Plano**: [plan.md](plan.md)

O contexto técnico não tinha pontos em aberto. As decisões abaixo registram as escolhas de
desenho e as alternativas descartadas.

## R1. Onde o título e o ícone entram na página

**Decisão**: no HTML gerado no build, pelo `transformIndexHtml` do plugin
`scripts/vite-plugin-conteudo.ts`, que já preenche o título, a descrição, o `theme-color` e o
preload da imagem do topo. O `index.html` troca `<title>Frigobar · %NOME_HOTEL%</title>` por
`<title>%TITULO_PAGINA%</title>` e ganha o marcador `<!-- %ICONES_PAGINA% -->` no `<head>`.

**Racional**: atende FR-012 (título e ícone já no primeiro carregamento, sem JavaScript), não
acrescenta nada ao JS da página pública e segue o mesmo caminho dos outros dados do `<head>`.

**Alternativas descartadas**:
- Definir `document.title` e inserir `<link rel="icon">` pelo React: só funciona depois do JS e
  não atende FR-012.
- Copiar o ícone para `favicon.ico` na raiz do site: não funciona no endereço provisório
  (`/frigobar/`), já que o navegador procura `/favicon.ico` na raiz do domínio
  `sura-team.github.io`.

## R2. Formato e tamanhos do ícone gerado

**Decisão**: o administrador envia um arquivo só (PNG, JPEG, WebP ou SVG, os mesmos formatos do
logotipo). O build sempre gera **três PNG**:

| Arquivo | Tamanho | Fundo | Uso | Tag |
|---|---|---|---|---|
| ícone pequeno | 32×32 | transparente | aba, histórico, favoritos | `<link rel="icon" type="image/png" sizes="32x32">` |
| ícone grande | 192×192 | transparente | atalho na tela inicial do Android, abas de alta densidade | `<link rel="icon" type="image/png" sizes="192x192">` |
| ícone de toque | 180×180 | cor de fundo do tema (`cores.fundo`) | atalho na tela inicial do iPhone | `<link rel="apple-touch-icon" href="…">` (180×180 é o tamanho padrão do iOS, sem atributo `sizes`) |

**Racional**:
- PNG é o único formato aceito pelos três usos: o Safari do iOS não aceita WebP nem SVG no
  `apple-touch-icon`, e o suporte a favicon WebP ainda varia entre navegadores.
- Gerar sempre PNG, inclusive a partir de SVG, evita publicar um SVG enviado pelo painel como
  ícone e simplifica as tags.
- O iOS pinta de preto as áreas transparentes do `apple-touch-icon`, por isso o 180×180 é
  "achatado" sobre a cor de fundo do tema (FR-005, ajustado na spec).
- Sem o `favicon.ico` (formato antigo): os navegadores-alvo (Safari iOS 16+, Chrome Android e
  navegadores atuais de computador) usam o `<link rel="icon">` em PNG.

**Alternativas descartadas**:
- Publicar o arquivo original (SVG ou PNG) como ícone: tamanho imprevisível, sem garantia de
  quadrado e com transparência preta no iPhone.
- Web App Manifest (`manifest.webmanifest`) com ícones 192/512: o Chrome Android já usa o
  `<link rel="icon" sizes="192x192">` no atalho. O manifesto só faria diferença para instalar a
  página como app, o que não está no escopo, e seria mais um arquivo para a CSP e o base path.
- Fundo branco fixo no ícone de toque: seria uma cor fixa no código (Princípio III). A cor de
  fundo do tema já é do hotel.

## R3. Imagem não quadrada

**Decisão**: `sharp().resize({ width: N, height: N, fit: 'contain', background })`, com fundo
transparente nos ícones pequeno e grande e a cor de fundo do tema no ícone de toque. O desenho
fica centralizado e inteiro.

**Racional**: atende FR-005 sem pedir ao administrador que recorte a imagem. O `sharp` já é
dependência do build (`scripts/optimize-images.ts`).

**Alternativa descartada**: `fit: 'cover'` (recortar o centro), que cortaria parte de logotipos
horizontais.

## R4. Onde gerar os PNG e como o plugin os encontra

**Decisão**: a função `gerarIconesPagina()` fica num módulo novo, `scripts/icones-pagina.ts`,
porque o `optimize-images.ts` executa `main()` ao ser importado e não pode ser testado
diretamente. O `optimize-images.ts` a chama. Ela grava os três PNG em `public/_img/` com nomes por hash e escreve `src/generated/icones-pagina.json`
(fora do Git, como o manifesto de imagens), com as URLs relativas (`_img/…png`) ou `null` quando
não há ícone. O plugin lê esse arquivo em Node no `transformIndexHtml` e monta as tags com o
`base` do Vite.

- O hash do ícone pequeno e do grande vem do conteúdo da imagem.
- O hash do ícone de toque vem da imagem **mais** a cor de fundo, para que trocar a cor do tema
  gere um arquivo novo e não fique um ícone antigo em cache.
- A limpeza de sobras do `public/_img/` passa a considerar os PNG de ícone como usados.

**Racional**:
- Reaproveita o passo `npm run images`, que já roda antes do `vite build` e já resolve os
  uploads de `FRIGOBAR_UPLOADS_DIR`.
- Um arquivo gerado separado mantém o `image-manifest.json` com a semântica atual (variantes
  WebP por largura, lidas pelo `<Picture>`).
- O JSON novo não entra no bundle: só o plugin, em Node, lê o arquivo.

**Alternativas descartadas**:
- Colocar os ícones no `image-manifest.json`: o manifesto é importado inteiro no bundle da
  página e o ícone de toque (com fundo) não cabe na ideia de "variantes da mesma imagem".
- Gerar os PNG dentro do plugin do Vite: duplicaria a resolução de uploads e o cache por hash
  que já estão no `optimize-images.ts`.

## R5. Validação dos novos campos

**Decisão**: em `siteSchema` (`src/content/schema.ts`):
- `tituloPagina`: opcional. Remove os espaços das pontas, e o resultado vazio vira "não
  preenchido". Até 60 caracteres, sem quebra de linha, com mensagens em português. A regra de
  "não preenchido" fica num helper novo (`textoOpcional`) para não depender de `opcional()`, que
  só trata `""` e `null`.
- `iconePagina`: `opcional(caminhoMidia(PADROES.logo, MENSAGENS.icone))`. Reaproveita o padrão
  de formatos do logotipo e ganha uma mensagem própria ("Use ícone JPEG, PNG, WebP ou SVG.").

Em `src/content/media.ts`, `TipoMidia` ganha `'icone'`. A validação de existência e tamanho do
arquivo (`scripts/validate-content.ts`) passa a cobrir o ícone sem mudança de código, com o
limite de 10 MB das imagens.

**Racional**: mesmas regras no painel, na pré-visualização e no build (`PADROES`/`MENSAGENS`,
sem duplicar regex). Não validar dimensões mínimas segue a spec (imagem pequena é aceita só com
orientação).

## R6. Painel (Decap CMS)

**Decisão**: em `camposTextosContatos()` (`src/admin/config.ts`):
- `campoTexto('tituloPagina', 'Título da página', 60, { hint })` logo depois de "Nome do hotel".
  O widget `string` já é de uma linha.
- `campoImagem('iconePagina', 'Ícone da página (favicon)', { logo: true, required: false, hint })`
  logo depois de "Logotipo".

Dicas (FR-002):
- Título: "Opcional. Aparece na aba do navegador e nos favoritos. Em branco: Frigobar · {nome do
  hotel}."
- Ícone: "Opcional. Imagem quadrada, de preferência 512×512 px ou mais, com desenho simples e
  que apareça em fundo claro e escuro. Em branco, o navegador mostra o ícone padrão."

`normalizarSite()` (`src/admin/preview/mesclarConteudo.ts`) passa os dois campos adiante. A
pré-visualização não exibe ícone nem título da aba (premissa da spec), mas o tipo `Site` precisa
continuar completo.

## R7. Segurança e CSP

**Decisão**: nenhuma mudança na CSP. Os PNG são servidos pelo próprio site (`img-src 'self'`).
O título passa por `escaparHtml()` antes de entrar no HTML (FR-011), como o nome do hotel hoje.
Um SVG enviado como ícone nunca é publicado: vira PNG no build (R2).

## R8. Desempenho

**Decisão**: nenhuma ação extra. O navegador busca o favicon com baixa prioridade e fora do
caminho do LCP; os três PNG somam poucos KB. O JS da página pública não muda (tudo acontece no
build), então o limite de 100 KB gzip não é afetado. O SC-005 é conferido com o Lighthouse do
quickstart.
