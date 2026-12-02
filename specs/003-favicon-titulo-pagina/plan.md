# Plano de implementação: Ícone (favicon) e título da página configuráveis pelo painel

**Branch**: `003-favicon-titulo-pagina` | **Data**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Entrada**: especificação da feature em `specs/003-favicon-titulo-pagina/spec.md`

## Resumo

O `content/site.json` ganha dois campos opcionais, editados em **Textos e contatos**:
- `tituloPagina`: uma linha, até 60 caracteres. Em branco, a página usa "Frigobar · {nome do
  hotel}".
- `iconePagina`: imagem PNG, JPEG, WebP ou SVG.

No build, `scripts/optimize-images.ts` transforma o ícone em três PNG quadrados com
`fit: 'contain'`:
- 32×32 e 192×192 com fundo transparente;
- 180×180 com a cor de fundo do tema, para o atalho do iPhone, que pintaria a transparência de
  preto.

Os caminhos dos PNG vão para `src/generated/icones-pagina.json`. O plugin de conteúdo do Vite,
que já preenche o `<head>`, escreve o `<title>` e as tags `<link rel="icon">` /
`apple-touch-icon` no HTML com o base path configurado.

Tudo acontece no build: o JS da página pública não muda, e o título e o ícone existem mesmo sem
JavaScript. Não há dependência nova (o `sharp` já gera as imagens), e o conteúdo atual continua
válido.

## Contexto técnico

**Linguagem/versão**: TypeScript 5.x, Node.js 24 LTS (build/CI). Sem mudança.

**Dependências principais**: React 19, Vite 7, Decap CMS 3.x, Zod 4, sharp. **Nenhuma
dependência nova.**

**Armazenamento**: `content/site.json` (dois campos novos) e a imagem em `public/uploads/`. PNG
gerados em `public/_img/` e `src/generated/icones-pagina.json`, os dois fora do Git como os
demais artefatos de imagem.

**Testes**: Vitest (schema, mídia, geração de ícones com `sharp` sobre fixtures, plugin do HTML,
config e preview do CMS); Playwright em 360×740 sobre `tests/fixtures/` (título e URLs dos
ícones).

**Plataforma alvo**: a mesma da 001 (Safari iOS 16+, Chrome Android, navegadores atuais de
computador).

**Tipo de projeto**: aplicação web estática (página pública + painel Decap), projeto único.

**Metas de desempenho**: LCP < 2,5 s em 4G e Lighthouse mobile ≥ 90 com ícone cadastrado
(SC-005). JS da página pública sem acréscimo, porque a lógica fica só no build. Os três PNG somam
poucos KB e o navegador os busca fora do caminho do LCP.

**Restrições**: custo zero; schema estrito; conteúdo atual válido sem edição (SC-004); mesmas
regras no painel e no build (`PADROES`/`MENSAGENS`); base path `/frigobar/` e `/` (FR-014); CSP
sem mudança.

**Escala/escopo**: um ícone e um título por site; três arquivos gerados.

## Verificação da constituição

*GATE: aprovado antes da Phase 0 e reavaliado após a Phase 1.*

| Princípio / restrição | Como o plano atende | Status |
|---|---|---|
| I. Spec antes de código | Spec, pesquisa, modelo e contrato antes de implementar. O ajuste do FR-005 (fundo no ícone de toque) foi feito **na spec primeiro** | ✅ |
| II. Estático e custo zero | Só build e painel existentes; nenhum serviço novo | ✅ |
| III. Conteúdo separado do código | Título e ícone vêm do `site.json` validado por schema. O padrão "Frigobar · {nome}" já existia no `index.html` e continua sendo só o valor de quem não preenche. A cor de fundo do ícone de toque vem do tema | ✅ |
| IV. Edição sem programar | Dois campos no painel, com dicas em português; rascunho = PR; histórico no Git | ✅ |
| V. Mobile-first, rápido, acessível | Ícone legível na tela inicial (180/192 px); nada no caminho do LCP; título escapado e exibido como digitado | ✅ |
| VI. Simplicidade | Sem dependência nova e sem Web App Manifest (R2). Reaproveita `optimize-images.ts` e o plugin de conteúdo | ✅ |
| Restrição: base path | URLs relativas no JSON gerado; o plugin acrescenta o `base` do Vite (testado com `/frigobar/` e `/`) | ✅ |
| Restrição: repositório público | O ícone do hotel é público por natureza | ✅ |
| Gates de CI | lint, typecheck, validate, test, build, e2e e size: sem gate novo. O caminho rápido de conteúdo roda `validate` + `build`, que já cobrem os campos novos | ✅ |
| Testes obrigatórios | Validação (schema, mídia) e o que monta o `<head>` (geração de ícones, plugin) têm testes (ver [quickstart.md](quickstart.md)) | ✅ |

