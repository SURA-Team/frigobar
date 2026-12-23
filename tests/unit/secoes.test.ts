/**
 * Seções (feature 005): schema, agrupamento, cores, selo da marca, negrito e busca.
 * Contrato: specs/005-novo-visual-secoes/contracts/content-files.md e data-model.md.
 */
import { describe, expect, it } from 'vitest';
import { criarIndiceBusca, filtrarCatalogo, termosDaBusca } from '../../src/content/busca';
import {
  agruparPorSecao,
  atribuirSlugs,
  avisosContrasteSecoes,
  categoriasExibidas,
  resolverCoresSecao,
  temFaixa,
} from '../../src/content/derive';
import { partesComNegrito } from '../../src/content/negrito';
import { catalogoSchema } from '../../src/content/schema';
import { razaoContraste } from '../../src/theme/contrast';
import { aplicarTextosSecoes } from '../../src/content/textos';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const cores = {
  principal: '#007C70',
  secundaria: '#D5BDA1',
  fundo: '#FFFFFF',
  texto: '#1A1A1A',
};

const secaoMinima = { id: 'abc12345', nome: 'MIX 24' };

function catalogo(extra: Json): Json {
  return {
    categorias: [{ nome: 'Bebidas', icone: 'cup-soda', itens: [{ nome: 'Água', preco: 6 }] }],
    ...extra,
  };
}

function mensagens(resultado: { success: boolean; error?: { issues: { message: string }[] } }) {
  return resultado.error?.issues.map((i) => i.message) ?? [];
}

describe('schema das seções', () => {
  it('catálogo sem seções continua válido (lista vazia por padrão)', () => {
    const resultado = catalogoSchema.parse(catalogo({}));
    expect(resultado.secoes).toEqual([]);
  });

  it('seção mínima: apresentação padrão "grade" e campos vazios viram ausentes', () => {
    const resultado = catalogoSchema.parse(
      // Feature 007: campos da faixa vazios (formato antigo) são descartados sem erro.
      catalogo({ secoes: [{ ...secaoMinima, titulo: '', cor: '', logo: null, selo: '' }] }),
    );
    const secao = resultado.secoes[0]!;
    expect(secao.apresentacao).toBe('grade');
    expect(secao.textoSobreCor).toBe('auto');
    expect('titulo' in secao).toBe(false);
    expect(secao.cor).toBeUndefined();
    expect(secao.logo).toBeUndefined();
    expect(secao.selo).toBeUndefined();
  });

  it.each([
    ['id fora do padrão', { ...secaoMinima, id: 'X' }],
    ['nome vazio', { ...secaoMinima, nome: '' }],
    ['nome com 31 caracteres', { ...secaoMinima, nome: 'x'.repeat(31) }],
    ['apresentação desconhecida', { ...secaoMinima, apresentacao: 'carrossel' }],
    ['pílula com 25 caracteres', { ...secaoMinima, destaque: 'x'.repeat(25) }],
    ['título com 61 caracteres', { ...secaoMinima, titulo: 'x'.repeat(61) }],
    ['descrição com 201 caracteres', { ...secaoMinima, descricao: 'x'.repeat(201) }],
    ['aviso com 301 caracteres', { ...secaoMinima, aviso: 'x'.repeat(301) }],
    ['cor inválida', { ...secaoMinima, cor: 'vermelho' }],
    ['texto sobre a cor desconhecido', { ...secaoMinima, textoSobreCor: 'azul' }],
    ['logotipo .gif', { ...secaoMinima, logo: 'uploads/logo.gif' }],
  ])('rejeita %s', (_caso, secao) => {
    expect(catalogoSchema.safeParse(catalogo({ secoes: [secao] })).success).toBe(false);
  });

  it('rejeita nome de seção repetido (sem diferenciar caixa e acento) e id repetido', () => {
    const msgs = mensagens(
      catalogoSchema.safeParse(
        catalogo({
          secoes: [
            secaoMinima,
            { id: 'def12345', nome: 'mix 24' },
            { id: 'abc12345', nome: 'Outra' },
          ],
        }),
      ),
    );
    expect(msgs).toHaveLength(2);
  });

  it('aceita até 10 seções e rejeita a 11ª', () => {
    const secoes = (n: number) =>
      Array.from({ length: n }, (_, i) => ({
        id: `secao${String(i).padStart(3, '0')}`,
        nome: `S${i}`,
      }));
    expect(catalogoSchema.safeParse(catalogo({ secoes: secoes(10) })).success).toBe(true);
    expect(catalogoSchema.safeParse(catalogo({ secoes: secoes(11) })).success).toBe(false);
  });

  it('categoria com seção órfã, nome curto e descrição; item com disponibilidade', () => {
    const resultado = catalogoSchema.safeParse({
      categorias: [
        {
          nome: 'Bebidas não alcoólicas',
          nomeCurto: 'Bebidas',
          descricao: 'Itens que já estão no quarto.',
          secao: 'removida',
          icone: 'cup-soda',
          itens: [{ nome: 'Chá', disponibilidade: 'Apenas no Rio de Janeiro' }],
        },
      ],
    });
    expect(resultado.success).toBe(true);
    const longo = catalogoSchema.safeParse({
      categorias: [
        {
          nome: 'Bebidas',
          nomeCurto: 'x'.repeat(21),
          icone: 'cup-soda',
          itens: [{ nome: 'Chá', disponibilidade: 'x'.repeat(201) }],
        },
      ],
    });
    expect(longo.success).toBe(false);
    expect(longo.error!.issues).toHaveLength(2);
  });
});

