/**
 * Busca de itens (feature 004): tabela do contrato interface-publica.md §2 sobre as fixtures.
 */
import { describe, expect, it } from 'vitest';
import {
  criarIndiceBusca,
  filtrarCatalogo,
  normalizarParaBusca,
  termosDaBusca,
} from '../../src/content/busca';
import { atribuirSlugs, categoriasExibidas, type CategoriaComSlug } from '../../src/content/derive';
import { conteudoPublicado } from '../../src/content/load';

const categorias = categoriasExibidas(atribuirSlugs(conteudoPublicado.catalogo));
const indice = criarIndiceBusca(categorias);

/** Resultado como "Categoria: item" na ordem exibida. */
function buscar(consulta: string): string[] {
  const { categorias: achadas } = filtrarCatalogo(categorias, indice, termosDaBusca(consulta));
  return achadas.flatMap((c) => c.itens.map((i) => `${c.nome}: ${i.nome}`));
}

describe('normalizarParaBusca', () => {
  it.each([
    ['Coca-Cola', 'coca cola'],
    ['1,5l', '1 5l'],
    ['Açúcar', 'acucar'],
    ['  ÁGUA  com   gás ', 'agua com gas'],
    ['Castanha-do-Pará', 'castanha do para'],
  ])('%j → %j', (entrada, esperado) => {
    expect(normalizarParaBusca(entrada)).toBe(esperado);
  });

  it('consulta vazia, só espaços ou só pontuação não tem termos', () => {
    expect(termosDaBusca('')).toEqual([]);
    expect(termosDaBusca('   ')).toEqual([]);
    expect(termosDaBusca(' - , ')).toEqual([]);
  });
});

describe('correspondência (contrato §2)', () => {
  const aguas = ['Bebidas: Água mineral sem gás 500 ml', 'Bebidas: Água com gás 500 ml'];

  it.each(['agua', 'Água', 'ÁGUA', '  agua  '])('%j encontra as duas águas', (consulta) => {
    expect(buscar(consulta)).toEqual(aguas);
  });

  it.each([
    ['com gas', ['Bebidas: Água com gás 500 ml']],
    [
      'acucar',
      [
        'Bebidas: Refrigerante lata 350 ml',
        'Bebidas: Água com gás 500 ml',
        'Chocolates: Chocolate 70% cacau 80 g',
      ],
    ],
    ['refri', ['Bebidas: Refrigerante lata 350 ml']],
    ['snack', ['Snacks: Batata chips 45 g', 'Snacks: Mix de castanhas 50 g']],
    [
      'late',
      [
        'Chocolates: Chocolate ao leite 90 g',
        'Chocolates: Bombom de boas-vindas',
        'Chocolates: Chocolate 70% cacau 80 g',
      ],
    ],
    ['castanha', ['Snacks: Mix de castanhas 50 g', 'Chocolates: Chocolate 70% cacau 80 g']],
    ['zero refri', ['Bebidas: Refrigerante lata 350 ml']],
    ['cerveja', ['Bebidas: Cerveja long neck']],
    ['suco', []],
    ['xyz', []],
  ])('%j', (consulta, esperado) => {
    expect(buscar(consulta)).toEqual(esperado);
  });

  it('"açúcar" e "acucar" trazem os mesmos itens', () => {
    expect(buscar('açúcar')).toEqual(buscar('acucar'));
  });

  it('só espaços = sem busca: catálogo completo', () => {
    const tudo = categorias.flatMap((c) => c.itens.map((i) => `${c.nome}: ${i.nome}`));
    expect(buscar('   ')).toEqual(tudo);
    expect(filtrarCatalogo(categorias, indice, []).total).toBe(tudo.length);
  });

  it('item oculto fora do índice', () => {
    const slugsIndexados = [...indice.keys()];
    expect(slugsIndexados.some((s) => s.startsWith('suco'))).toBe(false);
  });

  it('preço e selo não fazem um item aparecer', () => {
    expect(buscar('14')).toEqual([]);
    expect(buscar('mix24')).toEqual([]);
    expect(buscar('parceiro')).toEqual([]);
  });

  it('não muta as categorias de entrada', () => {
    const antes = JSON.stringify(categorias);
    filtrarCatalogo(categorias, indice, termosDaBusca('agua'));
    expect(JSON.stringify(categorias)).toBe(antes);
  });
});

describe('desempenho (SC-005)', () => {
  const nomes = ['Água', 'Refrigerante', 'Chocolate', 'Açúcar', 'Café', 'Pão de queijo'];
  const sinteticas: CategoriaComSlug[] = Array.from({ length: 10 }, (_, c) => ({
    ...categorias[0]!,
    nome: `Categoria ${c} ação`,
    slug: `categoria-${c}`,
    itens: Array.from({ length: 20 }, (_, i) => ({
      ...categorias[0]!.itens[0]!,
      nome: `${nomes[(c + i) % nomes.length]} ${c}-${i} coca`,
      descricao: `Descrição com acentuação ${i} e ${nomes[i % nomes.length]} zero`,
      slug: `item-${c}-${i}`,
    })),
  }));

  function media(fn: () => void, vezes = 50): number {
    const inicio = performance.now();
    for (let i = 0; i < vezes; i++) fn();
    return (performance.now() - inicio) / vezes;
  }

  it('índice de 200 itens em menos de 50 ms', () => {
    expect(media(() => criarIndiceBusca(sinteticas), 5)).toBeLessThan(50);
  });

  it.each(['agua', 'coca zero', 'xyz'])('filtra 200 itens por %j em menos de 20 ms', (q) => {
    const indice200 = criarIndiceBusca(sinteticas);
    const termos = termosDaBusca(q);
    expect(media(() => filtrarCatalogo(sinteticas, indice200, termos))).toBeLessThan(20);
  });
});

describe('etiquetas renomeadas em Textos (feature 007)', () => {
  it('o item é encontrado pelo nome novo da etiqueta, e não mais pelo antigo', () => {
    const nomes = { ...conteudoPublicado.site.textos.etiquetas, vegano: 'Plant-based' };
    const indiceRenomeado = criarIndiceBusca(categorias, new Map(), nomes);
    const achar = (consulta: string) =>
      filtrarCatalogo(categorias, indiceRenomeado, termosDaBusca(consulta)).categorias.flatMap(
        (c) => c.itens.map((i) => i.nome),
      );
    expect(achar('plant')).toContain('Mix de castanhas 50 g');
    expect(achar('vegano')).not.toContain('Mix de castanhas 50 g');
  });
});
