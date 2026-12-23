# Configuração única do painel de administração

Passo a passo feito **uma vez** por quem administra o repositório `SURA-Team/frigobar`. Depois
disso, os funcionários do hotel só precisam do [guia do administrador](guia-administrador.md).

O painel é o **Sveltia CMS** (desde a feature 007; antes era o Decap CMS). Tudo usa planos
gratuitos (GitHub e Cloudflare). Nenhum segredo fica no repositório.

O painel aparece no idioma do navegador (português para quem usa o navegador em português). Dá
para trocar o idioma nas configurações do próprio painel (menu da conta → *Configurações*).

> **Base**: enquanto não houver subdomínio, o site fica em
> `https://sura-team.github.io/frigobar/` e o painel em `https://sura-team.github.io/frigobar/admin/`.

## 1. Publicar o site no GitHub Pages

1. Repositório → **Settings → Pages** → em *Build and deployment*, *Source*: **GitHub Actions**.
2. Repositório → **Settings → Secrets and variables → Actions → Variables** → **New repository
   variable**:
   - `PAGES_BASE_PATH` = `/frigobar/` (troque para `/` quando houver domínio próprio; veja a
     seção 6).
3. Faça um push na `main` (ou rode o workflow **Deploy** manualmente em *Actions*). Em 1–3 min o
   site aparece no endereço acima.

## 2. Criar o serviço de login (Cloudflare Worker)

O GitHub exige uma chave secreta para o login, e um site estático não pode guardá-la. Um
Worker gratuito do Cloudflare guarda essa chave e faz a troca (research R2).

1. Crie uma conta gratuita em <https://dash.cloudflare.com/>.
2. Publique o Worker de código aberto **sveltia-cms-auth**:
   <https://github.com/sveltia/sveltia-cms-auth> → botão *Deploy to Cloudflare Workers*.
3. Anote a URL do Worker, ex.: `https://sveltia-cms-auth.<sua-conta>.workers.dev`.

## 3. Criar o OAuth App no GitHub

1. GitHub → foto do perfil → **Settings → Developer settings → OAuth Apps → New OAuth App**
   (se preferir, crie na organização `SURA-Team`).
2. Preencha:
   - *Application name*: `Frigobar — painel`
   - *Homepage URL*: `https://sura-team.github.io/frigobar/`
   - *Authorization callback URL*: `https://<URL do Worker>/callback`
3. Gere um **Client secret** e anote o **Client ID** e o **Client secret**.

## 4. Ligar o Worker ao OAuth App

No Cloudflare → *Workers & Pages* → o Worker → **Settings → Variables and Secrets**:

| Nome | Valor | Tipo |
|------|-------|------|
| `GITHUB_CLIENT_ID` | Client ID do passo 3 | texto |
| `GITHUB_CLIENT_SECRET` | Client secret do passo 3 | **secreto** |
| `ALLOWED_DOMAINS` | `sura-team.github.io` (e o subdomínio próprio, quando houver) | texto |

## 5. Informar o Worker ao painel

Repositório → **Settings → Secrets and variables → Actions → Variables** → nova variável:

- `CMS_AUTH_URL` = URL do Worker (passo 2), sem barra no final.

O deploy injeta esse valor no painel (`VITE_CMS_AUTH_URL`). Sem ele, `/admin/` mostra o aviso
"O login do painel ainda não foi configurado". Rode o workflow **Deploy** de novo depois de criar
a variável.

## 6. Proteger a `main` (obrigatório)

É isso que impede publicar conteúdo inválido (research R4): o "Publicar" do painel só funciona
quando a verificação automática do rascunho passou.

Repositório → **Settings → Branches → Add branch ruleset** (ou *Add classic branch protection
rule*) para a branch `main`:

- [x] **Require a pull request before merging**
  - [ ] **Require approvals** — **desmarque**. A tela do GitHub costuma marcar por padrão; com
    ela ligada, nenhum administrador consegue publicar sozinho (FR-020).
- [x] **Require status checks to pass** → adicione o check **`ci`**.
- [ ] *Require branches to be up to date* — deixe desmarcado (evita trabalho extra para quem
  publica; conflitos reais já impedem o merge).