describe('agruparPorSecao', () => {
  const base = catalogoSchema.parse({
    secoes: [
      { id: 'frigo001', nome: 'Frigobar', apresentacao: 'lista' },
      { id: 'vazia001', nome: 'Vazia' },
      {
        id: 'mix24001',
        nome: 'MIX 24',
        cor: '#E62429',
        corApoio: '#F37B20',
        selo: 'selo0001',
      },
    ],
    selos: [
      { id: 'selo0001', nome: 'mix24', imagem: 'uploads/mix.png' },
      { id: 'selo0002', nome: 'Outro', imagem: 'uploads/outro.png' },
    ],
    categorias: [
      {
        nome: 'Doces',
        icone: 'candy',
        secao: 'mix24001',
        itens: [
          { nome: 'Bombom', selo: 'selo0001' },
          { nome: 'Bala', selo: 'selo0002' },
        ],
      },
      { nome: 'Sem seção', icone: 'package', itens: [{ nome: 'Avulso' }] },
      { nome: 'Frigobar', icone: 'cup-soda', secao: 'frigo001', itens: [{ nome: 'Água' }] },
      { nome: 'Órfã', icone: 'package', secao: 'apagada', itens: [{ nome: 'Perdido' }] },
    ],
  });
  const categorias = categoriasExibidas(atribuirSlugs(base));
  // Feature 007: os textos da faixa vêm de `site.textosSecoes`.
  const secoes = aplicarTextosSecoes(base.secoes, [
    { secao: 'frigo001', destaque: 'No seu quarto' },
    { secao: 'mix24001', titulo: 'Conveniência MIX 24' },
  ]);
  const grupos = agruparPorSecao(categorias, secoes, cores);

  it('segue a ordem das seções, some com grupo vazio e junta sem seção e órfã no fim', () => {
    expect(grupos.map((g) => g.chave)).toEqual(['frigo001', 'mix24001', 'sem-secao']);
    expect(grupos[2]!.categorias.map((c) => c.nome)).toEqual(['Sem seção', 'Órfã']);
    expect(grupos[2]!.apresentacao).toBe('grade');
    expect(grupos[2]!.secao).toBeUndefined();
  });

  it('apresentação da seção e rótulo na barra (omitido se a única categoria repete o nome)', () => {
    expect(grupos[0]).toMatchObject({ apresentacao: 'lista', rotuloNaBarra: false });
    expect(grupos[1]).toMatchObject({ apresentacao: 'grade', rotuloNaBarra: true });
  });

  it('selo igual ao da marca da seção não aparece; selo diferente aparece', () => {
    const doces = grupos[1]!.categorias[0]!;
    expect(doces.itens[0]!.seloExibido).toBeUndefined();
    expect(doces.itens[1]!.seloExibido).toEqual({ nome: 'Outro', imagem: 'uploads/outro.png' });
  });

  it('faixa só com logotipo, título ou descrição', () => {
    expect(temFaixa(grupos[0]!.secao)).toBe(false);
    expect(temFaixa(grupos[1]!.secao)).toBe(true);
    expect(temFaixa(undefined)).toBe(false);
  });
});

