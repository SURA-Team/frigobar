import { describe, expect, it } from 'vitest';
import {
  avisosDoRascunho,
  campoAmigavel,
  errosDoRascunho,
  mesclarConteudo,
} from '../../../src/admin/preview/mesclarConteudo';
import { conteudoPublicado } from '../../../src/content/load';
import { lerFixture } from '../helpers';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

describe('mesclarConteudo', () => {
  it('o rascunho substitui só o arquivo em edição', () => {
    const rascunho = { categorias: [{ nome: 'Novidades', icone: 'star', itens: [] }] };
    const resultado = mesclarConteudo(conteudoPublicado, rascunho, 'catalogo');
    expect(resultado.catalogo.categorias.map((c) => c.nome)).toEqual(['Novidades']);
    expect(resultado.site).toBe(conteudoPublicado.site);
    expect(resultado.tema).toBe(conteudoPublicado.tema);

    const tema = lerFixture<Json>('theme.json');
    tema.cores.principal = '#7A1F1F';
    const comTema = mesclarConteudo(conteudoPublicado, tema, 'tema');
    expect(comTema.tema.cores.principal).toBe('#7A1F1F');
    expect(comTema.catalogo).toBe(conteudoPublicado.catalogo);
  });

  it('dados incompletos não quebram a renderização', () => {
    const rascunho = {
      categorias: [
        {
          nome: '',
          icone: 'inexistente',
          itens: [{ nome: 'Novo item', preco: '', etiquetas: ['picante', 'novo', 'novo'] }, null],
        },
      ],
    };
    const { catalogo } = mesclarConteudo(conteudoPublicado, rascunho, 'catalogo');
    const categoria = catalogo.categorias[0]!;
    expect(categoria).toMatchObject({ nome: '', icone: 'package', visivel: true });
    expect(categoria.itens).toEqual([
      {
        nome: 'Novo item',
        descricao: undefined,
        preco: undefined,
        foto: undefined,
        etiquetas: ['novo'],
        visivel: true,
      },
    ]);

    const tema = mesclarConteudo(conteudoPublicado, { cores: { fundo: '#FFF' } }, 'tema').tema;
    expect(tema.cores.fundo).toBe(conteudoPublicado.tema.cores.fundo);
    expect(tema.fontes).toEqual(conteudoPublicado.tema.fontes);

    const site = mesclarConteudo(conteudoPublicado, undefined, 'site').site;
    expect(site.logo).toBe(conteudoPublicado.site.logo);
  });
});

describe('errosDoRascunho', () => {
  it('lista vazia para o conteúdo de teste', () => {
    expect(errosDoRascunho('catalogo', lerFixture('catalog.json'))).toEqual([]);
    expect(errosDoRascunho('tema', lerFixture('theme.json'))).toEqual([]);
    expect(errosDoRascunho('site', lerFixture('site.json'))).toEqual([]);
  });

  it('acusa nome de categoria repetido e campo obrigatório vazio', () => {
    const catalogo = lerFixture<Json>('catalog.json');
    catalogo.categorias[1].nome = 'bebidas';
    catalogo.categorias[2].itens[0].nome = '';
    const erros = errosDoRascunho('catalogo', catalogo);
    expect(erros.map((e) => e.campo)).toEqual([
      'categorias[2].itens[0].nome',
      'categorias[1].nome',
    ]);
    expect(erros[1]!.mensagem).toContain('Já existe uma categoria chamada "Bebidas"');
  });

  it('contraste baixo não é erro: vira aviso só no arquivo em que importa (feature 006)', () => {
    const tema = lerFixture<Json>('theme.json');
    tema.cores.texto = '#999999';
    expect(errosDoRascunho('tema', tema)).toEqual([]);
    const conteudo = mesclarConteudo(conteudoPublicado, tema, 'tema');
    expect(avisosDoRascunho(conteudo, 'tema')).toEqual([
      expect.stringMatching(/^Texto sobre o fundo: contraste 2,85:1, abaixo do mínimo de 4,50:1/),
    ]);
    expect(avisosDoRascunho(conteudo, 'site')).toEqual([]);
    expect(avisosDoRascunho(conteudo, 'catalogo')).toEqual([]);
  });

  it('campos novos do tema: válidos entram, vazios e inválidos viram padrão', () => {
    const tema = lerFixture<Json>('theme.json');
    Object.assign(tema.cores, {
      botao: '#E82429',
      textoBotao: '#FFFFFF',
      etiqueta: '',
      textoEtiqueta: 'vermelho',
      intensidadeVeu: '40',
    });
    const { cores } = mesclarConteudo(conteudoPublicado, tema, 'tema').tema;
    expect(cores).toMatchObject({ botao: '#E82429', textoBotao: '#FFFFFF', intensidadeVeu: 40 });
    expect(cores.etiqueta).toBeUndefined();
    expect(cores.textoEtiqueta).toBeUndefined();
  });

  it('descreve o campo de forma amigável para o administrador', () => {
    expect(campoAmigavel('categorias[1].itens[0].preco')).toBe('Categoria 2 › item 1 › preço');
    expect(campoAmigavel('contatos.whatsapp')).toBe('Contatos › WhatsApp');
    expect(campoAmigavel('selos[1].nome')).toBe('Selo 2 › nome');
  });

  it('acusa nome de selo repetido (o painel não compara entre selos)', () => {
    const catalogo = lerFixture<Json>('catalog.json');
    catalogo.selos[1].nome = 'MIX24';
    const erros = errosDoRascunho('catalogo', catalogo);
    expect(erros).toEqual([
      {
        arquivo: 'catalog.json',
        campo: 'selos[1].nome',
        mensagem: 'Já existe um selo chamado "mix24". Use outro nome.',
      },
    ]);
  });
});

