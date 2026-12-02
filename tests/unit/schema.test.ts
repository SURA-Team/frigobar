import { describe, expect, it } from 'vitest';
import { catalogoSchema, siteSchema, temaSchema } from '../../src/content/schema';
import { lerFixture } from './helpers';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function catalogoComItem(item: Json): Json {
  return {
    categorias: [{ nome: 'Bebidas', icone: 'cup-soda', visivel: true, itens: [item] }],
  };
}

const itemValido = { nome: 'Água', preco: 6, etiquetas: [], visivel: true };

function mensagens(resultado: { success: boolean; error?: { issues: { message: string }[] } }) {
  return resultado.error?.issues.map((i) => i.message) ?? [];
}

describe('schema do conteúdo', () => {
  it('aceita o conteúdo de teste', () => {
    expect(siteSchema.safeParse(lerFixture('site.json')).success).toBe(true);
    expect(temaSchema.safeParse(lerFixture('theme.json')).success).toBe(true);
    expect(catalogoSchema.safeParse(lerFixture('catalog.json')).success).toBe(true);
  });

  it.each([
    ['nome de item vazio', { ...itemValido, nome: '' }, 'Informe o nome do item.'],
    ['preço negativo', { ...itemValido, preco: -1 }, 'O preço não pode ser negativo.'],
    [
      'preço com 3 casas',
      { ...itemValido, preco: 1.234 },
      'O preço deve ter no máximo 2 casas decimais.',
    ],
    [
      'preço acima do limite',
      { ...itemValido, preco: 10000 },
      'O preço deve ser no máximo R$ 9.999,99.',
    ],
    ['etiqueta desconhecida', { ...itemValido, etiquetas: ['picante'] }, 'Etiqueta desconhecida.'],
    [
      'etiqueta repetida',
      { ...itemValido, etiquetas: ['novo', 'novo'] },
      'Cada etiqueta só pode ser usada uma vez no item.',
    ],
    ['foto .gif', { ...itemValido, foto: 'uploads/a.gif' }, 'Use imagem JPEG, PNG ou WebP'],
    ['foto .SVG', { ...itemValido, foto: 'uploads/a.SVG' }, 'Use imagem JPEG, PNG ou WebP'],
    [
      'foto fora de uploads/',
      { ...itemValido, foto: '/etc/a.jpg' },
      'O arquivo deve estar na pasta uploads/',
    ],
  ])('rejeita %s', (_caso, item, esperado) => {
    const msgs = mensagens(catalogoSchema.safeParse(catalogoComItem(item)));
    expect(msgs.some((m) => m.startsWith(esperado))).toBe(true);
  });

  it('aceita preço com 2 casas e foto .JPG em maiúsculas', () => {
    const resultado = catalogoSchema.safeParse(
      catalogoComItem({ ...itemValido, preco: 12.5, foto: 'uploads/FOTO.JPG' }),
    );
    expect(resultado.success).toBe(true);
  });

  it('aceita item sem preço (ausente ou vazio, como o painel grava) e preço 0', () => {
    const semPreco: Json = { ...itemValido };
    delete semPreco.preco;
    for (const item of [semPreco, { ...itemValido, preco: '' }, { ...itemValido, preco: null }]) {
      const resultado = catalogoSchema.safeParse(catalogoComItem(item));
      expect(resultado.success).toBe(true);
      expect(resultado.data?.categorias[0]?.itens[0]?.preco).toBeUndefined();
    }
    const cortesia = catalogoSchema.safeParse(catalogoComItem({ ...itemValido, preco: 0 }));
    expect(cortesia.data?.categorias[0]?.itens[0]?.preco).toBe(0);
  });

  it('rejeita categoria com nome duplicado sem diferenciar maiúsculas/acentos', () => {
    const resultado = catalogoSchema.safeParse({
      categorias: [
        { nome: 'Bebidas', icone: 'cup-soda', itens: [] },
        { nome: 'bebidas', icone: 'beer', itens: [] },
        { nome: 'Doces', icone: 'candy', itens: [] },
        { nome: 'DOCÊS', icone: 'candy', itens: [] },
      ],
    });
    expect(resultado.success).toBe(false);
    const caminhos = resultado.error!.issues.map((i) => i.path.join('.'));
    expect(caminhos).toEqual(['categorias.1.nome', 'categorias.3.nome']);
    expect(resultado.error!.issues[0]!.message).toContain(
      'Já existe uma categoria chamada "Bebidas"',
    );
  });

  it('rejeita campo desconhecido', () => {
    const site = { ...lerFixture('site.json'), corFavorita: 'azul' };
    expect(siteSchema.safeParse(site).success).toBe(false);
  });

  it('rejeita cor fora de #RRGGBB', () => {
    const tema = lerFixture<Json>('theme.json');
    tema.cores.fundo = '#FFF';
    expect(mensagens(temaSchema.safeParse(tema))).toContain(
      'Use uma cor no formato #RRGGBB, ex.: #1F3A5F.',
    );
  });

  it('valida telefone, WhatsApp e ramal', () => {
    const base = lerFixture<Json>('site.json');
    const comContatos = (contatos: Json) => siteSchema.safeParse({ ...base, contatos });
    expect(comContatos({ telefone: '(51) 3333-444' }).success).toBe(false); // 9 dígitos
    expect(comContatos({ whatsapp: '51 99999-8888' }).success).toBe(true); // 11 dígitos
    expect(comContatos({ telefone: 'ligue já' }).success).toBe(false);
    expect(comContatos({ ramal: '1234567' }).success).toBe(false); // 7 dígitos
    expect(comContatos({ ramal: '9' }).success).toBe(true);
    expect(comContatos({ email: 'recepcao@' }).success).toBe(false);
  });

  it('trata opcionais vazios como ausentes', () => {
    const site = {
      ...lerFixture('site.json'),
      boasVindas: '',
      fotoCapa: '',
      contatos: { email: '' },
    };
    const resultado = siteSchema.safeParse(site);
    expect(resultado.success).toBe(true);
    expect(resultado.data?.fotoCapa).toBeUndefined();
    expect(resultado.data?.contatos.email).toBeUndefined();
  });

  it('exige https:// no endereço público', () => {
    const site = { ...lerFixture('site.json'), urlPublica: 'http://exemplo.com/' };
    expect(siteSchema.safeParse(site).success).toBe(false);
  });

  it('valida fontes padrão e próprias', () => {
    const tema = lerFixture<Json>('theme.json');
    const comTitulo = (titulos: Json) =>
      temaSchema.safeParse({ ...tema, fontes: { ...tema.fontes, titulos } });
    expect(comTitulo({ origem: 'propria', nome: 'Marca' }).success).toBe(false); // sem arquivo
    expect(
      comTitulo({ origem: 'propria', nome: 'Marca', arquivo: 'uploads/fonts/m.ttc' }).success,
    ).toBe(false);
    expect(
      comTitulo({ origem: 'propria', nome: 'Marca', arquivo: 'uploads/fonts/m.woff2' }).success,
    ).toBe(true);
    expect(comTitulo({ origem: 'padrao', padrao: 'comic-sans' }).success).toBe(false);
  });

  it('aceita catálogo sem selos (conteúdo anterior à feature 002) e assume lista vazia', () => {
    const resultado = catalogoSchema.parse(catalogoComItem(itemValido));
    expect(resultado.selos).toEqual([]);
    expect(resultado.categorias[0]!.itens[0]!.selo).toBeUndefined();
  });

  it('aplica padrões de visibilidade e etiquetas', () => {
    const resultado = catalogoSchema.parse({
      categorias: [{ nome: 'Bebidas', icone: 'cup-soda', itens: [{ nome: 'Água', preco: 6 }] }],
    });
    expect(resultado.categorias[0]!.visivel).toBe(true);
    expect(resultado.categorias[0]!.itens[0]).toMatchObject({ visivel: true, etiquetas: [] });
  });
});

