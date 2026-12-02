# Contrato: interface pública da barra de categorias e da busca

**Feature**: [../spec.md](../spec.md) | **Modelo**: [../data-model.md](../data-model.md)

Este contrato fixa o que o hóspede (e os testes) veem e usam. É a referência dos testes unitários
e e2e. Arquivos de conteúdo e URLs não mudam: os contratos `content-files.md` e `public-urls.md`
da 001 continuam valendo sem alteração.

## 1. Estrutura e nomes acessíveis

| Elemento | Papel / nome acessível | Quando existe |
|---|---|---|
| Topo fixo (`.barra-topo`) | contêiner sem papel próprio, com `data-busca-aberta` | Sempre que houver ≥ 1 item visível |
| Formulário de busca | `role="search"`, nome "Buscar itens" | Idem |
| Campo | `searchbox`, rótulo "Buscar itens", dica "Buscar itens ou categorias" | Idem; em tela estreita, só visível com a busca aberta |
| Lupa | `button` "Buscar itens" | Só em tela estreita com a busca fechada |
| Voltar | `button` "Fechar busca" | Só em tela estreita com a busca aberta |
| Limpar | `button` "Limpar busca" | Só com texto no campo |
| Barra de atalhos | `navigation` "Categorias" (nome atual, mantido), com `data-antes`, `data-depois` e `data-arrastando` (`'true'`/`'false'`) no próprio `<nav>` | Catálogo com > 1 categoria exibida (regra da 001) |
| Setas | `button` "Categorias anteriores" / "Próximas categorias", `tabIndex=-1` | Ponteiro principal fino com hover, e conteúdo escondido naquele lado |
| Contagem | texto visível "1 item encontrado" / "N itens encontrados" | Busca ativa com resultado |
| Anúncio | região `role="status"` (`aria-live="polite"`) com a mesma frase ou a de sem resultado | Atualizada 700 ms depois da última tecla |
| Sem resultado | "Nenhum item encontrado para “{termo}”. Confira a grafia ou veja todas as categorias." + `button` "Ver todas as categorias" | Busca ativa sem resultado |

Os textos acima ficam em `src/components/textos.ts` (R12). Áreas de toque de lupa, voltar, limpar
e setas: ≥ 44×44 px. Fonte do campo: ≥ 16 px.

## 2. Correspondência da busca

Um item aparece quando **cada palavra** da consulta é trecho do texto do item (nome, descrição,
rótulos das etiquetas e nome da categoria), depois da normalização do
[data-model](../data-model.md#índice-de-busca-derivado-em-memória). Exemplos obrigatórios nos
testes (fixtures de `tests/fixtures/content`):

| Consulta | Resultado esperado |
|---|---|
| `agua`, `Água`, `ÁGUA`, `  agua  ` | Os mesmos itens: "Água mineral sem gás 500 ml" e "Água com gás 500 ml" |
| `com gas` | Só "Água com gás 500 ml" (as duas palavras precisam estar no mesmo item) |
| `acucar`, `açúcar` | Os mesmos itens: "Refrigerante lata 350 ml" e "Água com gás 500 ml" (etiqueta "Zero açúcar") e "Chocolate 70% cacau 80 g" (descrição) |
| `refri` | "Refrigerante lata 350 ml" |
| `snack` | Os 2 itens de "Snacks" (nome da categoria) |
| `late` | Os 3 itens de "Chocolates" (trecho no meio da palavra, no nome da categoria) |
| `castanha` | "Mix de castanhas 50 g" (Snacks) e "Chocolate 70% cacau 80 g" (Chocolates), cada um sob sua categoria |
| `zero refri` | "Refrigerante lata 350 ml" (palavras em campos diferentes, ordem livre) |
| `cerveja` | "Cerveja long neck" (e a etiqueta "Alcoólico" continua no card) |
| `suco` | Nenhum resultado: "Suco de uva integral" está oculto |
| `   ` (só espaços) | Busca inativa: catálogo completo, sem contagem |
| `xyz` | Mensagem sem resultado com o termo "xyz" |

Preço e selo nunca fazem um item aparecer.

## 3. Teclado e gestos

| Ação | Efeito |
|---|---|
| Digitar | Resultados atualizados a cada tecla, sem envio. A página rola até o início do catálogo se ele estiver acima do topo fixo (R9) |
| Enter | Não envia nem navega; tira o foco do campo (fecha o teclado no celular) |
| Esc com texto | Limpa a busca; o foco fica no campo |
| Esc com campo vazio (tela estreita) | Fecha a busca; o foco vai para a lupa |
| ✕ Limpar | Limpa; o foco fica no campo |
| Voltar (tela estreita) | Limpa e fecha; o foco vai para a lupa |
| "Ver todas as categorias" | Limpa; o foco vai para o campo |
| Tab nos atalhos | O atalho focado fica inteiro na barra, fora da área das setas |
| Clique numa seta | Rola cerca de uma largura visível menos 96 px; sem animação com movimento reduzido |
| Arrastar (mouse, ≥ 6 px) | Barra acompanha o cursor; o clique que encerra o arrasto é cancelado |
| Clique (< 6 px de movimento) | Abre a categoria como hoje (`#cat/<slug>`, `replaceState`) |
| Deslizar com o dedo | Rolagem nativa, como hoje |
| Roda vertical do mouse sobre a barra | Rola a página (sem mudança) |

## 4. Barra de categorias e resultados

- Sem busca: a barra lista todas as categorias exibidas (como hoje).
- Com busca e barra presente: a barra lista só as categorias com resultado, na ordem do catálogo.
  Pode ficar com uma ou nenhuma. A presença da barra não muda enquanto se digita.
- Seções de categoria e cards mantêm ids e slugs: `#cat/<slug>`, `#item/<slug>` e a devolução de
  foco ao fechar o detalhe funcionam igual com a busca ativa.
- Informações gerais, contatos e rodapé continuam no fim da página durante a busca.
- O termo nunca aparece na URL; recarregar a página zera a busca.

## 5. Indicadores visuais da barra

| Estado | `data-antes` | `data-depois` | Seta esquerda* | Seta direita* | Esmaecimento |
|---|---|---|---|---|---|
| Tudo cabe | false | false | — | — | nenhum |
| No início, com mais à direita | false | true | — | visível | borda direita |
| No meio | true | true | visível | visível | as duas bordas |
| No fim | true | false | visível | — | borda esquerda |

\* Só sob `(hover: hover) and (pointer: fine)`. Em telas de toque, nenhuma seta em nenhum
estado; o esmaecimento vale para todos.