describe('selos no rascunho (feature 002)', () => {
  it('ignora selo incompleto e mantém a escolha do item', () => {
    const catalogo = lerFixture<Json>('catalog.json');
    catalogo.selos.push({ id: 'novo1', nome: 'Sem imagem' });
    catalogo.selos.push({ nome: 'Sem id', imagem: 'uploads/x.png' });
    const resultado = mesclarConteudo(conteudoPublicado, catalogo, 'catalogo');
    expect(resultado.catalogo.selos.map((s) => s.id)).toEqual(['mix24abc', 'parceiro2']);
    expect(resultado.catalogo.categorias[0]!.itens[0]!.selo).toBe('mix24abc');
  });

  it('selo vazio no item vira "sem selo"', () => {
    const catalogo = lerFixture<Json>('catalog.json');
    catalogo.categorias[0].itens[0].selo = '';
    const resultado = mesclarConteudo(conteudoPublicado, catalogo, 'catalogo');
    expect(resultado.catalogo.categorias[0]!.itens[0]!.selo).toBeUndefined();
  });
});

describe('avisos de pagamento no rascunho (feature 007)', () => {
  it('aviso-padrão incompleto fica fora da lista; o item com { padrao } resolve no detalhe', () => {
    const catalogo = lerFixture<Json>('catalog.json');
    catalogo.avisos.push({ id: 'semtexto', nome: 'Sem texto', texto: '  ' });
    catalogo.avisos.push({ nome: 'Sem id', texto: 'Algum texto' });
    const resultado = mesclarConteudo(conteudoPublicado, catalogo, 'catalogo');
    expect(resultado.catalogo.avisos.map((a) => a.id)).toEqual(['recepcao', 'autoatendimento']);
    const castanhas = resultado.catalogo.categorias
      .flatMap((c) => c.itens)
      .find((i) => i.nome.startsWith('Mix de castanhas'))!;
    expect(castanhas.aviso).toEqual({ padrao: 'autoatendimento' });
  });

  it('texto puro da seção vira { texto }; aviso vazio ou incompleto vira "sem aviso"', () => {
    const catalogo = lerFixture<Json>('catalog.json');
    catalogo.secoes[0].aviso = ' Consulte a recepção. ';
    const itens = catalogo.categorias[0].itens;
    itens[0].aviso = '';
    itens[1].aviso = { padrao: '' };
    itens[2].aviso = { titulo: 'Só título', texto: '' };
    itens[3].aviso = { titulo: ' Pagamento ', texto: ' No balcão. ' };
    const resultado = mesclarConteudo(conteudoPublicado, catalogo, 'catalogo');
    expect(resultado.catalogo.secoes[0]!.aviso).toEqual({ texto: 'Consulte a recepção.' });
    const [a, b, c, d] = resultado.catalogo.categorias[0]!.itens;
    expect([a!.aviso, b!.aviso, c!.aviso]).toEqual([undefined, undefined, undefined]);
    expect(d!.aviso).toEqual({ titulo: 'Pagamento', texto: 'No balcão.' });
  });

  it('texto próprio vazio é o erro que o painel mostra (o campo também bloqueia)', () => {
    const catalogo = lerFixture<Json>('catalog.json');
    catalogo.avisos[0].texto = '';
    const erros = errosDoRascunho('catalogo', catalogo);
    expect(erros.map((e) => e.mensagem)).toContain('Escreva o texto do aviso.');
  });
});

