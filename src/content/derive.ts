/** Valores derivados do catálogo (não armazenados): slugs, filtros de visibilidade e álcool. */
import { BRANCO, melhorTextoSobre, razaoContraste } from '../theme/contrast';
import type { Apresentacao, Catalogo, Categoria, Cores, Item, Secao } from './schema';

/** Remove acentos e cedilha (decompõe com NFD e tira as marcas combinantes). */
export function semAcentos(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function slugificar(texto: string): string {
  const slug = semAcentos(texto)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'item';
}

/** Selo como o hóspede vê: nome (texto alternativo) e imagem. */
export interface SeloExibido {
  nome: string;
  imagem: string;
}

export interface ItemComSlug extends Item {
  slug: string;
  /**
   * Selo resolvido pelo `id` em `item.selo`; ausente, vazio ou órfão = sem selo. Também ausente
   * quando é o selo da marca da seção da categoria (R9 da feature 005).
   */
  seloExibido?: SeloExibido;
}

export interface CategoriaComSlug extends Omit<Categoria, 'itens'> {
  slug: string;
  itens: ItemComSlug[];
}

function criarGeradorDeSlug() {
  const usados = new Map<string, number>();
  return (texto: string): string => {
    const base = slugificar(texto);
    const contagem = (usados.get(base) ?? 0) + 1;
    usados.set(base, contagem);
    return contagem === 1 ? base : `${base}-${contagem}`;
  };
}

/**
 * Atribui slugs a categorias e itens. Itens repetidos no catálogo inteiro recebem sufixos
 * `-2`, `-3`…, na ordem do catálogo (inclusive itens ocultos, para os links não mudarem
 * quando um item é mostrado ou ocultado). Também resolve o selo de cada item pelo `id`.
 */
export function atribuirSlugs(catalogo: Catalogo): CategoriaComSlug[] {
  const slugCategoria = criarGeradorDeSlug();
  const slugItem = criarGeradorDeSlug();
  const selos = new Map(
    (catalogo.selos ?? []).map((s) => [s.id, { nome: s.nome, imagem: s.imagem }] as const),
  );
  const seloDaSecao = new Map((catalogo.secoes ?? []).map((s) => [s.id, s.selo] as const));
  return catalogo.categorias.map((categoria) => {
    const seloDaMarca = categoria.secao ? seloDaSecao.get(categoria.secao) : undefined;
    return {
    ...categoria,
    slug: slugCategoria(categoria.nome),
    itens: categoria.itens.map((item) => {
      const seloExibido =
        item.selo && item.selo !== seloDaMarca ? selos.get(item.selo) : undefined;
      return {
        ...item,
        slug: slugItem(item.nome),
        ...(seloExibido ? { seloExibido } : {}),
      };
    }),
    };
  });
}

/** Categorias exibidas ao hóspede: visíveis e com ao menos um item visível (FR-006). */
export function categoriasExibidas(categorias: CategoriaComSlug[]): CategoriaComSlug[] {
  return categorias
    .filter((categoria) => categoria.visivel)
    .map((categoria) => ({ ...categoria, itens: categoria.itens.filter((item) => item.visivel) }))
    .filter((categoria) => categoria.itens.length > 0);
}

/** A categoria tem algum item visível com a etiqueta "Alcoólico"? */
export function temAlcoolico(categoria: Pick<Categoria, 'itens'>): boolean {
  return categoria.itens.some((item) => item.visivel && item.etiquetas.includes('alcoolico'));
}

export function ehAlcoolico(item: Pick<Item, 'etiquetas'>): boolean {
  return item.etiquetas.includes('alcoolico');
}

// ---------------------------------------------------------------------------
// Seções (feature 005)
// ---------------------------------------------------------------------------

/** A grade mostra só estes itens antes do botão "Ver os N itens" (decisão do usuário). */
export const ITENS_INICIAIS_GRADE = 6;

/** Contraste mínimo do rótulo da seção (texto pequeno) sobre o fundo da página. */
const CONTRASTE_TEXTO = 4.5;

/** Cores resolvidas de uma seção, prontas para virar variáveis CSS. */
export interface CoresSecao {
  cor: string;
  corApoio: string;
  /** Branco se atingir 4,5:1 sobre `cor` (como nas faixas do Figma); senão, o de maior contraste. */
  corSobre: string;
  /** `cor` se tiver contraste com o fundo; senão, a cor do texto. */
  corRotulo: string;
}

export interface SecaoExibida {
  id: string;
  nome: string;
  apresentacao: Apresentacao;
  destaque?: string;
  titulo?: string;
  descricao?: string;
  logo?: string;
  aviso?: string;
  cores: CoresSecao;
}

export interface GrupoExibido {
  /** Chave estável para listas (id da seção ou `sem-secao`). */
  chave: string;
  /** Ausente = grupo final das categorias sem seção válida. */
  secao?: SecaoExibida;
  apresentacao: Apresentacao;
  cores: CoresSecao;
  /** Mostrar o nome da seção como rótulo na barra de categorias. */
  rotuloNaBarra: boolean;
  categorias: CategoriaComSlug[];
}

export function resolverCoresSecao(
  cores: Pick<Cores, 'principal' | 'secundaria' | 'fundo' | 'texto'>,
  secao?: Pick<Secao, 'cor' | 'corApoio'>,
): CoresSecao {
  const cor = secao?.cor ?? cores.principal;
  const corApoio = secao?.corApoio ?? (secao?.cor ? secao.cor : cores.secundaria);
  const corRotulo = razaoContraste(cor, cores.fundo) >= CONTRASTE_TEXTO ? cor : cores.texto;
  // Faixas de marca costumam usar texto branco: preferido sempre que passa no AA.
  const corSobre = razaoContraste(cor, BRANCO) >= CONTRASTE_TEXTO ? BRANCO : melhorTextoSobre(cor);
  return { cor, corApoio, corSobre, corRotulo };
}

/** Variáveis CSS de uma seção (contrato interface-publica.md §3 da 005). */
export function variaveisSecao(cores: CoresSecao): Record<string, string> {
  return {
    '--cor-secao': cores.cor,
    '--cor-secao-apoio': cores.corApoio,
    '--cor-sobre-secao': cores.corSobre,
    '--cor-secao-rotulo': cores.corRotulo,
  };
}

/**
 * Agrupa as categorias (já filtradas) por seção, na ordem de `secoes`. Categorias sem seção ou
 * com seção removida formam um grupo final em grade, com as cores do tema. Grupos vazios somem.
 */
export function agruparPorSecao(
  categorias: CategoriaComSlug[],
  secoes: Secao[],
  cores: Pick<Cores, 'principal' | 'secundaria' | 'fundo' | 'texto'>,
): GrupoExibido[] {
  const porSecao = new Map<string, CategoriaComSlug[]>(secoes.map((s) => [s.id, []]));
  const semSecao: CategoriaComSlug[] = [];
  for (const categoria of categorias) {
    const lista = categoria.secao ? porSecao.get(categoria.secao) : undefined;
    (lista ?? semSecao).push(categoria);
  }

  const grupos: GrupoExibido[] = [];
  for (const secao of secoes) {
    const doGrupo = porSecao.get(secao.id) ?? [];
    if (doGrupo.length === 0) continue;
    const coresSecao = resolverCoresSecao(cores, secao);
    const unicaComMesmoNome =
      doGrupo.length === 1 && normalizarComparacao(doGrupo[0]!.nome) === normalizarComparacao(secao.nome);
    grupos.push({
      chave: secao.id,
      secao: {
        id: secao.id,
        nome: secao.nome,
        apresentacao: secao.apresentacao,
        destaque: secao.destaque,
        titulo: secao.titulo,
        descricao: secao.descricao,
        logo: secao.logo,
        aviso: secao.aviso,
        cores: coresSecao,
      },
      apresentacao: secao.apresentacao,
      cores: coresSecao,
      rotuloNaBarra: !unicaComMesmoNome,
      categorias: doGrupo,
    });
  }
  if (semSecao.length > 0) {
    grupos.push({
      chave: 'sem-secao',
      apresentacao: 'grade',
      cores: resolverCoresSecao(cores),
      rotuloNaBarra: false,
      categorias: semSecao,
    });
  }
  return grupos;
}

function normalizarComparacao(texto: string): string {
  return semAcentos(texto).trim().toLowerCase();
}

/** A seção tem faixa? (logotipo, título ou descrição preenchidos) */
export function temFaixa(secao?: SecaoExibida): boolean {
  return !!secao && !!(secao.logo || secao.titulo || secao.descricao);
}
