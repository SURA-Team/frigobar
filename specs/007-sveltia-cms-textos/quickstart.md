# Quickstart: validar a feature 007

## Pré-requisitos

- `npm ci`. No Windows, rode o Vitest a partir de `C:\...` (drive em maiúscula).
- No GitHub: *Settings → General → Allow auto-merge* ligado (o Sveltia publica por auto-merge
  quando o check `ci` ainda está rodando).
- **Passo 0, antes do merge**: no painel antigo, publique ou descarte todos os rascunhos (PRs
  `cms/...` abertos). O schema novo recusa o formato antigo das seções (research R5).

## Gate R0 (T022, antes do merge; login real necessário)

Com o painel da feature funcionando e `publish_mode: editorial_workflow`, rode o painel local com
login GitHub (`VITE_CMS_AUTH_URL` definido e `localhost` liberado temporariamente no
`ALLOWED_DOMAINS` do Worker):

1. Entrar com o GitHub pelo Worker `sveltia-cms-auth` atual.
2. Alterar o preço de um item e salvar. Esperado: branch `cms/catalogo/catalogo` e um PR em
   rascunho.
3. Conferir o CI do PR. Esperado: o caminho rápido ("somente_conteudo=true") termina verde.
4. Publicar no painel. Esperado: o PR é mesclado (por auto-merge, se o `ci` ainda estiver
   rodando) e a branch é apagada.
5. Enviar uma imagem qualquer. Esperado: o JSON grava `uploads/...`, sem barra no início.
6. Informativo: com um campo extra no `catalog.json` que a configuração não declara, salvar e
   conferir se ele continua no arquivo.
7. Entrar com uma conta sem acesso ao repositório. Esperado: não consegue salvar.

Registre o resultado em `validacao.md`. Se o passo 2 ou o 4 falhar, use `publish_mode: simple`
no painel publicado (exceção da FR-004) e peça ao responsável pelo repositório para liberar
("bypass") a regra da `main` só para as contas de quem edita pelo painel. Sem a liberação, o
salvar direto é recusado.

## Verificações automáticas

```powershell
npm run lint; npm run typecheck; npm test; npm run build; npm run size; npm run test:e2e
```

Esperado:

- Tudo passa.
- O JS da página pública fica ≤ 100 KB gzip.
- O teste de equivalência compara o HTML das fixtures antes e depois da migração (cópia congelada
  em `tests/fixtures/equivalencia-007/`) e não aponta diferença (SC-004).
- Conteúdo real: `npm run build` na `main` e na branch dão o mesmo `dist/index.html`.

## Cenários manuais (painel local: `npm run cms:local`, Chrome ou Edge)

Abra `http://localhost:5173/admin/` → "Trabalhar com repositório local" → pasta do projeto.

| #   | História | Passos | Esperado |
| --- | ------- | ------ | -------- |
| C1  | US1 | Abrir o painel | Em português (navegador em pt-BR), com o logotipo e o nome do hotel no topo; as 3 coleções aparecem; o botão "Gerar QR code" aparece, não cobre nenhum controle e abre `qrcode.html` |
| C2  | US1 | Abrir cada coleção | Pré-visualização igual à página; paleta, ícone, selo, seção e identificador funcionam; o selo criado no rascunho aparece no item antes de salvar |
| C3  | US1 | Tema com texto `#999999` | Aviso amarelo de contraste, salvar permitido (como na 006) |
| C4  | US2 | Textos → Textos das seções → MIX 24 → trocar o título | A faixa da pré-visualização muda (SC-002: até 2 min, sem ajuda) |
| C5  | US2 | Textos da página: `contagemVarios` = "achamos {n}"; depois apagar o `{n}` | Na busca, "achamos 3"; sem `{n}`, o painel não salva e mostra o exemplo |
| C6  | US2 | Apagar `rotuloBusca` | A página usa "Buscar itens" |
| C7  | US2 | Etiqueta `cafeina` = "Com cafeína" | Card, detalhe e busca ("com cafeína" encontra o item) |
| C8  | US3 | Catálogo → Avisos de pagamento: os dois padrões existem; item do Frigobar → aviso "Autoatendimento" | O detalhe do item mostra o texto de autoatendimento; os outros itens do Frigobar continuam com "consulte a recepção" |
| C9  | US3 | Criar aviso novo no rascunho e escolher num item sem salvar | O aviso aparece na lista do item (SC-003: até 3 interações) |
| C10 | US3 | Dar título ao aviso "Autoatendimento" | A caixa mostra o título; os avisos sem título ficam como hoje |
| C11 | US3 | Excluir um aviso em uso e gerar o build | O build passa; os itens caem no aviso da seção |
| C12 | US4 | Identidade visual → Fonte própria → enviar um WOFF2 de até 2 MB | A amostra e a pré-visualização na fonte; depois do build, a página usa a fonte |
| C13 | US4 | Enviar um `.zip` ou um arquivo de mais de 2 MB | O painel explica e não salva |
| C14 | US5 | Categoria → Ícone próprio → SVG de uma cor; depois um PNG | O SVG com a cor da seção, o PNG com as cores dele, os dois no tamanho dos ícones da lista |
| C15 | US1 | Painel no celular (360 px) | Editar um item e salvar sem rolagem horizontal |
| C16 | US1 | `/admin/` no Firefox ou Safari, em `localhost` | Mensagem dizendo que a edição local funciona no Chrome, Edge ou Brave |

## Depois do deploy

Abrir a página publicada no celular e conferir C4, C8, C12 e C14 no ar. Registre em
`validacao.md`.