describe('ícone e título no rascunho (feature 003)', () => {
  it('repassa título e ícone preenchidos', () => {
    const rascunho = {
      ...lerFixture<Json>('site.json'),
      tituloPagina: 'Menu · Andrade Hotéis',
      iconePagina: 'uploads/icone-largo.png',
    };
    const { site } = mesclarConteudo(conteudoPublicado, rascunho, 'site');
    expect(site.tituloPagina).toBe('Menu · Andrade Hotéis');
    expect(site.iconePagina).toBe('uploads/icone-largo.png');
  });

  it('o aviso da pré-visualização usa o nome do campo no painel', () => {
    expect(campoAmigavel('tituloPagina')).toBe('Título da página');
    expect(campoAmigavel('iconePagina')).toBe('Ícone da página');
  });

  it('campos vazios viram "não preenchido"', () => {
    const rascunho = { ...lerFixture<Json>('site.json'), tituloPagina: '', iconePagina: '' };
    const { site } = mesclarConteudo(conteudoPublicado, rascunho, 'site');
    expect(site.tituloPagina).toBeUndefined();
    expect(site.iconePagina).toBeUndefined();
  });

  it('seções do rascunho (feature 005): só com id válido e nome; cor inválida vira ausente', () => {
    const rascunho = {
      secoes: [
        { id: 'frigo001', nome: ' Frigobar ', apresentacao: 'lista', destaque: 'No seu quarto' },
        {
          id: 'mix24001',
          nome: 'MIX 24',
          apresentacao: 'x',
          cor: 'vermelho',
          corApoio: '#F37B20',
          textoSobreCor: 'branco',
        },
        { id: '', nome: 'Sem id' },
        { id: 'semnome1', nome: '' },
      ],
      categorias: [
        {
          nome: 'Bebidas',
          nomeCurto: 'Beb',
          secao: 'mix24001',
          descricao: 'No quarto',
          icone: 'cup-soda',
          itens: [{ nome: 'Chá', disponibilidade: 'Só no Rio' }],
        },
      ],
    };
    const { catalogo } = mesclarConteudo(conteudoPublicado, rascunho, 'catalogo');
    expect(catalogo.secoes.map((s) => s.id)).toEqual(['frigo001', 'mix24001']);
    // Feature 007: a pílula da faixa saiu das seções (agora em Textos → Textos das seções).
    expect(catalogo.secoes[0]).toMatchObject({ nome: 'Frigobar', apresentacao: 'lista' });
    expect('destaque' in catalogo.secoes[0]!).toBe(false);
    expect(catalogo.secoes[1]).toMatchObject({
      apresentacao: 'grade',
      corApoio: '#F37B20',
      textoSobreCor: 'branco',
    });
    expect(catalogo.secoes[0]!.textoSobreCor).toBe('auto');
    expect(catalogo.secoes[1]!.cor).toBeUndefined();
    expect(catalogo.categorias[0]).toMatchObject({
      nomeCurto: 'Beb',
      secao: 'mix24001',
      descricao: 'No quarto',
    });
    expect(catalogo.categorias[0]!.itens[0]!.disponibilidade).toBe('Só no Rio');
  });
});

describe('textos no rascunho de Textos e contatos (feature 007)', () => {
  it('textos preenchidos valem na pré-visualização; vazios e inválidos usam o padrão', () => {
    const site = lerFixture<Json>('site.json');
    site.textos = {
      contagemVarios: 'Achamos {n}',
      verTodos: 'Ver todos', // sem {n}: inválido, a pré-visualização usa o padrão
      fechar: '   ',
      etiquetas: { vegano: 'Plant-based' },
    };
    site.textosSecoes = [{ secao: 'loja', titulo: 'Loja nova' }, { titulo: 'sem seção escolhida' }];
    const { site: resultado } = mesclarConteudo(conteudoPublicado, site, 'site');
    expect(resultado.textos.contagemVarios).toBe('Achamos {n}');
    expect(resultado.textos.verTodos).toBe('Ver os {n} itens');
    expect(resultado.textos.fechar).toBe('Fechar');
    expect(resultado.textos.etiquetas.vegano).toBe('Plant-based');
    expect(resultado.textosSecoes).toEqual([
      { secao: 'loja', titulo: 'Loja nova', descricao: undefined, destaque: undefined },
    ]);
  });

  it('erro de marcador aparece com o rótulo do painel', () => {
    const site = lerFixture<Json>('site.json');
    site.textos = { verTodos: 'Ver todos' };
    const erros = errosDoRascunho('site', site);
    expect(erros).toHaveLength(1);
    expect(campoAmigavel(erros[0]!.campo!)).toBe(
      'Textos da página › Catálogo · Botão para ver todos os itens da categoria',
    );
    expect(erros[0]!.mensagem).toBe('Inclua {n} onde entra o número, ex.: Ver os {n} itens');
  });
});
