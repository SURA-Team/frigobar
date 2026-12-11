# Plano de implementação: Painel no Sveltia CMS e todos os textos editáveis

**Branch**: `007-sveltia-cms-textos` | **Data**: 2026-12-11 | **Spec**: [spec.md](spec.md)
**Entrada**: especificação em `specs/007-sveltia-cms-textos/spec.md`; constituição v2.0.0.

## Resumo

O painel troca o Decap pelo **Sveltia CMS** (`@sveltia/cms`, empacotado pelo Vite e iniciado em
código). O login continua no Worker `sveltia-cms-auth` atual. Os campos próprios e a
pré-visualização continuam no **nosso** React, montados como "ilhas" dentro dos componentes do
Sveltia, para as duas cópias do React nunca se misturarem.

No conteúdo:

- `site.json` ganha `textos` (todos os textos de interface, com padrão igual ao texto de hoje e
  marcadores `{n}`, `{termo}`, `{categoria}` e `{ramal}`) e `textosSecoes` (título, descrição e
  pílula das faixas, escolhendo a seção por relação).
- `catalog.json` ganha `avisos` (avisos-padrão do aviso de pagamento, com título opcional), o
  campo `aviso` no item e na seção e `iconeArquivo` na categoria.
- O PR migra o conteúdo publicado, e a página fica idêntica à de antes.
- A fonte própria passa a ser enviada pelo `pickFile` do Sveltia.

Assim que o painel novo funcionar localmente, e antes do merge, um teste real (gate R0) confere
o rascunho como PR. Se falhar, o painel publica direto, como decidido na spec, o que exige
liberar a gravação direta na regra da `main` para quem edita pelo painel (FR-004).

## Contexto técnico

**Linguagem/versão**: TypeScript 5.9, React 19, Node 24 LTS
**Dependências principais**: Vite 7, Zod 4 (build e painel), **Sveltia CMS** (`@sveltia/cms`, nova)
no lugar de `decap-cms-app`, `decap-cms-locales`, `decap-server` e `concurrently` (removidas)
**Armazenamento**: `content/*.json` e `public/uploads/` (versionados); rascunhos como PR
`cms/<coleção>/<arquivo>`
**Testes**: Vitest + Testing Library (schema, textos, avisos, ilhas, campos, mesclagem); Playwright
+ axe sobre `tests/fixtures`; teste de equivalência do HTML antes e depois da migração
**Plataforma-alvo**: página pública em navegadores móveis e de computador. Painel em navegadores
atuais (Chrome/Edge 140, Firefox 133, Safari 18.4); edição local só em Chromium.
**Tipo de projeto**: página estática + painel (SPA estática em `/admin/`)
**Metas de desempenho**: página pública com JS ≤ 100 KB gzip e Lighthouse ≥ 90. O painel não tem
meta (só administradores usam).
**Restrições**:
- sem serviço pago;
- o Sveltia roda no navegador e o login usa o Worker gratuito atual;
- CSP só na página pública;
- o Zod não vai para o navegador da página;
- o conteúdo de teste segue o AA.

**Escala/escopo**:
- 24 campos de texto + 11 nomes de etiqueta;
- até 10 textos de seção e até 20 avisos-padrão;
- 7 campos próprios (1 novo);
- 3 coleções.

## Constitution Check

_Gate: antes da pesquisa (Fase 0) e de novo depois do desenho (Fase 1)._