describe('resolverCoresSecao', () => {
  it('sem cor: usa a principal e a secundária do tema', () => {
    expect(resolverCoresSecao(cores)).toMatchObject({
      cor: cores.principal,
      corApoio: cores.secundaria,
    });
  });

  it('cor de apoio vazia herda a cor da seção', () => {
    expect(resolverCoresSecao(cores, { cor: '#E62429' }).corApoio).toBe('#E62429');
  });

  it('texto branco sobre o vermelho do MIX 24 (#E62429 passa 4,5:1)', () => {
    const resolvidas = resolverCoresSecao(cores, { cor: '#E62429' });
    expect(resolvidas.corSobre).toBe('#FFFFFF');
    expect(razaoContraste(resolvidas.cor, resolvidas.corSobre)).toBeGreaterThanOrEqual(4.5);
  });

  it('vermelho do Figma (#E82429): automático escolhe preto; "branco" força o branco da marca', () => {
    expect(resolverCoresSecao(cores, { cor: '#E82429' }).corSobre).toBe('#000000');
    expect(resolverCoresSecao(cores, { cor: '#E82429', textoSobreCor: 'branco' }).corSobre).toBe(
      '#FFFFFF',
    );
    expect(resolverCoresSecao(cores, { cor: '#E62429', textoSobreCor: 'preto' }).corSobre).toBe(
      '#000000',
    );
    // Seguindo a marca, o rótulo da barra usa a cor exata; no automático, cai para a do texto.
    expect(resolverCoresSecao(cores, { cor: '#E82429', textoSobreCor: 'branco' }).corRotulo).toBe(
      '#E82429',
    );
    expect(resolverCoresSecao(cores, { cor: '#E82429' }).corRotulo).toBe(cores.texto);
  });

  it('avisa só quando o texto escolhido fica abaixo de 4,5:1', () => {
    const avisos = avisosContrasteSecoes(
      [
        { nome: 'MIX 24', cor: '#E82429', textoSobreCor: 'branco' },
        { nome: 'Automática', cor: '#E82429', textoSobreCor: 'auto' },
        { nome: 'Verde', cor: '#007C70', textoSobreCor: 'branco' },
      ],
      cores,
    );
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({ indice: 0, nome: 'MIX 24' });
    expect(avisos[0]!.razao).toBeCloseTo(4.45, 1);
  });

  it('cor clara: texto escuro sobre ela e rótulo com a cor do texto', () => {
    const resolvidas = resolverCoresSecao(cores, { cor: '#F7E36B' });
    expect(resolvidas.corSobre).not.toBe('#FFFFFF');
    expect(razaoContraste(resolvidas.cor, resolvidas.corSobre)).toBeGreaterThanOrEqual(4.5);
    expect(resolvidas.corRotulo).toBe(cores.texto);
  });
});

describe('partesComNegrito', () => {
  it.each([
    ['sem marcação', 'Texto comum', [{ texto: 'Texto comum', negrito: false }]],
    [
      'um trecho',
      'O **frigobar** é cobrado',
      [
        { texto: 'O ', negrito: false },
        { texto: 'frigobar', negrito: true },
        { texto: ' é cobrado', negrito: false },
      ],
    ],
    [
      'dois trechos colados',
      '**A****B**',
      [
        { texto: 'A', negrito: true },
        { texto: 'B', negrito: true },
      ],
    ],
    ['asteriscos sem par', 'a ** b', [{ texto: 'a ** b', negrito: false }]],
    ['não atravessa linhas', '**a\nb**', [{ texto: '**a\nb**', negrito: false }]],
    ['HTML continua texto', '**<b>x</b>**', [{ texto: '<b>x</b>', negrito: true }]],
  ])('%s', (_caso, entrada, esperado) => {
    expect(partesComNegrito(entrada)).toEqual(esperado);
  });
});

describe('busca com os campos da 005', () => {
  const base = catalogoSchema.parse({
    secoes: [{ id: 'mix24001', nome: 'MIX 24' }],
    categorias: [
      {
        nome: 'Bebidas não alcoólicas',
        nomeCurto: 'Refrescos',
        secao: 'mix24001',
        icone: 'cup-soda',
        itens: [{ nome: 'Chá Matte', disponibilidade: 'Apenas no Rio de Janeiro' }],
      },
      { nome: 'Doces', icone: 'candy', itens: [{ nome: 'Bombom' }] },
    ],
  });
  const categorias = categoriasExibidas(atribuirSlugs(base));
  const nomeDaSecao = new Map([[categorias[0]!.slug, 'MIX 24']]);
  const indice = criarIndiceBusca(categorias, nomeDaSecao);
  const buscar = (consulta: string) =>
    filtrarCatalogo(categorias, indice, termosDaBusca(consulta)).categorias.flatMap((c) =>
      c.itens.map((i) => i.nome),
    );

  it.each([
    ['disponibilidade', 'rio de janeiro'],
    ['nome curto da categoria', 'refrescos'],
    ['nome da seção', 'mix 24'],
  ])('encontra pelo %s', (_campo, consulta) => {
    expect(buscar(consulta)).toEqual(['Chá Matte']);
  });
});
