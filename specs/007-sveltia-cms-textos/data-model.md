# Modelo de dados (Fase 1): Painel no Sveltia CMS e todos os textos editáveis

Este documento lista as mudanças nos arquivos de `content/`. O formato completo fica em
[contracts/content-files.md](contracts/content-files.md). Regras gerais:

- Campos opcionais vazios (`""`, só espaços ou `null`) significam "não preenchido".
- Textos são aparados nas pontas.

## site.json

### `textos` (novo, objeto opcional)

Cada campo é opcional. Vazio = o padrão da coluna "Padrão", que é o texto de hoje.

| Campo                  | Grupo no painel   | Padrão (texto de hoje)                                                             | Máx. | Marcador obrigatório |
| ---------------------- | ----------------- | ---------------------------------------------------------------------------------- | ---- | -------------------- |
| `rotuloBusca`          | Busca             | Buscar itens                                                                       | 40   | –                    |
| `dicaBusca`            | Busca             | Buscar itens ou categorias                                                         | 60   | –                    |
| `limparBusca`          | Busca             | Limpar busca                                                                       | 30   | –                    |
| `verTodas`             | Busca             | Ver todas as categorias                                                            | 40   | –                    |
| `contagemUm`           | Busca             | 1 item encontrado                                                                  | 40   | –                    |
| `contagemVarios`       | Busca             | {n} itens encontrados                                                              | 40   | `{n}`                |
| `semResultado`         | Busca             | Nenhum item encontrado para “{termo}”. Confira a grafia ou veja todas as categorias. | 160  | `{termo}`            |
| `rotuloCategorias`     | Barra de categorias | Categorias (nome acessível da barra)                                             | 30   | –                    |
| `catalogoVazio`        | Catálogo          | No momento não há itens disponíveis. Fale com a recepção.                          | 160  | –                    |
| `quantidadeUm`         | Catálogo          | 1 item                                                                             | 20   | –                    |
| `quantidadeVarios`     | Catálogo          | {n} itens                                                                          | 20   | `{n}`                |
| `verTodos`             | Catálogo          | Ver os {n} itens                                                                   | 30   | `{n}`                |
| `verTodosAcessivel`    | Catálogo          | Ver os {n} itens de {categoria}                                                    | 60   | `{n}` e `{categoria}` |
| `precoCortesia`        | Catálogo          | Cortesia                                                                           | 20   | –                    |
| `rotuloEtiquetas`      | Detalhe do item   | Etiquetas (nome acessível da lista)                                                | 30   | –                    |
| `rotuloDisponibilidade`| Detalhe do item   | Disponibilidade                                                                    | 30   | –                    |
| `tituloAviso`          | Detalhe do item   | *(vazio: aviso de pagamento sem título)*                                           | 40   | –                    |
| `fechar`               | Detalhe do item   | Fechar                                                                             | 20   | –                    |
| `tituloInformacoes`    | Informações       | Informações                                                                        | 40   | –                    |
| `tituloContatos`       | Contatos          | Fale com a recepção                                                                | 40   | –                    |
| `botaoWhatsapp`        | Contatos          | Conversar no WhatsApp                                                              | 40   | –                    |
| `botaoTelefone`        | Contatos          | Ligar para a recepção                                                              | 40   | –                    |
| `botaoEmail`           | Contatos          | Enviar e-mail                                                                      | 40   | –                    |
| `textoRamal`           | Contatos          | Do telefone do quarto, disque o ramal {ramal}                                      | 80   | `{ramal}`            |
| `etiquetas`            | Etiquetas         | objeto com uma chave por etiqueta (11). Ex.: `cafeina`: "Contém cafeína"           | 24   | –                    |

Regras:

- **Marcador obrigatório faltando**: erro em português que mostra o padrão como exemplo. Ex.:
  "Inclua {n} onde entra o número, ex.: {n} itens encontrados".
- **Marcadores**: `{n}`, `{termo}`, `{categoria}` e `{ramal}`. No ramal, o número sai em negrito,
  como hoje. Um marcador que o campo não usa aparece como texto comum. O painel avisa pela dica do
  campo, sem bloquear.
- **Padrões**: ficam em `src/content/textosPadrao.ts`. O schema devolve o objeto **completo**,
  com tudo resolvido, e por isso a página nunca recebe campo vazio.
- **Fora do painel**: o aviso de álcool continua em `src/icons/tags.ts`.

### `textosSecoes` (novo, lista opcional, até 10)