| Princípio                          | Situação | Como o plano atende |
| ---------------------------------- | -------- | ------------------- |
| I. Spec antes de código            | OK | Spec, esclarecimentos e plano antes de implementar. Duas correções da spec feitas no plano e registradas nela (aviso de pagamento sem título; seção nova recebe textos depois de publicada). Docs em pt-BR. |
| II. Estático e custo zero          | OK | O Sveltia é software livre, roda no navegador e vai no build do painel. O login continua no Worker gratuito. A página pública não depende do painel (FR-009). |
| III. Conteúdo separado do código   | OK | Os textos de sistema passam para o `site.json`, validado por schema. O código guarda só os padrões, num módulo central (`textosPadrao.ts`). O aviso de álcool continua como texto de sistema, centralizado em `tags.ts`, como o princípio permite. |
| IV. Edição sem programar           | OK, com condição | Com `editorial_workflow` (R0 passou): sem mudança, a alteração vira PR, histórico e reversão no Git. Se o R0 falhar e o painel publicar direto: cada salvar continua sendo um commit com autor, rastreável e reversível pelo Git, como o princípio exige. Conteúdo inválido falha o deploy e o hóspede vê a última versão válida. O painel avisa que salvar publica. A revisão antes de publicar **não** é exigida pela constituição. A exceção é registrada em Complexity Tracking para ficar explícita. **Gates do CI (Fluxo, passo 6)**: valem para PRs de código, que continuam iguais. Para conteúdo, o caminho rápido de hoje já roda só validação + build, e o deploy roda os mesmos dois passos antes de publicar: nada se perde. A regra da `main` precisa de uma liberação ("bypass") só para as contas de quem edita pelo painel; sem ela, o commit direto é recusado. |
| V. Mobile-first, rápido, acessível | OK | A página não muda (SC-004). Os textos novos chegam por contexto, sem custo de carregamento relevante, e o `npm run size` confere. Os nomes acessíveis continuam distintos (`verTodosAcessivel` com `{categoria}`). O ícone próprio é decorativo e não substitui texto. O painel novo funciona no celular. |
| VI. Simplicidade                   | OK | Uma dependência nova (Sveltia), que **substitui** quatro (Decap, locales, decap-server, concurrently). As ilhas ficam num único utilitário. Os textos são campos planos com padrão no schema. A migração é feita uma vez no PR, sem lógica permanente de conversão (exceto o aviso antigo em texto puro, que custa uma linha de schema). |

Reavaliado após a Fase 1: sem violações. Fica a condição do Princípio IV, que depende do R0.

## Estrutura do projeto

### Documentação (desta feature)

