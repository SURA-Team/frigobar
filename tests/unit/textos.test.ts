/**
 * Feature 007: textos editáveis (schema, padrões, marcadores, textos das faixas), avisos de
 * pagamento (avisos-padrão e `aviso` no item e na seção), ícone próprio e caminhos de mídia.
 */
import { describe, expect, it } from 'vitest';
import { atribuirSlugs, resolverAviso } from '../../src/content/derive';
import { catalogoSchema, siteSchema } from '../../src/content/schema';
import { aplicarTextosSecoes, partesComMarcador, preencher } from '../../src/content/textos';
import {
  dicaDoCampo,
  padraoMarcadores,
  TEXTOS_PAGINA_PADRAO,
  TEXTOS_PADRAO,
} from '../../src/content/textosPadrao';
import { lerFixture } from './helpers';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const site = (extra: Json) => ({ ...lerFixture<Json>('site.json'), ...extra });
const mensagens = (r: { error?: { issues: { message: string }[] } }) =>
  r.error?.issues.map((i) => i.message) ?? [];

describe('textos da página (site.json → textos)', () => {
  it('sem `textos`, a página recebe todos os padrões (texto de antes da feature)', () => {
    const { textos } = siteSchema.parse(site({}));
    expect(textos).toEqual(TEXTOS_PAGINA_PADRAO);
    expect(textos.rotuloBusca).toBe('Buscar itens');
    expect(textos.verTodosAcessivel).toBe('Ver os {n} itens de {categoria}');
    expect(textos.tituloAviso).toBe('');
    expect(textos.etiquetas.cafeina).toBe('Contém cafeína');
  });

  it('campo vazio ou só com espaços volta ao padrão; preenchido é aparado', () => {
    const { textos } = siteSchema.parse(
      site({ textos: { rotuloBusca: '  ', dicaBusca: ' O que você procura? ', fechar: null } }),
    );
    expect(textos.rotuloBusca).toBe(TEXTOS_PADRAO.rotuloBusca);
    expect(textos.dicaBusca).toBe('O que você procura?');
    expect(textos.fechar).toBe('Fechar');
  });

  it('nome acessível de "Ver os itens" acompanha o texto do botão quando fica vazio', () => {
    const { textos } = siteSchema.parse(site({ textos: { verTodos: 'Mostrar os {n}' } }));
    expect(textos.verTodosAcessivel).toBe('Mostrar os {n} de {categoria}');
  });

  it('etiqueta renomeada; as outras continuam com o nome padrão', () => {
    const { textos } = siteSchema.parse(
      site({ textos: { etiquetas: { cafeina: 'Com cafeína' } } }),
    );
    expect(textos.etiquetas.cafeina).toBe('Com cafeína');
    expect(textos.etiquetas.vegano).toBe('Vegano');
  });

  it.each([
    [
      'contagemVarios',
      'achamos alguns',
      'Inclua {n} onde entra o número, ex.: {n} itens encontrados',
    ],
    ['semResultado', 'Nada encontrado', 'Inclua {termo} onde entra o termo buscado'],
    ['textoRamal', 'Disque o ramal', 'Inclua {ramal} onde entra o número do ramal'],
    ['verTodosAcessivel', 'Ver os {n} itens', 'Inclua {categoria} onde entra o nome da categoria'],
  ])('%s sem o marcador obrigatório é recusado com exemplo', (campo, valor, esperado) => {
    const resultado = siteSchema.safeParse(site({ textos: { [campo]: valor } }));
    expect(resultado.success).toBe(false);
    expect(mensagens(resultado).join(' ')).toContain(esperado);
  });

  it('recusa texto acima do limite, etiqueta desconhecida e etiqueta longa', () => {
    expect(mensagens(siteSchema.safeParse(site({ textos: { fechar: 'x'.repeat(21) } })))).toEqual([
      'Este texto deve ter até 20 caracteres.',
    ]);
    expect(siteSchema.safeParse(site({ textos: { etiquetas: { picante: 'X' } } })).success).toBe(
      false,
    );
    expect(
      mensagens(siteSchema.safeParse(site({ textos: { etiquetas: { novo: 'x'.repeat(25) } } }))),
    ).toEqual(['O nome da etiqueta deve ter até 24 caracteres.']);
    expect(siteSchema.safeParse(site({ textos: { campoNovo: 'x' } })).success).toBe(false);
  });

  it('pattern do painel aceita vazio ou texto com o marcador e recusa sem ele', () => {
    const regex = new RegExp(padraoMarcadores('verTodosAcessivel')!);
    expect(regex.test('')).toBe(true);
    expect(regex.test('Ver {n} de {categoria}')).toBe(true);
    expect(regex.test('Ver\n{categoria} ({n})')).toBe(true);
    expect(regex.test('Ver {n}')).toBe(false);
    expect(padraoMarcadores('fechar')).toBeUndefined();
    expect(dicaDoCampo('contagemVarios')).toBe(
      'Vazio = {n} itens encontrados Use {n} onde entra o número.',
    );
  });
});

