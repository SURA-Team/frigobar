/**
 * Negrito nas informações gerais (feature 005, research R8): só `**texto**` é interpretado, numa
 * mesma linha. O resultado vira texto e `<strong>` no componente, nunca HTML. `**` sem par fica
 * como digitado.
 */
export interface ParteTexto {
  texto: string;
  negrito: boolean;
}

const NEGRITO = /\*\*([^*\n]+?)\*\*/g;

export function partesComNegrito(texto: string): ParteTexto[] {
  const partes: ParteTexto[] = [];
  let inicio = 0;
  for (const encontrado of texto.matchAll(NEGRITO)) {
    const posicao = encontrado.index;
    if (posicao > inicio) partes.push({ texto: texto.slice(inicio, posicao), negrito: false });
    partes.push({ texto: encontrado[1]!, negrito: true });
    inicio = posicao + encontrado[0].length;
  }
  if (inicio < texto.length) partes.push({ texto: texto.slice(inicio), negrito: false });
  return partes;
}