E ligue o *auto-merge*: repositório → **Settings → General → Pull Requests** → marque **Allow
auto-merge**. Ao publicar, o painel liga o auto-merge do rascunho, que entra na `main` sozinho
quando o check `ci` passa (o painel acompanha por até 1 hora). Sem essa opção, publicar falha
enquanto o `ci` não terminou.

### Se o rascunho como Pull Request não funcionar (exceção da FR-004)

Só vale se o teste do gate R0 (feature 007) falhar. Nesse caso o painel é configurado para salvar
direto na `main` (`PUBLICAR_COM_RASCUNHO = false` em `src/admin/config.ts`), e cada coleção avisa
"Salvar publica na hora". A regra acima exige Pull Request, então quem administra o repositório
precisa liberar a gravação direta **só** para as contas de quem edita pelo painel: no ruleset da
`main` → **Bypass list** → *Add bypass* → as contas dos administradores do hotel. PRs de código
continuam com o CI completo, e o deploy valida o conteúdo antes de publicar.

## 7. Adicionar os administradores

Para cada funcionário (até 5):

1. Ele cria uma conta gratuita no GitHub (passo a passo no guia do administrador).
2. Repositório → **Settings → Collaborators → Add people** → permissão **Write**.

Só contas com permissão de escrita conseguem entrar no painel e publicar. Para remover alguém,
retire a pessoa dos colaboradores.

## 8. Conferir

- [ ] `https://sura-team.github.io/frigobar/` abre a página do frigobar.
- [ ] `https://sura-team.github.io/frigobar/admin/` mostra o botão **Entrar com GitHub**.
- [ ] Um colaborador entra, altera um preço, salva → aparece um Pull Request `cms/catalogo/...`
  com o rótulo `sveltia-cms/draft` e o check `ci` rodando. O rótulo muda conforme o estado do
  rascunho (`sveltia-cms/pending_review`, `sveltia-cms/pending_publish`).
- [ ] Uma conta **sem** permissão de escrita não consegue entrar.

## Quando houver subdomínio próprio

Subdomínio escolhido: `menu.andradehoteis.com.br` (DNS na KingHost).

1. No DNS (painel da KingHost), o registro `menu` deve ser **CNAME** para `sura-team.github.io`,
   sem registros A/AAAA para `menu`. Confira com `nslookup menu.andradehoteis.com.br`.
2. No repositório → **Settings → Pages → Custom domain**: `menu.andradehoteis.com.br` →
   **Save**; quando a verificação passar, marque **Enforce HTTPS**. Não crie `public/CNAME`: o
   deploy usa `actions/deploy-pages`, que ignora esse arquivo.
3. **Só com o HTTPS funcionando**, crie a variável do Actions `PAGES_BASE_PATH` = `/` e rode o
   workflow **Deploy** de novo. Antes disso, o endereço atual `/frigobar/` quebraria.
4. Acrescente o domínio em `ALLOWED_DOMAINS` no Worker e atualize a *Homepage URL* do OAuth App.
5. No painel → **Textos e contatos**: atualize o endereço da página e marque *endereço
   definitivo*; só então imprima os QR codes definitivos.

## Migração do Decap para o Sveltia (uma vez, antes do merge da feature 007)

0. **Publique ou descarte os rascunhos antigos.** O painel novo só reconhece os rascunhos que ele
   mesmo cria, e o formato do catálogo mudou (os textos das faixas foram para *Textos e
   contatos*). Antes do merge, no painel antigo, publique ou descarte todo rascunho aberto e
   confira que não sobrou Pull Request `cms/...` aberto no GitHub.
1. Ligue o *Allow auto-merge* (seção 6).
2. Depois do merge, entre no painel novo e confira o passo 8.

## Desenvolvimento local

`npm run cms:local` (o mesmo que `npm run dev`) sobe o site em `http://localhost:5173/frigobar/`.
Abra `http://localhost:5173/frigobar/admin/` e clique em **Trabalhar com Repositório Local**.
Quando o navegador pedir, escolha a pasta do projeto (`frigobar`). O painel grava direto nos
arquivos da pasta (sem rascunho nem Pull Request); confira com `git diff` e faça o commit você
mesmo.

Funciona no **Chrome, Edge ou Brave** (o recurso de abrir pastas não existe no Firefox nem no
Safari; nesses navegadores o painel desativa o botão e avisa). Não há mais servidor local do painel: as variáveis
`PORT` e `VITE_CMS_PORTA_LOCAL` não são usadas.
