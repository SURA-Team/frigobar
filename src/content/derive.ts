/** Valores derivados do catálogo (não armazenados): slugs, filtros de visibilidade e álcool. */
import { BRANCO, PRETO, melhorTextoSobre, razaoContraste } from '../theme/contrast';
import type {
  Apresentacao,
  Aviso,
  AvisoPadrao,
  Catalogo,
  Categoria,
  Cores,
  Item,
  Secao,
} from './schema';
import type { TextosFaixa } from './textos';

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

/** Aviso de pagamento como o hóspede vê, já resolvido (feature 007). */
export interface AvisoExibido {
  titulo?: string;
  texto: string;
}

/** Ícone próprio da categoria (feature 007): o tipo decide entre máscara (SVG) e imagem (PNG). */
export interface IconeArquivo {
  caminho: string;
  tipo: 'svg' | 'png';
}

export interface ItemComSlug extends Item {
  slug: string;
  /** Aviso de pagamento em uso: o do item, senão o da seção (FR-020). Ausente = sem caixa. */
  avisoExibido?: AvisoExibido;
  /**
   * Selo resolvido pelo `id` em `item.selo`; ausente, vazio ou órfão = sem selo. Também ausente
   * quando é o selo da marca da seção da categoria (R9 da feature 005).
   */
  seloExibido?: SeloExibido;
}

export interface CategoriaComSlug extends Omit<Categoria, 'itens' | 'iconeArquivo'> {
  slug: string;
  iconeArquivo?: IconeArquivo;
  itens: ItemComSlug[];
}

/** Converte um aviso (aviso-padrão ou texto próprio) no texto exibido; órfão = `undefined`. */
function avisoParaExibir(
  aviso: Aviso | undefined,
  avisos: ReadonlyMap<string, AvisoPadrao>,
): AvisoExibido | undefined {
  if (!aviso) return undefined;
  if ('padrao' in aviso) {
    const padrao = avisos.get(aviso.padrao);
    if (!padrao) return undefined;
    return { ...(padrao.titulo ? { titulo: padrao.titulo } : {}), texto: padrao.texto };
  }
  return { ...(aviso.titulo ? { titulo: aviso.titulo } : {}), texto: aviso.texto };
}

/**
 * Aviso de pagamento de um item (feature 007, FR-018 a FR-021): o do item, senão o da seção,
 * senão nenhum. Um aviso-padrão excluído passa para o nível seguinte, sem erro.
 */
export function resolverAviso(
  item: Pick<Item, 'aviso'>,
  secao: Pick<Secao, 'aviso'> | undefined,
  avisos: readonly AvisoPadrao[],
): AvisoExibido | undefined {
  const porId = new Map(avisos.map((a) => [a.id, a] as const));
  return avisoParaExibir(item.aviso, porId) ?? avisoParaExibir(secao?.aviso, porId);
}

