/**
 * Texto de sistema da página pública (constituição v1.0.1, Princípio III): rótulos de interface
 * e mensagens de estado que descrevem o funcionamento da página, não o hotel. Ficam todos aqui,
 * nunca espalhados nos componentes, para que um dia possam virar campos do painel trocando só
 * este arquivo. O aviso legal de álcool fica em `src/icons/tags.ts`, junto das etiquetas.
 */

/** Catálogo sem nenhum item visível (feature 001). */
export const CATALOGO_VAZIO = 'No momento não há itens disponíveis. Fale com a recepção.';

/** Rótulo do campo, nome do formulário de busca e da lupa (feature 004). */
export const ROTULO_BUSCA = 'Buscar itens';
export const DICA_BUSCA = 'Buscar itens ou categorias';
export const LIMPAR_BUSCA = 'Limpar busca';
export const VER_TODAS = 'Ver todas as categorias';

/** Setas da barra de categorias (feature 004). */

export function textoContagem(n: number): string {
  return n === 1 ? '1 item encontrado' : `${n} itens encontrados`;
}

/** `termo` como o hóspede digitou, sem as pontas em branco. */
export function textoSemResultado(termo: string): string {
  return `Nenhum item encontrado para “${termo}”. Confira a grafia ou veja todas as categorias.`;
}

/** Título do bloco final (feature 005; antes ficava no componente). */
export const TITULO_INFORMACOES = 'Informações';

/** Detalhe do item (feature 005). */
export const ROTULO_DISPONIBILIDADE = 'Disponibilidade';
export const FECHAR = 'Fechar';

/** Contagem ao lado do título da categoria em grade (feature 005). */
export function textoQuantidade(n: number): string {
  return n === 1 ? '1 item' : `${n} itens`;
}

/** Botão que revela os itens além dos primeiros da grade (feature 005). */
export function textoVerTodos(n: number): string {
  return `Ver os ${n} itens`;
}

/** Nome acessível do botão: com a categoria, para distinguir os vários "Ver os N itens". */
export function textoVerTodosDe(n: number, categoria: string): string {
  return `${textoVerTodos(n)} de ${categoria}`;
}