describe('etiquetas novas (feature 002)', () => {
  const novas = ['zero-acucar', 'com-gas', 'cafeina', 'proteico', 'algumas-unidades'];

  it('aceita as 5 etiquetas novas juntas e com as antigas', () => {
    const resultado = catalogoSchema.safeParse(
      catalogoComItem({ ...itemValido, etiquetas: [...novas, 'alcoolico'] }),
    );
    expect(resultado.success).toBe(true);
  });

  it('continua recusando etiqueta repetida', () => {
    const msgs = mensagens(
      catalogoSchema.safeParse(
        catalogoComItem({ ...itemValido, etiquetas: ['com-gas', 'com-gas'] }),
      ),
    );
    expect(msgs).toContain('Cada etiqueta só pode ser usada uma vez no item.');
  });
});

describe('schema dos selos (feature 002)', () => {
  const selo = (dados: Json = {}): Json => ({
    id: 'mix24abc',
    nome: 'mix24',
    imagem: 'uploads/selo.png',
    ...dados,
  });
  const comSelos = (selos: Json[], item: Json = itemValido): Json => ({
    selos,
    ...catalogoComItem(item),
  });

  it('aceita selos válidos e imagem SVG', () => {
    const resultado = catalogoSchema.safeParse(
      comSelos([selo(), selo({ id: 'outro1', nome: 'Outro', imagem: 'uploads/outro.svg' })]),
    );
    expect(resultado.success).toBe(true);
    expect(resultado.data?.selos).toHaveLength(2);
  });

  it.each([
    ['nome vazio', selo({ nome: '  ' }), 'Informe o nome do selo.'],
    ['nome com 41 caracteres', selo({ nome: 'a'.repeat(41) }), 'O nome do selo deve ter até 40'],
    ['imagem .gif', selo({ imagem: 'uploads/selo.gif' }), 'Use logotipo JPEG, PNG, WebP ou SVG.'],
    ['id fora do padrão', selo({ id: 'Mix-24!' }), 'Identificador do selo inválido'],
    ['sem imagem', selo({ imagem: '' }), 'Envie um arquivo.'],
    ['imagem ainda não enviada (undefined)', selo({ imagem: undefined }), 'Envie um arquivo.'],
  ])('rejeita selo com %s', (_caso, dados, esperado) => {
    const msgs = mensagens(catalogoSchema.safeParse(comSelos([dados])));
    expect(msgs.some((m) => m.startsWith(esperado))).toBe(true);
  });

  it('rejeita campo desconhecido no selo', () => {
    expect(catalogoSchema.safeParse(comSelos([selo({ cor: '#000000' })])).success).toBe(false);
  });

  it('aceita até 10 selos e rejeita o 11º', () => {
    const lista = (n: number) =>
      Array.from({ length: n }, (_, i) => selo({ id: `selo${i}`, nome: `Selo ${i}` }));
    expect(catalogoSchema.safeParse(comSelos(lista(10))).success).toBe(true);
    expect(mensagens(catalogoSchema.safeParse(comSelos(lista(11))))).toContain(
      'O catálogo pode ter até 10 selos.',
    );
  });

  it('rejeita nome repetido sem diferenciar maiúsculas e acentos', () => {
    const resultado = catalogoSchema.safeParse(
      comSelos([
        selo({ id: 'a1', nome: 'mix24' }),
        selo({ id: 'a2', nome: 'Mix24' }),
        selo({ id: 'a3', nome: 'Pão' }),
        selo({ id: 'a4', nome: 'pao' }),
      ]),
    );
    expect(resultado.success).toBe(false);
    const caminhos = resultado.error!.issues.map((i) => i.path.join('.'));
    expect(caminhos).toEqual(['selos.1.nome', 'selos.3.nome']);
    expect(resultado.error!.issues[0]!.message).toBe(
      'Já existe um selo chamado "mix24". Use outro nome.',
    );
  });

  it('rejeita id repetido', () => {
    const resultado = catalogoSchema.safeParse(
      comSelos([selo({ nome: 'Um' }), selo({ nome: 'Dois' })]),
    );
    expect(resultado.success).toBe(false);
    expect(resultado.error!.issues[0]!.path.join('.')).toBe('selos.1.id');
    expect(resultado.error!.issues[0]!.message).toBe(
      'Dois selos com o mesmo identificador; remova um deles e cadastre de novo.',
    );
  });

  it('aceita item sem selo, com selo vazio, com selo existente e com selo removido', () => {
    const semSelo: Json = { ...itemValido };
    for (const [item, esperado] of [
      [semSelo, undefined],
      [{ ...itemValido, selo: '' }, undefined],
      [{ ...itemValido, selo: 'mix24abc' }, 'mix24abc'],
      [{ ...itemValido, selo: 'removido1' }, 'removido1'],
    ] as const) {
      const resultado = catalogoSchema.safeParse(comSelos([selo()], item));
      expect(resultado.success).toBe(true);
      expect(resultado.data?.categorias[0]?.itens[0]?.selo).toBe(esperado);
    }
  });
});