describe('preencher e partesComMarcador', () => {
  it('troca os marcadores conhecidos; marcador sem valor ou desconhecido fica como texto', () => {
    expect(preencher('{n} itens de {categoria}', { n: 3, categoria: 'Bebidas' })).toBe(
      '3 itens de Bebidas',
    );
    expect(preencher('Para “{termo}” {nome}', {})).toBe('Para “{termo}” {nome}');
  });

  it('separa o valor do marcador para destacar (ramal em negrito)', () => {
    expect(partesComMarcador('Disque o ramal {ramal} agora', 'ramal', '9')).toEqual([
      { texto: 'Disque o ramal ', marcador: false },
      { texto: '9', marcador: true },
      { texto: ' agora', marcador: false },
    ]);
    expect(partesComMarcador('{ramal}', 'ramal', '12')).toEqual([{ texto: '12', marcador: true }]);
  });
});

describe('textos das seções (site.json → textosSecoes)', () => {
  it('aplica título, descrição e pílula na seção de mesmo id; órfão é ignorado', () => {
    const secoes = aplicarTextosSecoes(
      [{ id: 'a' }, { id: 'b' }],
      [
        { secao: 'a', titulo: 'Título A', destaque: 'Pílula' },
        { secao: 'apagada', titulo: 'Some' },
      ],
    );
    expect(secoes).toEqual([{ id: 'a', titulo: 'Título A', destaque: 'Pílula' }, { id: 'b' }]);
  });

  it('schema: seção obrigatória, limites e seção repetida', () => {
    expect(siteSchema.parse(site({ textosSecoes: undefined })).textosSecoes).toEqual([]);
    const repetida = siteSchema.safeParse(
      site({ textosSecoes: [{ secao: 'a', titulo: 'x' }, { secao: 'a' }] }),
    );
    expect(mensagens(repetida)).toEqual(['Esta seção já tem textos.']);
    expect(mensagens(siteSchema.safeParse(site({ textosSecoes: [{ secao: '' }] })))).toEqual([
      'Escolha a seção.',
    ]);
    expect(
      mensagens(
        siteSchema.safeParse(site({ textosSecoes: [{ secao: 'a', destaque: 'x'.repeat(25) }] })),
      ),
    ).toEqual(['A pílula de destaque deve ter até 24 caracteres.']);
  });
});

const catalogo = (extra: Json) => ({
  categorias: [{ nome: 'Bebidas', icone: 'cup-soda', itens: [{ nome: 'Água' }] }],
  ...extra,
});

