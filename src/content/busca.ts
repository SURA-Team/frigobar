/**
 * Busca de itens na página pública (feature 004, research R6). Funções puras sobre o catálogo
 * já filtrado por `categoriasExibidas`: itens ocultos nunca entram no índice.
 *
 * Regra: um item aparece quando cada palavra da consulta é trecho do texto do item (nome,
 * descrição, disponibilidade, rótulos das etiquetas, nome e nome curto da categoria e nome da
 * seção — os três últimos desde a 005), ignorando caixa, acentos, cedilha e pontuação. Como o
 * nome da categoria faz parte do texto, buscar a categoria traz todos os itens dela. Preço e
 * selo ficam fora.
 */
import type { EtiquetaId } from '../icons/tags';
import { semAcentos, type CategoriaComSlug } from './derive';
import { ETIQUETAS_PADRAO } from './textosPadrao';

export function normalizarParaBusca(texto: string): string {
  return semAcentos(texto)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Palavras normalizadas da consulta; vazio ou só espaços/pontuação = sem busca. */
export function termosDaBusca(consulta: string): string[] {
  const normalizada = normalizarParaBusca(consulta);
  return normalizada ? normalizada.split(' ') : [];
}

/** Índice slug do item → texto normalizado. */
export type IndiceBusca = ReadonlyMap<string, string>;

/**
 * @param nomeDaSecao nome da seção de cada categoria (pelo slug da categoria), quando houver.
 */
export function criarIndiceBusca(
  categorias: CategoriaComSlug[],
  nomeDaSecao: ReadonlyMap<string, string> = new Map(),
  nomesEtiquetas: Readonly<Record<EtiquetaId, string>> = ETIQUETAS_PADRAO,
): IndiceBusca {
  const indice = new Map<string, string>();
  for (const categoria of categorias) {
    for (const item of categoria.itens) {
      const partes = [
        item.nome,
        item.descricao ?? '',
        item.disponibilidade ?? '',
        ...item.etiquetas.map((id) => nomesEtiquetas[id]),
        categoria.nome,
        categoria.nomeCurto ?? '',
        nomeDaSecao.get(categoria.slug) ?? '',
      ];
      indice.set(item.slug, normalizarParaBusca(partes.join(' ')));
    }
  }
  return indice;
}

export interface ResultadoBusca {
  categorias: CategoriaComSlug[];
  total: number;
}

export function filtrarCatalogo(
  categorias: CategoriaComSlug[],
  indice: IndiceBusca,
  termos: readonly string[],
): ResultadoBusca {
  if (termos.length === 0) {
    return { categorias, total: categorias.reduce((soma, c) => soma + c.itens.length, 0) };
  }
  const resultado: CategoriaComSlug[] = [];
  let total = 0;
  for (const categoria of categorias) {
    const itens = categoria.itens.filter((item) => {
      const texto = indice.get(item.slug) ?? '';
      return termos.every((termo) => texto.includes(termo));
    });
    if (itens.length > 0) {
      resultado.push({ ...categoria, itens });
      total += itens.length;
    }
  }
  return { categorias: resultado, total };
}