describe('título e ícone da página (feature 003)', () => {
  const site = (extra: Json) =>
    siteSchema.safeParse({ ...lerFixture<Json>('site.json'), ...extra });

  it('aceita site sem os campos novos', () => {
    const { tituloPagina, iconePagina, ...semCampos } = lerFixture<Json>('site.json');
    void tituloPagina;
    void iconePagina;
    const resultado = siteSchema.safeParse(semCampos);
    expect(resultado.success).toBe(true);
    expect(resultado.data?.tituloPagina).toBeUndefined();
    expect(resultado.data?.iconePagina).toBeUndefined();
  });

  it('tira os espaços das pontas do título', () => {
    expect(site({ tituloPagina: '  Menu  ' }).data?.tituloPagina).toBe('Menu');
  });

  it.each([[''], ['   '], [null]])('título %j conta como não preenchido', (valor) => {
    const resultado = site({ tituloPagina: valor });
    expect(resultado.success).toBe(true);
    expect(resultado.data?.tituloPagina).toBeUndefined();
  });

  it('aceita título de 60 caracteres e recusa 61', () => {
    expect(site({ tituloPagina: 'a'.repeat(60) }).success).toBe(true);
    expect(mensagens(site({ tituloPagina: 'a'.repeat(61) }))).toEqual([
      'O título da página deve ter até 60 caracteres.',
    ]);
  });

  it.each([['a\nb'], ['a\r\nb']])('recusa título com quebra de linha (%j)', (valor) => {
    expect(mensagens(site({ tituloPagina: valor }))).toEqual([
      'O título da página deve ter uma linha só.',
    ]);
  });

  it('mantém caracteres especiais do título', () => {
    expect(site({ tituloPagina: 'Café & Cia <24h> "já"' }).data?.tituloPagina).toBe(
      'Café & Cia <24h> "já"',
    );
  });

  it.each([
    ['uploads/icone.png'],
    ['uploads/icone.jpg'],
    ['uploads/icone.jpeg'],
    ['uploads/icone.webp'],
    ['uploads/icone.svg'],
  ])('aceita ícone %s', (caminho) => {
    expect(site({ iconePagina: caminho }).success).toBe(true);
  });

  it.each([['uploads/icone.gif'], ['uploads/favicon.ico'], ['uploads/icone.pdf']])(
    'recusa ícone %s',
    (caminho) => {
      expect(mensagens(site({ iconePagina: caminho }))).toEqual([
        'Use ícone JPEG, PNG, WebP ou SVG.',
      ]);
    },
  );

  it.each([['icone.png'], ['uploads/../x.png']])(
    'recusa ícone fora de uploads/ (%s)',
    (caminho) => {
      expect(mensagens(site({ iconePagina: caminho }))[0]).toContain('pasta uploads/');
    },
  );

  it('ícone vazio conta como não preenchido', () => {
    expect(site({ iconePagina: '' }).data?.iconePagina).toBeUndefined();
  });
});
