# CLAUDE.md

Página estática (React + TypeScript + Vite) acessada por QR code nos quartos da Andrade Hotéis,
apresentando o frigobar. Publicada gratuitamente no GitHub Pages. Conteúdo e visual (textos,
cores, ícones, fotos) são editáveis por administradores.

## Regras do projeto

- **Spec-Driven Development com Spec Kit.** Leia [.specify/memory/constitution.md](.specify/memory/constitution.md)
  antes de qualquer trabalho; ela prevalece sobre estas notas.
- Não escreva código de aplicação sem spec + plano + tarefas em `specs/NNN-slug/`. Se o pedido
  for uma feature nova, sugira `/speckit-specify` em vez de implementar direto.
- Specs, planos, tarefas, mensagens de commit e documentação em **português do Brasil**.
- Conteúdo exibido ao hóspede nunca fica fixado em componente — sempre vem dos arquivos de
  conteúdo/tema validados por schema.
- Custo zero: nada de serviço pago ou backend próprio.

## Fluxo

`/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze`
→ `/speckit-implement` → PR para `main`.

- Uma branch por feature (`NNN-slug`), criada automaticamente pelo `/speckit-specify` (extensão git).
- Scripts do Spec Kit são PowerShell (`.specify/scripts/powershell/`).

## Pendências conhecidas

- Subdomínio definido: `menu.andradehoteis.com.br` (DNS na KingHost). Ainda falta apontar o
  CNAME para `sura-team.github.io` (hoje aponta para a hospedagem da KingHost), configurar o
  domínio no GitHub Pages e só então mudar `PAGES_BASE_PATH` para `/`. Até lá, o build continua
  suportando `/frigobar/` (github.io) e a raiz por configuração. Passo a passo em
  `docs/configuracao-cms.md`.

## Decisões técnicas (feature 001 — ver `specs/001-pagina-publica-frigobar/plan.md`)

- React **19** (o Decap CMS exige React 19 desde a 3.7.0; mesmo React no site e no preview do
  CMS), TypeScript, Vite 7, Node 24 LTS.
- O Zod não vai para o navegador da página pública: o plugin `scripts/vite-plugin-conteudo.ts`
  valida e normaliza o conteúdo no build (módulo `virtual:conteudo`).
- Conteúdo em `content/*.json`, schema Zod em `src/content/schema.ts`. Mudou o formato?
  Atualize juntos schema, `src/admin/config.ts` e `contracts/content-files.md`.
- Edição: Decap CMS em `/admin/` com `editorial_workflow` (rascunho = PR); login GitHub via
  Cloudflare Worker OAuth. Preview do CMS usa os mesmos componentes da página pública.
- Mídia com caminhos relativos (`uploads/...`) por causa do base path configurável.
- Regras de formato (extensões, telefone, e-mail, ramal) ficam em `PADROES` no schema e são
  importadas pela config do CMS: não duplique regex.
- Testes nunca leem `content/` (editado pelo hotel): usam `tests/fixtures/` via
  `FRIGOBAR_CONTENT_DIR` / `FRIGOBAR_UPLOADS_DIR`. O CI tem caminho rápido para PRs só de conteúdo.
- CSP só na página pública e só no build (`scripts/vite-plugin-csp.ts`). JS da página pública
  ≤ 100 KB gzip (`npm run size`).
- Resultados de validação e pendências manuais: `specs/001-pagina-publica-frigobar/validacao.md`.
- Windows: rode o Vitest a partir de `C:\...` (drive em maiúscula). Com `c:\...` o Vitest carrega
  duas cópias de si mesmo e todo arquivo falha com "failed to find the current suite".

## Decisões técnicas (feature 002 — ver `specs/002-selo-etiquetas-itens/plan.md`)

- Selos ficam em `catalog.json` (`selos[]`, até 10) com `id` gerado pelo widget `identificador`.
  O item guarda só o `id`, escolhido pelo widget `selo`, que lê o rascunho via `getEntry()`.
- Um `selo` órfão (selo removido) é válido e ignorado na exibição; o build não falha.
- Imagem do selo: WebP 160/320 px no build, exibida com 24 px de altura (até 96 px de largura).
- Etiquetas continuam fixas em `src/icons/tags.ts` (11 desde a 002); só `alcoolico` gera aviso.
  A cor vem do registro (`cor: 'principal'` em `novo` e `festivo`; padrão `destaque`), com os
  tokens já validados por contraste: não crie cor nova para etiqueta.

## Decisões técnicas (feature 003 — ver `specs/003-favicon-titulo-pagina/plan.md`)

- `tituloPagina` e `iconePagina` são opcionais no `site.json`. Título vazio =
  "Frigobar · {nomeHotel}". Sem ícone, a página não declara nenhuma tag de ícone.
- O `<head>` (título, ícones, descrição, theme-color, preload) é montado no build pelo
  `scripts/vite-plugin-conteudo.ts`, numa passada só sobre os marcadores do `index.html`. HTML
  sem marcador (painel, QR code) volta intacto.
- `scripts/icones-pagina.ts` gera 3 PNG (32/192 transparentes, 180 com `cores.fundo` para o
  iPhone) e o `optimize-images.ts` grava `src/generated/icones-pagina.json`, que só o plugin lê
  (fora do bundle). O SVG enviado nunca é publicado.
