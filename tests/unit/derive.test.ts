import { describe, expect, it } from 'vitest';
import {
  atribuirSlugs,
  categoriasExibidas,
  slugificar,
  temAlcoolico,
} from '../../src/content/derive';
import { catalogoSchema } from '../../src/content/schema';

const catalogo = catalogoSchema.parse({
  categorias: [
    {
      nome: 'Bebidas & Cia',
      icone: 'cup-soda',
      itens: [
        { nome: 'Água Mineral', preco: 6 },
        { nome: 'Cerveja', preco: 14.5, etiquetas: ['alcoolico'], visivel: false },
      ],
    },
    { nome: 'Ocultos', icone: 'package', visivel: false, itens: [{ nome: 'X', preco: 1 }] },
    {
      nome: 'Vazia',
      icone: 'package',
      itens: [{ nome: 'Água mineral', preco: 5, visivel: false }],
    },
    { nome: 'Doces', icone: 'candy', itens: [{ nome: 'Água mineral', preco: 5 }] },
  ],
});

describe('derivados do catálogo', () => {
  it('gera slugs sem acentos nem símbolos', () => {
    expect(slugificar('Água Mineral 500 ml')).toBe('agua-mineral-500-ml');
    expect(slugificar('Bebidas & Cia')).toBe('bebidas-cia');
    expect(slugificar('!!!')).toBe('item');
  });

  it('desambigua nomes repetidos no catálogo inteiro', () => {
    const categorias = atribuirSlugs(catalogo);
    expect(categorias[0]!.slug).toBe('bebidas-cia');
    expect(categorias[0]!.itens[0]!.slug).toBe('agua-mineral');
    expect(categorias[2]!.itens[0]!.slug).toBe('agua-mineral-2');
    expect(categorias[3]!.itens[0]!.slug).toBe('agua-mineral-3');
  });

  it('exibe só categorias visíveis com itens visíveis', () => {
    const exibidas = categoriasExibidas(atribuirSlugs(catalogo));
    expect(exibidas.map((c) => c.nome)).toEqual(['Bebidas & Cia', 'Doces']);
    expect(exibidas[0]!.itens.map((i) => i.nome)).toEqual(['Água Mineral']);
  });

  it('ignora item alcoólico oculto', () => {
    expect(temAlcoolico(catalogo.categorias[0]!)).toBe(false);
    const comCervejaVisivel = {
      itens: catalogo.categorias[0]!.itens.map((i) => ({ ...i, visivel: true })),
    };
    expect(temAlcoolico(comCervejaVisivel)).toBe(true);
  });
});

describe('selo exibido do item (feature 002)', () => {
  const comSelos = (selos: { id: string; nome: string; imagem: string }[]) =>
    catalogoSchema.parse({
      selos,
      categorias: [
        {
          nome: 'Bebidas',
          icone: 'cup-soda',
          itens: [
            { nome: 'Água', selo: 'mix24abc' },
            { nome: 'Suco', selo: 'mix24abc' },
            { nome: 'Chá' },
            { nome: 'Café', selo: '' },
            { nome: 'Refri', selo: 'removido1' },
          ],
        },
      ],
    });
  const mix24 = { id: 'mix24abc', nome: 'mix24', imagem: 'uploads/selo.png' };
  const itens = (c: ReturnType<typeof comSelos>) => atribuirSlugs(c)[0]!.itens;

  it('resolve o selo pelo id', () => {
    expect(itens(comSelos([mix24]))[0]!.seloExibido).toEqual({
      nome: 'mix24',
      imagem: 'uploads/selo.png',
    });
  });

  it('item sem selo, com selo vazio ou com selo removido fica sem selo', () => {
    const [, , semSelo, vazio, orfao] = itens(comSelos([mix24]));
    expect(semSelo!.seloExibido).toBeUndefined();
    expect(vazio!.seloExibido).toBeUndefined();
    expect(orfao!.seloExibido).toBeUndefined();
  });

  it('renomear o selo muda o nome exibido sem alterar o item', () => {
    const [agua] = itens(comSelos([{ ...mix24, nome: 'Mix 24' }]));
    expect(agua!.selo).toBe('mix24abc');
    expect(agua!.seloExibido?.nome).toBe('Mix 24');
  });

  it('trocar a imagem do selo muda todos os itens que o usam (SC-005)', () => {
    const [agua, suco] = itens(comSelos([{ ...mix24, imagem: 'uploads/selo-novo.svg' }]));
    expect(agua!.seloExibido?.imagem).toBe('uploads/selo-novo.svg');
    expect(suco!.seloExibido?.imagem).toBe('uploads/selo-novo.svg');
  });
});