| Campo       | Tipo                       | Regra                                                   |
| ----------- | -------------------------- | ------------------------------------------------------- |
| `secao`     | id de seção (relação)      | obrigatório; id órfão é aceito e ignorado               |
| `titulo`    | texto opcional             | até 60 (antes `secoes[].titulo`)                        |
| `descricao` | texto opcional             | até 200 (antes `secoes[].descricao`)                    |
| `destaque`  | texto opcional             | até 24 (antes `secoes[].destaque`)                      |

- **Duplicidade**: dois itens com a mesma `secao` dão erro ("Esta seção já tem textos").
- **No build e na pré-visualização**: `aplicarTextosSecoes` copia os campos para a seção de mesmo
  `id`.

## catalog.json

### `avisos` (novo, lista opcional, até 20): avisos-padrão do aviso de pagamento

| Campo    | Tipo                     | Regra                                                         |
| -------- | ------------------------ | ------------------------------------------------------------- |
| `id`     | identificador (widget)   | `PADROES.idSelo`; único                                        |
| `nome`   | texto                    | obrigatório, até 40, único sem acento/caixa; só no painel      |
| `titulo` | texto opcional           | até 40; exibido no topo da caixa                               |
| `texto`  | texto                    | obrigatório, até 300 (FR: aviso-padrão vazio não salva)        |

### `aviso` em seção e item (novo no item; muda na seção)

```text
aviso ausente                       → item: usa a seção | seção: sem aviso
aviso = { padrao: "<id>" }          → aviso-padrão (órfão → próximo nível)
aviso = { titulo?: "...", texto }   → texto próprio (texto obrigatório, até 300; título até 40)
aviso = "texto"  (formato antigo)   → só na seção: lido como { texto: "texto" }
```

- **Exclusivo**: o objeto não aceita `padrao` junto com `texto` (erro "Escolha aviso-padrão ou
  texto próprio").
- **Resolução** (`resolverAviso`): item → seção → nenhum.
  - Título exibido: o `titulo` do texto em uso, senão `textos.tituloAviso`.
  - Texto vazio no fim: a caixa não aparece.

### `secoes[]`: campos removidos

`titulo`, `descricao` e `destaque` saem e vão para `site.textosSecoes`. Se aparecerem, o erro diz:
"O título/descrição/pílula da faixa agora fica em Textos → Seções."

### `categorias[]`: campo novo

| Campo          | Tipo                               | Regra                                                      |
| -------------- | ---------------------------------- | ---------------------------------------------------------- |
| `iconeArquivo` | caminho `uploads/*.svg` ou `*.png` | opcional, até 200 KB; substitui `icone` quando o arquivo existe |

- **Arquivo ausente ou maior que 200 KB no build**: o build só avisa, e a categoria usa `icone`.
- **Extensão diferente de `.svg`/`.png`**: erro de schema (o painel já recusa no envio).
- `icone`, da lista, continua obrigatório e serve de reserva.

## Caminhos de mídia

`caminhoMidia` passa a aceitar `/uploads/...` e normaliza para `uploads/...`. É uma salvaguarda,
caso o Sveltia grave com barra no início (R0, item 4). O base path continua configurável.

## Migração feita no PR (R5)

| Antes                                    | Depois                                                       |
| ---------------------------------------- | ------------------------------------------------------------ |
| `secoes[frigobar].destaque`              | `site.textosSecoes[{secao: frigobar}].destaque`              |
| `secoes[mix24].titulo` / `.descricao`    | `site.textosSecoes[{secao: mix24}].titulo` / `.descricao`    |
| `secoes[frigobar].aviso` (texto)         | `avisos[{nome: "Pago na recepção"}]` + `secoes[frigobar].aviso = {padrao}` |
| `secoes[mix24].aviso` (texto)            | `avisos[{nome: "Autoatendimento"}]` + `secoes[mix24].aviso = {padrao}`     |

A página gerada depois da migração tem que ser idêntica à de antes (SC-004). Um teste compara o
HTML das fixtures antes e depois. A cópia migrada usada nessa comparação fica congelada em
`tests/fixtures/equivalencia-007/`, para os casos novos das fixtures comuns não mudarem o
resultado. O `content/` real é conferido à mão: build da `main` e da branch, mesmo
`dist/index.html` (registrado em `validacao.md`).

## Tipos derivados (para os componentes)

- `Site['textos']`: objeto completo, todo resolvido (todos os campos são `string`).
- `SecaoExibida`: continua com `titulo`, `descricao` e `destaque`, vindos de `textosSecoes`.
- `ItemComSlug.avisoExibido?: { titulo?: string; texto: string }`, resolvido em `atribuirSlugs`.
- `CategoriaComSlug.iconeArquivo?: { caminho: string; tipo: 'svg' | 'png' }`.
