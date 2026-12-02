# Quickstart (Phase 1): validar ícone e título da página

**Feature**: [spec.md](spec.md) | **Contrato**: [contracts/content-files.md](contracts/content-files.md)

Roteiro para provar que a feature funciona de ponta a ponta. Os detalhes de campos e tags estão no
[data-model.md](data-model.md).

## Pré-requisitos

- Node 24 LTS e `npm ci` feito.
- **Windows**: rode tudo a partir de `C:\...` (drive em maiúscula), por causa do Vitest.
- Testes usam `tests/fixtures/`, nunca `content/`.

## 1. Testes automáticos

```powershell
npm run lint; npm run typecheck; npm test
```

Devem passar, entre outros:

| Área | O que é verificado |
|---|---|
| Schema | `tituloPagina`: espaços nas pontas removidos; só espaços = não preenchido; 61 caracteres e quebra de linha recusados. `iconePagina`: formatos aceitos e recusados (`.gif`, `.ico`, `.pdf`), caminho fora de `uploads/`. Conteúdo sem os campos continua válido. |
| Mídia | `listarMidias` inclui o ícone (tipo `icone`) só quando preenchido. |
| Geração dos ícones | Imagem quadrada, retrato e paisagem geram 32, 192 (transparentes) e 180 (fundo do tema) **quadrados**, sem distorção. SVG vira PNG. Trocar a cor de fundo muda só o nome do ícone de toque. |
| Plugin do HTML | Título padrão "Frigobar · {nome}" sem o campo; título próprio quando preenchido; `& < > "` escapados; tags de ícone com o base path `/frigobar/` e `/`; nenhuma tag sem ícone; `admin/index.html` intacto. |
| Painel | `config.ts` tem os dois campos na ordem do data-model, com os padrões de `PADROES`; `normalizarSite` repassa os campos. |

## 2. Build com as fixtures (base provisório e raiz)

```powershell
$env:FRIGOBAR_CONTENT_DIR="tests/fixtures/content"; $env:FRIGOBAR_UPLOADS_DIR="tests/fixtures/uploads"
npm run build
Select-String -Path dist/index.html -Pattern '<title>|rel="icon"|apple-touch-icon'
$env:PAGES_BASE_PATH="/"; npm run build
Select-String -Path dist/index.html -Pattern 'rel="icon"|apple-touch-icon'
```

Esperado:
- No primeiro build, o título da fixture e três `<link>` com `href="/frigobar/_img/…png"`.
- No segundo build, os mesmos `<link>` com `href="/_img/…png"`.
- Os três PNG existem em `dist/_img/`.

## 3. E2E (Playwright, 360×740)

```powershell
npm run test:e2e
```

`hospede.spec.ts` confere o `document.title` e que as três URLs de ícone respondem 200 com
`image/png`. O axe continua sem violações.

## 4. Painel local (fluxo do administrador)

```powershell
npm run cms:local
```

1. Abra `http://localhost:5173/frigobar/admin/` → **Textos e contatos**.
2. Confira os campos "Título da página" (depois de "Nome do hotel") e "Ícone da página
   (favicon)" (depois de "Logotipo"), com as dicas de FR-002.
3. Envie um `.gif`: o painel recusa com "Use ícone JPEG, PNG, WebP ou SVG.".
4. Digite 61 caracteres no título: o painel recusa com o limite.
5. Envie um PNG paisagem, preencha "Menu · Andrade Hotéis" e salve. Rode `npm run build` e
   `npm run preview` e confira na aba o ícone centralizado e o título.
6. Esvazie os dois campos, salve e gere de novo: a aba volta a "Frigobar · {nome do hotel}", sem
   ícone (SC-004).

Ao terminar, descarte as mudanças de teste em `content/` e `public/uploads/`.

## 5. Conferência manual em aparelhos (após publicar)

| Verificação | Chrome Android | Safari iPhone | Chrome computador |
|---|---|---|---|
| Ícone e título na aba (navegador sem cache) | ☐ | ☐ | ☐ |
| "Adicionar à tela inicial": ícone nítido, sem preto nas bordas, nome sugerido = título | ☐ | ☐ | n/a |
| Funciona em `sura-team.github.io/frigobar/` e em `menu.andradehoteis.com.br` (FR-014) | ☐ | ☐ | ☐ |
| Lighthouse mobile ≥ 90 e LCP < 2,5 s (SC-005): `npm run lighthouse` | n/a | n/a | ☐ |

Registre os resultados em `specs/003-favicon-titulo-pagina/validacao.md`.