```text
specs/007-sveltia-cms-textos/
├── plan.md              # este arquivo
├── research.md          # Fase 0 (R0–R10)
├── data-model.md        # Fase 1: inventário de textos, avisos, textos das seções, ícone
├── quickstart.md        # Fase 1: gate R0, verificações automáticas e cenários C1–C15
├── contracts/
│   ├── content-files.md # delta do site.json e do catalog.json
│   └── painel.md        # config do Sveltia, coleções, campos-ilha, pré-visualização
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Código-fonte (afetado)

```text
package.json                          # + @sveltia/cms; − decap-cms-app, decap-cms-locales, decap-server, concurrently; cms:local = vite
admin/index.html                      # sem mudança funcional (QR code e aviso de login)
src/admin/cms.tsx                     # import do Sveltia, registro das ilhas e init
src/admin/ilha.ts                     # NOVO: comoIlha (campos) e comoIlhaPreview (iframe)
src/admin/config.ts                   # Sveltia: logo/app_title, textos, textosSecoes (relation), avisos, aviso, iconeArquivo
src/admin/widgets/comum.ts            # props do Sveltia (entry, pickFile); lerDoRascunho via entry
src/admin/widgets/FontWidget.tsx      # pickFile no lugar da biblioteca de mídia
src/admin/widgets/SeloWidget.tsx      # entry no lugar de getEntry
src/admin/widgets/AvisoWidget.tsx     # NOVO: seção | aviso-padrão | texto próprio
src/admin/preview/PagePreview.tsx     # props do Sveltia; iframe document
src/admin/preview/mesclarConteudo.ts  # textos, textosSecoes, avisos, iconeArquivo
src/content/schema.ts                 # textos, textosSecoes, avisos, aviso, iconeArquivo; − campos da faixa; caminho /uploads normalizado
src/content/textosPadrao.ts           # NOVO: padrões (sucessor de src/components/textos.ts)
src/content/textos.ts                 # NOVO: preencher(), aplicarTextosSecoes()
src/content/derive.ts                 # resolverAviso, avisoExibido, iconeArquivo
src/content/busca.ts                  # nomes das etiquetas vindos de textos
src/content/format.ts                 # "Cortesia" vindo de textos
src/components/TextosContext.tsx      # NOVO: contexto + useTextos()
src/components/*.tsx                  # Busca, ResultadoBusca, CategorySection, CategoryNav, EmptyState, GeneralInfo, ContactBlock, ItemDetail, TagBadge, IconeCategoria
src/components/textos.ts              # removido (padrões migram para src/content/textosPadrao.ts)
src/styles/global.css                 # título opcional do aviso; ícone próprio (máscara)
scripts/vite-plugin-conteudo.ts       # aplicarTextosSecoes no conteúdo entregue
scripts/validate-content.ts           # aviso de iconeArquivo ausente
content/site.json, content/catalog.json   # migração (data-model, "Migração")
tests/fixtures/content/*.json         # migração + casos novos (aviso por item, texto alterado)
tests/unit/**, tests/e2e/**           # testes novos e atualizados (getEntry → entry)
docs/configuracao-cms.md, docs/guia-administrador.md, CLAUDE.md,
specs/001-pagina-publica-frigobar/contracts/content-files.md
```

**Decisão de estrutura**: o projeto continua único, sem pasta nova além de arquivos pontuais.
Cada arquivo novo de código tem uma responsabilidade (ilha, padrões de texto, funções de texto,
contexto, widget de aviso).

## Ordem sugerida (para /speckit-tasks)

1. **Fundação**:
   - schema (textos, textosSecoes, avisos, aviso, iconeArquivo, caminhos);
   - `textosPadrao` e `textos.ts`;
   - migração de `content/` e das fixtures;
   - teste de equivalência do HTML.
2. **US1**: Sveltia + ilhas + config + pré-visualização + campos (entry) + docs da edição local.
   Com o painel funcionando localmente, o **gate R0** (teste real do rascunho como PR) define o
   `publish_mode`. O R0 também confere se o Sveltia preserva campos que a configuração não
   declara; de qualquer forma, o painel só vai ao ar com todos os campos do conteúdo declarados.
3. **US2**: `TextosContext` e componentes; config dos textos e das faixas.
4. **US3**: `resolverAviso`, `ItemDetail` e `AvisoWidget`.
5. **US4**: `FontWidget` com `pickFile`.
6. **US5**: `iconeArquivo` no schema, componente, CSS e config.
7. **Polimento**:
   - guia do administrador;
   - CLAUDE.md;
   - contrato da 001;
   - `validacao.md`;
   - Lighthouse e size.

As US2 a US5 dependem da fundação e da US1 (os campos novos são configurados já no Sveltia), mas
não dependem entre si.

## Complexity Tracking

| Ponto de atenção | Por que é necessário | Alternativa mais simples rejeitada porque |
| ---------------- | -------------------- | ----------------------------------------- |
| Duas cópias do React no painel (ilhas) | O Sveltia embute o React 19 dele, e hooks de outra cópia quebram. A pré-visualização usa o `App` inteiro, com hooks. | Alias de `react` para `CMS.React`: exige simular `jsx-runtime` e `react-dom`, e o `lucide-react` importa `react` por conta própria. Frágil e difícil de testar. |
| Publicação direta, se o R0 falhar (Princípio IV) | Decisão do hotel nos esclarecimentos: migrar mesmo sem rascunho como PR. Exige liberar ("bypass") a regra da `main` só para as contas de quem edita pelo painel; a validação do conteúdo continua no deploy. | Ficar no Decap: rejeitado pelo hotel. Desligar a regra da `main` para todos: tiraria o CI dos PRs de código. A rastreabilidade e a reversão pelo Git continuam, e só a revisão prévia se perde. |