**Reavaliação pós-design (Phase 1)**: ✅ sem violações. Nada para Complexity Tracking.

## Estrutura do projeto

### Documentação (esta feature)

```text
specs/003-favicon-titulo-pagina/
├── plan.md              # Este arquivo
├── research.md          # Phase 0 — decisões R1–R8
├── data-model.md        # Phase 1 — campos novos, título efetivo, ícones gerados
├── quickstart.md        # Phase 1 — roteiro de validação
├── contracts/
│   └── content-files.md # Alterações no site.json (contrato vivo segue na 001)
├── checklists/
│   └── requirements.md  # Checklist de qualidade da spec
└── tasks.md             # Phase 2 (/speckit-tasks — ainda não criado)
```

### Código-fonte (arquivos tocados)

```text
index.html                     # <title>%TITULO_PAGINA%</title> e <!-- %ICONES_PAGINA% -->

src/
├── content/
│   ├── schema.ts              # siteSchema: tituloPagina, iconePagina; MENSAGENS.icone/titulo; textoOpcional
│   └── media.ts               # TipoMidia 'icone' + site.iconePagina
├── images/
│   └── icones.ts              # novo: tipo IconesPagina (compartilhado por script e plugin)
└── admin/
    ├── config.ts              # campos "Título da página" e "Ícone da página (favicon)"
    └── preview/
        └── mesclarConteudo.ts # normalizarSite repassa os dois campos

scripts/
├── icones-pagina.ts           # novo: gerarIconesPagina() — 3 PNG (contain), testável sem rodar main()
├── optimize-images.ts         # chama gerarIconesPagina(), grava icones-pagina.json, limpeza de sobras
└── vite-plugin-conteudo.ts    # tituloEfetivo(), tagsIconesPagina(base); novos marcadores

tests/
├── fixtures/
│   ├── content/site.json      # tituloPagina + iconePagina
│   └── uploads/icone-largo.png# novo: ícone paisagem (testa contain)
├── unit/                      # schema, media, icones (sharp), vite-plugin-conteudo, admin config/preview
└── e2e/hospede.spec.ts        # document.title e 3 ícones respondendo image/png

specs/001-pagina-publica-frigobar/contracts/content-files.md  # contrato vivo atualizado
docs/guia-administrador.md                                   # como trocar ícone e título
CLAUDE.md                                                    # decisões técnicas da 003
```

**Decisão de estrutura**: mantém o projeto único. A feature estende o schema, a mídia, o
`optimize-images.ts`, o plugin de conteúdo e a config do CMS. Dois arquivos de código são
novos:
- `src/images/icones.ts`, com o tipo compartilhado entre o script de imagens e o plugin;
- `scripts/icones-pagina.ts`, com a geração dos PNG. Fica separada porque o
  `optimize-images.ts` executa `main()` ao ser importado e não pode ser testado diretamente.

Nenhum componente React muda.

## Riscos e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| Navegador e iOS guardam o ícone antigo em cache | O hóspede que já visitou vê o ícone anterior por um tempo | Nomes de arquivo por hash (um ícone novo é sempre uma URL nova); aceito na spec (Premissas) |
| Ícone escuro e transparente some na aba em modo escuro | Ícone invisível para parte dos hóspedes | Dica no campo (FR-002); o ícone de toque já tem fundo do tema |
| SVG com fontes ou recursos externos é rasterizado de forma diferente pelo `sharp` | Ícone com aparência diferente do esperado | Conferir no passo 4 do quickstart; a dica recomenda PNG quadrado; o SVG nunca é publicado como está (R2/R7) |
| `transformIndexHtml` mexe nos HTML do painel | O título do painel muda por engano (FR-015) | A troca só acontece quando o marcador existe; teste garante `admin/index.html` intacto |
| `icones-pagina.json` desatualizado no `npm run dev` | Ícone antigo ou ausente no desenvolvimento local | Arquivo ausente = sem ícone, sem erro; `npm run images` atualiza. Em produção, o `build` sempre roda `images` antes |
| Mudar a cor de fundo do tema sem trocar o ícone | O ícone de toque precisa ser regerado | O hash do ícone de toque inclui a cor (R4) |

## Complexity Tracking

Sem violações da constituição: nada a justificar.