describe('avisos de pagamento (catalog.json)', () => {
  const avisos = [
    { id: 'recepcao', nome: 'Pago na recepção', texto: 'Consulte a recepção.' },
    { id: 'auto', nome: 'Autoatendimento', titulo: 'Pagamento', texto: 'Pague antes.' },
  ];

  it('três formas de `aviso`: texto puro (antigo) vira { texto }, aviso-padrão e texto próprio', () => {
    const resultado = catalogoSchema.parse(
      catalogo({
        avisos,
        secoes: [
          { id: 'sec1', nome: 'Um', aviso: 'Texto antigo' },
          { id: 'sec2', nome: 'Dois', aviso: { padrao: 'recepcao' } },
          { id: 'sec3', nome: 'Três', aviso: { titulo: 'Atenção', texto: 'Próprio' } },
          { id: 'sec4', nome: 'Quatro', aviso: { padrao: '', titulo: '', texto: '' } },
        ],
      }),
    );
    expect(resultado.secoes.map((s) => s.aviso)).toEqual([
      { texto: 'Texto antigo' },
      { padrao: 'recepcao' },
      { titulo: 'Atenção', texto: 'Próprio' },
      undefined,
    ]);
  });

  it.each([
    [{ padrao: 'recepcao', texto: 'x' }, 'Escolha aviso-padrão ou texto próprio.'],
    [{ titulo: 'Só título' }, 'Escreva o texto do aviso.'],
    [{ texto: 'x'.repeat(301) }, 'O texto do aviso deve ter até 300 caracteres.'],
  ])('aviso inválido no item: %j', (aviso, esperado) => {
    const resultado = catalogoSchema.safeParse(
      catalogo({
        categorias: [{ nome: 'B', icone: 'cup-soda', itens: [{ nome: 'Água', aviso }] }],
      }),
    );
    expect(mensagens(resultado)).toContain(esperado);
  });

  it('aviso-padrão: texto obrigatório, nome e id únicos', () => {
    expect(
      mensagens(
        catalogoSchema.safeParse(catalogo({ avisos: [{ id: 'a', nome: 'A', texto: '' }] })),
      ),
    ).toEqual(['Escreva o texto do aviso.']);
    const repetidos = catalogoSchema.safeParse(
      catalogo({
        avisos: [
          { id: 'a', nome: 'Recepção', texto: 'x' },
          { id: 'a', nome: 'recepcao', texto: 'y' },
        ],
      }),
    );
    expect(mensagens(repetidos)).toEqual([
      'Já existe um aviso-padrão chamado "Recepção". Use outro nome.',
      'Dois avisos-padrão com o mesmo identificador; remova um deles e cadastre de novo.',
    ]);
  });

  it('título, descrição e pílula na seção são recusados com mensagem que aponta para Textos', () => {
    const resultado = catalogoSchema.safeParse(
      catalogo({
        secoes: [{ id: 's1', nome: 'S', titulo: 'Faixa', descricao: 'D', destaque: 'P' }],
      }),
    );
    expect(mensagens(resultado)).toEqual([
      'O título da faixa agora fica em Textos → Textos das seções.',
      'A descrição da faixa agora fica em Textos → Textos das seções.',
      'A pílula de destaque agora fica em Textos → Textos das seções.',
    ]);
  });

  it('resolverAviso: item → seção → nenhum; aviso-padrão excluído passa para o nível seguinte', () => {
    const daSecao = { aviso: { padrao: 'recepcao' } };
    expect(resolverAviso({}, daSecao, avisos)).toEqual({ texto: 'Consulte a recepção.' });
    expect(resolverAviso({ aviso: { padrao: 'auto' } }, daSecao, avisos)).toEqual({
      titulo: 'Pagamento',
      texto: 'Pague antes.',
    });
    expect(resolverAviso({ aviso: { padrao: 'apagado' } }, daSecao, avisos)).toEqual({
      texto: 'Consulte a recepção.',
    });
    expect(resolverAviso({ aviso: { texto: 'Próprio' } }, daSecao, avisos)).toEqual({
      texto: 'Próprio',
    });
    expect(resolverAviso({}, { aviso: { padrao: 'apagado' } }, avisos)).toBeUndefined();
    expect(resolverAviso({}, undefined, avisos)).toBeUndefined();
  });

  it('atribuirSlugs preenche avisoExibido de cada item', () => {
    const resultado = catalogoSchema.parse(
      catalogo({
        avisos,
        secoes: [{ id: 'sec1', nome: 'Um', aviso: { padrao: 'recepcao' } }],
        categorias: [
          {
            nome: 'Bebidas',
            icone: 'cup-soda',
            secao: 'sec1',
            itens: [{ nome: 'Água' }, { nome: 'Suco', aviso: { padrao: 'auto' } }],
          },
          { nome: 'Sem seção', icone: 'package', itens: [{ nome: 'Avulso' }] },
        ],
      }),
    );
    const [bebidas, semSecao] = atribuirSlugs(resultado);
    expect(bebidas!.itens.map((i) => i.avisoExibido)).toEqual([
      { texto: 'Consulte a recepção.' },
      { titulo: 'Pagamento', texto: 'Pague antes.' },
    ]);
    expect(semSecao!.itens[0]!.avisoExibido).toBeUndefined();
  });

  it('aviso-padrão excluído e ainda em uso: o conteúdo é válido e o item cai no aviso da seção (C11)', () => {
    const resultado = catalogoSchema.safeParse(
      catalogo({
        avisos: avisos.filter((a) => a.id !== 'auto'),
        secoes: [{ id: 'sec1', nome: 'Um', aviso: { padrao: 'recepcao' } }],
        categorias: [
          {
            nome: 'Bebidas',
            icone: 'cup-soda',
            secao: 'sec1',
            itens: [{ nome: 'Suco', aviso: { padrao: 'auto' } }],
          },
        ],
      }),
    );
    expect(resultado.success).toBe(true);
    const [bebidas] = atribuirSlugs(resultado.data!);
    expect(bebidas!.itens[0]!.avisoExibido).toEqual({ texto: 'Consulte a recepção.' });
  });
});

describe('ícone próprio e caminhos de mídia', () => {
  it('iconeArquivo SVG ou PNG; tipo derivado da extensão', () => {
    const resultado = catalogoSchema.parse(
      catalogo({
        categorias: [
          { nome: 'A', icone: 'cup-soda', iconeArquivo: 'uploads/a.svg', itens: [] },
          { nome: 'B', icone: 'cup-soda', iconeArquivo: 'uploads/b.PNG', itens: [] },
          { nome: 'C', icone: 'cup-soda', iconeArquivo: '', itens: [] },
        ],
      }),
    );
    expect(atribuirSlugs(resultado).map((c) => c.iconeArquivo)).toEqual([
      { caminho: 'uploads/a.svg', tipo: 'svg' },
      { caminho: 'uploads/b.PNG', tipo: 'png' },
      undefined,
    ]);
  });

  it('recusa ícone em outro formato', () => {
    const resultado = catalogoSchema.safeParse(
      catalogo({ categorias: [{ nome: 'A', icone: 'cup-soda', iconeArquivo: 'uploads/a.jpg' }] }),
    );
    expect(mensagens(resultado)).toEqual(['Use ícone SVG ou PNG.']);
  });

  it('caminho com barra no início é normalizado para uploads/...', () => {
    expect(siteSchema.parse(site({ logo: '/uploads/logo.svg' })).logo).toBe('uploads/logo.svg');
  });
});
