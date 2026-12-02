# Validação da feature 003

Registro das validações de [quickstart.md](quickstart.md) e dos critérios de sucesso da
[spec](spec.md). Atualize este arquivo a cada rodada de validação.

## Rodada 1 — 2026-12-02 (implementação, ambiente local)

### Gates automatizados (T032)

| Gate | Resultado |
|------|-----------|
| `npm run lint` | ✅ sem erros |
| `npm run typecheck` | ✅ sem erros |
| `npm run validate` (`content/` real, sem edição) | ✅ conteúdo válido, sem os campos novos (SC-004) |
| `npm test` | ✅ 189 testes em 16 arquivos (dois arquivos novos: `icones-pagina.test.ts` e `vite-plugin-conteudo.test.ts`) |
| `npm run test:e2e` (360×740 e 1280, axe) | ✅ 34 testes, entre eles o título "Menu · Andrade Hotéis", os três ícones respondendo 200 com `image/png` e a página com CSP sem erros no console |
| `npm run build` com fixtures e `PAGES_BASE_PATH=/` | ✅ `<title>Menu · Andrade Hotéis</title>` e três `<link>` com `href="/_img/…png"` (32 px: 553 B; 192 px: 3,2 KB; 180 px: 3,0 KB). `dist/admin/index.html` continua com "Administração · Frigobar" e sem ícone (FR-015) |
| `npm run build` com o `content/` real (`/frigobar/`) | ✅ `<title>Frigobar · Menu</title>` e nenhuma tag de ícone: igual a antes da feature (SC-004) |
| `npm run size` | ✅ 85,1 KB gzip, **igual à `main`** (medido com as mudanças guardadas no stash): a feature não acrescenta JS à página |

Observações:
- O teste de componente do gerador de QR code (botão "Celular") falhou **uma vez**, numa
  execução que rodou junto com o typecheck e o lint. Depois passou em todas as execuções
  seguintes, sem mudança de código. É intermitente e não tem relação com a feature.
- O `vite` de desenvolvimento cria `.vite/deps/` na raiz. A pasta entrou no `.gitignore` (o
  Prettier a respeita) e nas exclusões do ESLint. Sem isso, o lint acusava cerca de 4.000 erros
  nesses arquivos.

### Painel (T033): teste de fumaça automatizado, sem salvar

Rodado contra o `cms:local` com Playwright, bloqueando qualquer escrita no `decap-server`.
`content/` e `public/uploads/` ficaram intactos.

| Verificação | Resultado |
|-------------|-----------|
| "Título da página (opcional)" logo abaixo de "Nome do hotel", com a dica | ✅ |
| "Ícone da página (favicon) (opcional)" logo abaixo de "Logotipo", com a dica de 512×512 px | ✅ |
| 61 caracteres no título: erro no campo ("Use até 60 caracteres") e publicação bloqueada na pré-visualização | ✅ |
| O aviso da pré-visualização mostrava o nome técnico `tituloPagina` | ❌ → corrigido com rótulos amigáveis em `ROTULOS_CAMPO` ("Título da página", "Ícone da página"), com teste → ✅ |

Não testado no painel: envio real de imagem no campo do ícone (exigiria gravar). O formato
aceito vem do mesmo `PADROES.logo` do logotipo, coberto por testes de schema e de config.

### Página publicada (manual)

_Pendente: depende do merge na `main` (ver Pendências)._

## Pendências

Conferências manuais depois de publicar (passo 5 do [quickstart.md](quickstart.md)):

- [ ] Cadastrar o ícone real da Andrade Hotéis pelo painel (upload + publicação).
- [ ] Ícone e título na aba, num navegador sem cache: Chrome Android, Safari iPhone, Chrome
      computador (SC-002).
- [ ] "Adicionar à tela inicial" no Android e no iPhone: ícone nítido, sem preto nas bordas,
      nome sugerido = título.
- [ ] `menu.andradehoteis.com.br`, depois que o CNAME na KingHost apontar para
      `sura-team.github.io` e o domínio estiver configurado no GitHub Pages (FR-014).
- [ ] Lighthouse mobile ≥ 90 e LCP < 2,5 s com ícone cadastrado (SC-005): `npm run lighthouse`.
      O JS não mudou e os PNG ficam fora do caminho do LCP, então não se espera variação.
