/**
 * Funções puras dos textos editáveis (feature 007): troca de marcadores e textos das faixas das
 * seções, que ficam em Textos (`site.textosSecoes`) e são aplicados às seções do catálogo.
 */
import type { Marcador, TextosPagina } from './textosPadrao';

export type ValoresMarcadores = Partial<Record<Marcador, string | number>>;

const MARCADOR = /\{(n|termo|categoria|ramal)\}/g;

/**
 * Troca `{n}`, `{termo}`, `{categoria}` e `{ramal}` pelos valores dados. Marcador sem valor (ou
 * desconhecido, ex.: `{nome}`) fica como texto comum.
 */
export function preencher(modelo: string, valores: ValoresMarcadores): string {
  return modelo.replace(MARCADOR, (trecho, chave: Marcador) => {
    const valor = valores[chave];
    return valor === undefined ? trecho : String(valor);
  });
}

export interface ParteTexto {
  texto: string;
  /** Esta parte é o valor de um marcador (ex.: o ramal, exibido em negrito). */
  marcador: boolean;
}

/**
 * Divide o modelo em partes, separando cada ocorrência de `{marcador}` (trocada pelo valor), para
 * o componente destacar o valor sem montar HTML. Os outros marcadores são preenchidos com
 * `outros`.
 */
export function partesComMarcador(
  modelo: string,
  marcador: Marcador,
  valor: string,
  outros: ValoresMarcadores = {},
): ParteTexto[] {
  const pedacos = modelo.split(`{${marcador}}`);
  return pedacos.flatMap((pedaco, indice) => {
    const partes: ParteTexto[] = [];
    const texto = preencher(pedaco, outros);
    if (texto) partes.push({ texto, marcador: false });
    if (indice < pedacos.length - 1) partes.push({ texto: valor, marcador: true });
    return partes;
  });
}

/** Textos da faixa de uma seção, editados em Textos → Textos das seções. */
export interface TextosFaixa {
  titulo?: string;
  descricao?: string;
  destaque?: string;
}

export interface TextosDaSecao extends TextosFaixa {
  secao: string;
}

/**
 * Copia título, descrição e pílula de `textosSecoes` para a seção de mesmo `id`. Textos de uma
 * seção que não existe mais são ignorados; seção sem textos fica sem eles.
 */
export function aplicarTextosSecoes<S extends { id: string }>(
  secoes: readonly S[],
  textosSecoes: readonly TextosDaSecao[] = [],
): (S & TextosFaixa)[] {
  const porSecao = new Map(textosSecoes.map((t) => [t.secao, t] as const));
  return secoes.map((secao) => {
    const textos = porSecao.get(secao.id);
    if (!textos) return secao;
    return {
      ...secao,
      ...(textos.titulo ? { titulo: textos.titulo } : {}),
      ...(textos.descricao ? { descricao: textos.descricao } : {}),
      ...(textos.destaque ? { destaque: textos.destaque } : {}),
    };
  });
}

/**
 * Frases com número ou termo, montadas a partir dos textos da página (feature 007). Um item usa
 * o texto "Um"; dois ou mais, o texto com `{n}`.
 */
export function textoContagem(textos: TextosPagina, n: number): string {
  return n === 1 ? textos.contagemUm : preencher(textos.contagemVarios, { n });
}

/** `termo` como o hóspede digitou, sem as pontas em branco. */
export function textoSemResultado(textos: TextosPagina, termo: string): string {
  return preencher(textos.semResultado, { termo });
}

export function textoQuantidade(textos: TextosPagina, n: number): string {
  return n === 1 ? textos.quantidadeUm : preencher(textos.quantidadeVarios, { n });
}

export function textoVerTodos(textos: TextosPagina, n: number): string {
  return preencher(textos.verTodos, { n });
}

/** Nome acessível do botão: com a categoria, para distinguir os vários "Ver os N itens". */
export function textoVerTodosDe(textos: TextosPagina, n: number, categoria: string): string {
  return preencher(textos.verTodosAcessivel, { n, categoria });
}
