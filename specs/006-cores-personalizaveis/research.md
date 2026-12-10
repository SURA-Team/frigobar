# Pesquisa (Fase 0): Cores personalizáveis com aviso de contraste

## R1. Onde guardar os campos novos

- **Decisão**: chaves opcionais dentro de `tema.cores`: `botao`, `textoBotao`, `etiqueta`,
  `textoEtiqueta`, `etiquetaEspecial`, `textoEtiquetaEspecial`, `veu`, `textoCabecalho` (cores
  `#RRGGBB` ou vazio) e `intensidadeVeu` (inteiro 0–100).
- **Por quê**: o widget de paleta já edita o objeto `cores` inteiro; campos planos evitam um
  objeto novo no painel e no schema, e o tema antigo continua válido sem migração.
- **Alternativas**: objeto `tema.elementos` (mais um nível no painel e na validação, sem ganho);
  `intensidadeVeu` fora de `cores` (dois lugares para editar o cabeçalho).

## R2. "Automático" para cor de texto

- **Decisão**: texto vazio ou ausente = Automático (preto ou branco, o de maior contraste, como
  `melhorTextoSobre` faz hoje). Uma cor `#RRGGBB` = escolha do administrador.
- **Por quê**: segue o padrão dos campos opcionais do projeto (vazio = não preenchido); não precisa
  de um terceiro valor especial.
- **Alternativas**: enum `auto|branco|preto` como na seção da 005 (limita às duas cores; o pedido é
  personalizar livremente).

## R3. Padrões quando o campo está vazio (FR-007, FR-009)

| Campo                   | Vazio usa                     |
| ----------------------- | ----------------------------- |
| `botao`                 | `principal`                   |
| `etiqueta`              | `destaque`                    |
| `etiquetaEspecial`      | `principal`                   |
| `veu`                   | `principal`                   |
| `intensidadeVeu`        | 88                            |
| textos (`texto*`)       | automático sobre o fundo dele |

Com tudo vazio, as variáveis CSS resultantes são as mesmas de hoje, logo a página fica idêntica.

## R4. Contraste vira aviso (FR-001 a FR-004)

- **Decisão**:
  - `verificarContrasteTema` passa a verificar 7 pares: texto/fundo (4,5), principal/fundo (3),
    texto do botão/botão (4,5), texto da etiqueta/etiqueta (4,5), texto da etiqueta
    especial/etiqueta especial (4,5), texto do cabeçalho/véu (4,5) e cor do botão/fundo (3, para
    o botão ser percebido).
  - O widget de paleta só recusa formato inválido.
  - O build registra avisos no log e não falha.
  - A pré-visualização mostra o bloco amarelo da 005 com os avisos do tema e das seções.
- **Texto do cabeçalho**: medido contra a cor do véu. Com intensidade baixa, a foto pesa mais e o
  contraste real varia; o aviso usa a cor do véu como aproximação e a dica fala disso.
- **Alternativas**: manter o bloqueio com uma caixa "ignorar aviso" (o pedido é não bloquear);
  medir contra a foto (exige analisar a imagem no build; fora de escopo).

## R5. Seções sem cor própria

- **Decisão**: `resolverCoresSecao` usa `botao` (e não mais `principal`) como cor padrão da seção,
  e o texto do botão como texto sobre ela quando a seção está em Automático e o tema definiu
  `textoBotao`.
- **Por quê**: o chip ativo e a pílula são "botões" da página; quem personaliza os botões espera
  vê-los iguais nas seções sem cor própria (caso de borda da spec).

## R6. Interface do widget de paleta

- **Decisão**: duas partes: "Cores principais" (as 5 de hoje) e "Botões, etiquetas e cabeçalho"
  (os campos novos). Cada texto tem um seletor "Automático / Escolher cor". A intensidade usa
  um controle deslizante com o número ao lado. As amostras passam a usar as cores resolvidas. A
  lista de verificação mostra ✓ (verde) ou ⚠ (âmbar) e a frase "abaixo do mínimo de leitura".
- **Alternativas**: um widget por campo (mais complexo, perderia as amostras juntas).

## R7. Testes e acessibilidade automática

- **Decisão**: as fixtures de teste continuam no AA, então o axe segue sem violações. Testes novos
  verificam: tema com campos vazios gera as mesmas variáveis de antes, cada campo novo vai para a
  variável certa, avisos em vez de erros (widget, preview, build).