function iconeDoArquivo(caminho: string | undefined): IconeArquivo | undefined {
  if (!caminho) return undefined;
  return { caminho, tipo: caminho.toLowerCase().endsWith('.svg') ? 'svg' : 'png' };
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
  const secoes = new Map((catalogo.secoes ?? []).map((s) => [s.id, s] as const));
  const avisos = catalogo.avisos ?? [];
  return catalogo.categorias.map(({ iconeArquivo, ...categoria }) => {
    const secao = categoria.secao ? secoes.get(categoria.secao) : undefined;
    const seloDaMarca = secao?.selo;
    const icone = iconeDoArquivo(iconeArquivo);
    return {
      ...categoria,
      slug: slugCategoria(categoria.nome),
      ...(icone ? { iconeArquivo: icone } : {}),
      itens: categoria.itens.map((item) => {
        const seloExibido =
          item.selo && item.selo !== seloDaMarca ? selos.get(item.selo) : undefined;
        const avisoExibido = resolverAviso(item, secao, avisos);
        return {
          ...item,
          slug: slugItem(item.nome),
          ...(seloExibido ? { seloExibido } : {}),
          ...(avisoExibido ? { avisoExibido } : {}),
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
  /**
   * Automático: branco se atingir 4,5:1 sobre `cor` (como nas faixas do Figma); senão, o de maior
   * contraste. Com `textoSobreCor` branco ou preto, a escolha do painel (com aviso se ficar abaixo
   * de 4,5:1, ver `avisosContrasteSecoes`).
   */
  corSobre: string;
  /** `cor` se tiver contraste com o fundo (ou se o texto foi escolhido no painel); senão, a do texto. */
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
  cores: CoresSecao;
}

/** Seção com os textos da faixa já aplicados (vindos de `site.textosSecoes`, feature 007). */
export type SecaoComTextos = Secao & TextosFaixa;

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

/** Cores do tema que as seções usam (a de botão é o padrão da seção sem cor, feature 006). */
type CoresParaSecao = Pick<Cores, 'principal' | 'secundaria' | 'fundo' | 'texto'> &
  Partial<Pick<Cores, 'botao' | 'textoBotao'>>;

export function resolverCoresSecao(
  cores: CoresParaSecao,
  secao?: Pick<Secao, 'cor' | 'corApoio'> & { textoSobreCor?: Secao['textoSobreCor'] },
): CoresSecao {
  const cor = secao?.cor ?? cores.botao ?? cores.principal;
  const corApoio = secao?.corApoio ?? (secao?.cor ? secao.cor : cores.secundaria);
  const escolha = secao?.textoSobreCor;
  // Texto escolhido no painel = seguir a marca: o rótulo da barra também usa a cor exata (o
  // aviso de contraste fica com `avisosContrasteSecoes`).
  const seguirMarca = escolha === 'branco' || escolha === 'preto';
  const corRotulo =
    seguirMarca || razaoContraste(cor, cores.fundo) >= CONTRASTE_TEXTO ? cor : cores.texto;
  // Faixas de marca costumam usar texto branco: preferido sempre que passa no AA.
  const automatico =
    razaoContraste(cor, BRANCO) >= CONTRASTE_TEXTO ? BRANCO : melhorTextoSobre(cor);
  // Seção sem cor própria em automático: usa o texto dos botões escolhido no tema, se houver.
  const doTema = !secao?.cor && cores.textoBotao ? cores.textoBotao : automatico;
  const corSobre = escolha === 'branco' ? BRANCO : escolha === 'preto' ? PRETO : doTema;
  return { cor, corApoio, corSobre, corRotulo };
}

export interface AvisoContrasteSecao {
  indice: number;
  nome: string;
  /** Contraste do texto sobre a cor da seção. */
  razao: number;
  /** Contraste da cor da seção (rótulo na barra) sobre o fundo da página. */
  razaoRotulo: number;
}

/**
 * Seções em que o texto escolhido no painel (branco ou preto) fica abaixo de 4,5:1 sobre a cor.
 * Não impede publicar (decisão do hotel: a MIX 24 usa o vermelho e o branco da marca), mas o
 * painel avisa (constituição, Princípio V: "o editor deve alertar ou impedir").
 */
export function avisosContrasteSecoes(
  secoes: Pick<Secao, 'nome' | 'cor' | 'corApoio' | 'textoSobreCor'>[],
  cores: CoresParaSecao,
): AvisoContrasteSecao[] {
  return secoes.flatMap((secao, indice) => {
    if (!secao.textoSobreCor || secao.textoSobreCor === 'auto') return [];
    const resolvidas = resolverCoresSecao(cores, secao);
    const razao = razaoContraste(resolvidas.cor, resolvidas.corSobre);
    const razaoRotulo = razaoContraste(resolvidas.corRotulo, cores.fundo);
    return razao < CONTRASTE_TEXTO || razaoRotulo < CONTRASTE_TEXTO
      ? [{ indice, nome: secao.nome, razao, razaoRotulo }]
      : [];
  });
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
  secoes: readonly SecaoComTextos[],
  cores: CoresParaSecao,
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
