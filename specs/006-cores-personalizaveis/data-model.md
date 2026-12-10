# Modelo de dados (Fase 1): Cores personalizáveis

## Tema — `content/theme.json` → `cores`

Campos atuais (obrigatórios, `#RRGGBB`): `principal`, `secundaria`, `fundo`, `texto`, `destaque`.

Campos novos (todos opcionais; vazio ou ausente = padrão da tabela):

| Campo                   | Tipo              | Padrão (vazio)            | Onde aparece                                                        |
| ----------------------- | ----------------- | ------------------------- | ------------------------------------------------------------------- |
| `botao`                 | `#RRGGBB`         | `principal`               | botões, chip ativo e pílula de seções sem cor própria               |
| `textoBotao`            | `#RRGGBB`         | automático sobre `botao`  | texto desses elementos                                              |
| `etiqueta`              | `#RRGGBB`         | `destaque`                | fundo das etiquetas comuns                                          |
| `textoEtiqueta`         | `#RRGGBB`         | automático                | texto das etiquetas comuns                                          |
| `etiquetaEspecial`      | `#RRGGBB`         | `principal`               | fundo de "Novo" e "Festivo"                                         |
| `textoEtiquetaEspecial` | `#RRGGBB`         | automático                | texto de "Novo" e "Festivo"                                         |
| `veu`                   | `#RRGGBB`         | `principal`               | véu sobre a foto de capa (e fundo do cabeçalho sem foto)            |
| `intensidadeVeu`        | inteiro 0–100     | 88                        | opacidade do véu, em %                                              |
| `textoCabecalho`        | `#RRGGBB`         | automático sobre `veu`    | nome do hotel e boas-vindas                                         |

Regras:

- Formato inválido de cor é erro (impede salvar e falha o build), como hoje.
- Contraste abaixo do mínimo **nunca** é erro: vira aviso (painel e log do build).

## Cores resolvidas (derivadas, não armazenadas)

`resolverCoresTema(cores)` devolve todas as cores acima já preenchidas (com padrões e automáticos).
`temaParaVariaveisCss` publica:

| Variável CSS                    | Valor                    |
| ------------------------------- | ------------------------ |
| `--cor-botao`                   | `botao`                  |
| `--cor-sobre-botao`             | `textoBotao` resolvido   |
| `--cor-etiqueta`                | `etiqueta`               |
| `--cor-sobre-etiqueta`          | `textoEtiqueta` resolvido |
| `--cor-etiqueta-especial`       | `etiquetaEspecial`       |
| `--cor-sobre-etiqueta-especial` | `textoEtiquetaEspecial` resolvido |
| `--cor-veu`                     | `veu`                    |
| `--intensidade-veu`             | `intensidadeVeu` + `%`   |
| `--cor-texto-cabecalho`         | `textoCabecalho` resolvido |

As variáveis atuais (`--cor-principal`, `--cor-sobre-principal`, `--cor-destaque`,
`--cor-sobre-destaque` etc.) continuam publicadas.

## Aviso de contraste (derivado)

| Campo      | Descrição                                                   |
| ---------- | ----------------------------------------------------------- |
| `regra`    | identificador do par (ex.: `sobre-botao`)                   |
| `descricao`| nome em português (ex.: "Texto dos botões sobre a cor dos botões") |
| `razao`    | contraste atual                                             |
| `minimo`   | 4,5 (texto) ou 3 (títulos grandes e elementos gráficos)     |

Seções (feature 005): `avisosContrasteSecoes` continua igual e entra no mesmo bloco de avisos.
