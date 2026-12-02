# Especificação da Feature: Ícone (favicon) e título da página configuráveis pelo painel

**Branch da feature**: `003-favicon-titulo-pagina`

**Criada em**: 2026-12-02

**Status**: Rascunho

**Entrada**: descrição do usuário: "Favicon da página configurável pelo painel", ampliada durante a
conversa com "e também o title". Contexto: a página vai sair de `sura-team.github.io/frigobar/`
para o subdomínio próprio `menu.andradehoteis.com.br`. O ícone do site `andradehoteis.com.br` não
passa para o subdomínio, e a página não tem ícone próprio: a aba mostra o ícone genérico do
navegador. O título da aba é fixo no formato "Frigobar · {nome do hotel}" (hoje, "Frigobar ·
Menu") e o hotel não consegue alterá-lo.

**Depende de**: feature 001 (`specs/001-pagina-publica-frigobar/`): página pública, seção
**Textos e contatos** do painel, envio de imagens, validação do conteúdo e publicação.

## Cenários de uso e testes *(obrigatório)*

### História 1 - Hóspede reconhece a página do hotel pelo ícone (Prioridade: P1)

O hóspede escaneia o QR code e a página abre no celular. Na aba do navegador, no histórico, nos
favoritos e no atalho criado com "Adicionar à tela inicial", aparece o ícone da Andrade Hotéis,
não o ícone genérico do navegador. Quando ele volta à página mais tarde, entre várias abas, sabe
na hora qual é a do hotel.

**Por que esta prioridade**: é o motivo da feature. Sem ícone, a página parece improvisada ao
lado do site oficial do hotel, e com o subdomínio próprio a diferença fica mais visível.

**Teste independente**: com um ícone cadastrado no conteúdo e a página publicada, abrir a página
num navegador sem cache e conferir o ícone na aba, nos favoritos e no atalho da tela inicial.

**Cenários de aceitação**:

1. **Dado** um ícone cadastrado e publicado, **quando** o hóspede abre a página, **então** a aba
   do navegador mostra esse ícone.
2. **Dado** um ícone cadastrado, **quando** o hóspede adiciona a página à tela inicial do celular
   (iPhone ou Android), **então** o atalho usa esse ícone, nítido e sem distorção.
3. **Dado** um ícone que não é quadrado (ex.: 400×200), **quando** a página é publicada,
   **então** o ícone aparece inteiro, centralizado e sem distorção, em vez de esticado ou
   cortado.
4. **Dado** que nenhum ícone foi cadastrado, **quando** o hóspede abre a página, **então** ela
   funciona normalmente e o navegador mostra o ícone padrão dele, como hoje.

---

### História 2 - Administrador troca o ícone pelo painel (Prioridade: P1)

Um administrador entra no painel, abre **Textos e contatos**, envia uma imagem no campo "Ícone da
página (favicon)" e publica. Depois de publicado, o novo ícone vale para a página, sem ajuda de
um desenvolvedor. Ele também pode trocar a imagem ou removê-la.

**Por que esta prioridade**: o Princípio IV exige que o visual seja editável sem programar. Um
ícone fixo no código obrigaria um desenvolvedor a cada troca de marca, por exemplo numa
campanha de fim de ano.

**Teste independente**: no painel, enviar uma imagem no campo do ícone, publicar e conferir que
a página publicada passa a usá-la. Depois, remover a imagem, publicar e conferir que o ícone
padrão do navegador volta.

**Cenários de aceitação**:

1. **Dado** um administrador autenticado em **Textos e contatos**, **quando** ele envia uma
   imagem PNG, JPEG, WebP ou SVG no campo do ícone e publica, **então** a página publicada passa a
   usar essa imagem como ícone.
2. **Dado** o campo do ícone, **quando** o administrador o vê, **então** há uma orientação curta
   sobre a imagem ideal (quadrada, a partir de 512×512 px, desenho simples que continue legível
   bem pequeno).
3. **Dado** um ícone já cadastrado, **quando** o administrador remove a imagem e publica,
   **então** a página volta a não ter ícone próprio, sem erro.
4. **Dado** um arquivo em formato não aceito (ex.: PDF, GIF ou ICO), **quando** o administrador
   tenta salvá-lo, **então** o painel recusa com uma mensagem em português dizendo quais formatos
   são aceitos.
5. **Dado** uma alteração do ícone salva como rascunho, **quando** ela é publicada, **então**
   fica registrada no histórico (quem, quando, o quê) e pode ser desfeita, como as demais
   alterações de conteúdo.

---

### História 3 - Administrador define o título da página (Prioridade: P2)

O administrador preenche o campo "Título da página" em **Textos e contatos** (ex.: "Menu ·
Andrade Hotéis") e publica. Esse texto passa a aparecer na aba do navegador, no histórico, nos
favoritos e como nome sugerido ao adicionar a página à tela inicial. Se o campo ficar vazio, a
página usa o título de hoje, "Frigobar · {nome do hotel}".

**Por que esta prioridade**: o título fixo com a palavra "Frigobar" ficou inadequado depois que o
hotel passou a chamar a página de "Menu". É menos urgente que o ícone porque o título atual já
funciona, só não está do jeito que o hotel quer.

**Teste independente**: preencher o título no painel, publicar e conferir o texto na aba e nos
favoritos. Depois, esvaziar o campo, publicar e conferir que volta "Frigobar · {nome do hotel}".

**Cenários de aceitação**:

1. **Dado** o título "Menu · Andrade Hotéis" publicado, **quando** o hóspede abre a página,
   **então** a aba mostra "Menu · Andrade Hotéis".
2. **Dado** o campo de título vazio ou só com espaços, **quando** a página é publicada, **então**
   o título é "Frigobar · {nome do hotel}", exatamente como hoje.
3. **Dado** um título com mais de 60 caracteres, **quando** o administrador tenta salvar,
   **então** o painel recusa com uma mensagem dizendo o limite.
4. **Dado** um título com caracteres especiais (ex.: "Café & Cia <24h>"), **quando** a página é
   publicada, **então** a aba mostra o texto exatamente como foi digitado.
5. **Dado** um título publicado, **quando** alguém salva a página na tela inicial do celular,
   **então** o nome sugerido para o atalho é esse título.

---

### Casos de borda

- **Imagem não quadrada**: é exibida inteira e centralizada. O espaço que sobra fica transparente
  na aba e é preenchido com a cor de fundo do tema no atalho da tela inicial. Nunca é esticada
  nem cortada.
- **Ícone transparente no atalho da tela inicial**: o iPhone mostraria as áreas transparentes em
  preto. Por isso elas recebem a cor de fundo do tema da página (FR-005).
- **Imagem muito pequena** (ex.: 32×32): é aceita, mas pode ficar borrada na tela inicial do
  celular. A orientação do campo recomenda 512×512 px ou mais. Não há bloqueio.
- **Imagem acima do limite de tamanho de arquivo**: o painel recusa, com o mesmo limite e a mesma
  mensagem que já valem para as demais imagens.
- **Imagem referenciada que não existe mais** (arquivo apagado do repositório): a publicação
  falha com uma mensagem clara, como já acontece com as outras imagens. O hóspede continua vendo
  a versão anterior.
- **Ícone escuro e transparente com o navegador em modo escuro**: o desenho pode sumir no fundo
  escuro da aba. A orientação do campo sugere usar um ícone com fundo próprio ou cores que
  contrastem com fundo claro e escuro. O sistema não corrige isso automaticamente.
- **Ícone antigo em cache**: navegadores guardam o favicon por um tempo. Um hóspede que já
  visitou a página pode ver o ícone antigo por algum tempo depois de uma troca. Isso é aceito
  (ver Premissas).
- **Título só com espaços ou com espaços nas pontas**: os espaços das pontas são removidos, e um
  título só com espaços conta como vazio (usa o padrão).
- **Título com quebra de linha**: o campo é de uma linha só. Se uma quebra chegar ao conteúdo
  (ex.: colada de outro lugar), a validação recusa com mensagem clara.
- **Troca de endereço** (de `sura-team.github.io/frigobar/` para `menu.andradehoteis.com.br`):
  ícone e título continuam funcionando nos dois endereços, sem nenhuma alteração de conteúdo.

## Requisitos *(obrigatório)*

### Requisitos funcionais

**Ícone da página (favicon)**

- **FR-001**: A seção **Textos e contatos** do painel MUST ter um campo opcional "Ícone da página
  (favicon)" para enviar uma imagem, aceitando os mesmos formatos do logotipo: PNG, JPEG, WebP
  ou SVG.
- **FR-002**: O campo MUST exibir uma orientação curta: imagem quadrada, de preferência com
  512×512 px ou mais, desenho simples que continue legível bem pequeno e que contraste com fundo
  claro e escuro.
- **FR-003**: Com um ícone cadastrado, a página pública MUST usá-lo na aba do navegador, no
  histórico, nos favoritos e no atalho "Adicionar à tela inicial" do iPhone e do Android.
- **FR-004**: O administrador MUST enviar um único arquivo. As versões nos tamanhos que cada uso
  exige (aba, tela inicial) MUST ser geradas automaticamente na publicação.
- **FR-005**: Uma imagem não quadrada MUST aparecer inteira, centralizada e sem distorção. Na aba
  e nos favoritos, o espaço restante fica transparente. No atalho da tela inicial, o espaço
  restante e as áreas transparentes MUST ser preenchidos com a cor de fundo do tema da página,
  porque o iPhone pinta de preto as áreas transparentes desse atalho.
- **FR-006**: Sem ícone cadastrado, a página MUST funcionar normalmente e sem erro, sem declarar
  ícone próprio (o navegador usa o padrão dele, como hoje). Remover o ícone pelo painel MUST
  voltar a esse estado.
- **FR-007**: Arquivos em formato não aceito ou acima do limite de tamanho das imagens MUST ser
  recusados com mensagem em português, como já acontece com as outras imagens do painel.

**Título da página**

- **FR-008**: A seção **Textos e contatos** MUST ter um campo opcional "Título da página", de uma
  linha, com até 60 caracteres.
- **FR-009**: Com o título preenchido, a página pública MUST exibi-lo na aba do navegador, no
  histórico, nos favoritos e como nome sugerido do atalho na tela inicial.
- **FR-010**: Com o título vazio (ou só com espaços), a página MUST usar o título atual,
  "Frigobar · {nome do hotel}". O comportamento de quem não preencher o campo não muda.
- **FR-011**: O título MUST ser exibido exatamente como digitado, sem os espaços das pontas,
  inclusive com caracteres especiais (`&`, `<`, `>`, aspas, acentos, emoji).

**Comum aos dois**

- **FR-012**: Ícone e título MUST estar na página já no primeiro carregamento, inclusive com o
  JavaScript desativado e para leitores que só olham o HTML (ex.: buscadores).
- **FR-013**: Os dois campos MUST seguir o fluxo de edição que já existe: rascunho, publicação,
  registro no histórico e possibilidade de desfazer.
- **FR-014**: Ícone e título MUST funcionar tanto no endereço `sura-team.github.io/frigobar/`
  quanto no subdomínio próprio `menu.andradehoteis.com.br`, alternando só pela configuração de
  endereço que já existe.
- **FR-015**: O painel de edição (`/admin/`) MUST manter o título e o ícone dele. Os campos desta
  feature valem só para a página pública.

### Entidades principais

- **Configuração do site** (conteúdo de **Textos e contatos**, já existente): ganha dois campos
  opcionais.
  - **Ícone da página**: imagem enviada pelo administrador, nos mesmos formatos do logotipo.
    Ausente significa sem ícone próprio.
  - **Título da página**: texto de uma linha, até 60 caracteres. Ausente ou vazio significa
    "Frigobar · {nome do hotel}".

## Critérios de sucesso *(obrigatório)*

### Resultados mensuráveis

- **SC-001**: Um administrador sem conhecimento técnico troca o ícone e o título pelo painel e
  publica em menos de 3 minutos, sem ajuda.
- **SC-002**: Depois de publicado, o ícone e o título configurados aparecem em 100% das
  verificações num navegador sem cache, no Chrome (Android e computador) e no Safari (iPhone).
- **SC-003**: Imagens quadradas e não quadradas (retrato e paisagem) aparecem sem distorção e sem
  corte em 100% dos casos testados.
- **SC-004**: Com os dois campos vazios, a página publicada fica igual à de hoje: título "Frigobar
  · {nome do hotel}" e nenhum ícone declarado.
- **SC-005**: As metas de desempenho da página seguem atendidas com um ícone cadastrado: LCP
  abaixo de 2,5 s em 4G e Lighthouse Performance ≥ 90 no celular.

## Premissas

- A pessoa que edita já tem acesso ao painel (feature 001). Nenhuma permissão nova é criada.
- O hotel fornece a imagem do ícone (ex.: o mesmo ícone do site `andradehoteis.com.br`). Esta
  feature não cria nem redesenha o ícone.
- Sem ícone cadastrado, a página não usa o logotipo como ícone automaticamente: logotipos
  costumam ser horizontais e ficam ilegíveis em 16–32 px. O hotel escolhe o ícone
  explicitamente.
- O ícone não passa pela checagem automática de contraste das cores do tema: é uma imagem
  escolhida pelo hotel, e a orientação do campo (FR-002) cobre o risco do modo escuro.
- A troca de ícone pode levar algum tempo para aparecer para quem já visitou a página, por causa
  do cache do navegador. Isso é aceito: o hóspede típico abre a página pela primeira vez no
  quarto.
- A descrição da página (texto que buscadores mostram abaixo do título) e a cor da barra do
  navegador continuam como estão. Prévia de link em aplicativos de mensagem (imagem e título ao
  compartilhar o endereço) fica fora do escopo.
- A pré-visualização do painel não precisa mostrar o ícone nem o título da aba. Ela mostra só o
  conteúdo da página.
- A configuração do subdomínio `menu.andradehoteis.com.br` (DNS na KingHost, domínio no GitHub
  Pages, endereço base) é uma tarefa de operação separada e não faz parte desta feature. Esta
  feature só precisa funcionar nos dois endereços (FR-014).
