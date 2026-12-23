import { cpSync, mkdtempSync, readFileSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  analisarConteudo,
  semIconesInvalidos,
  validarConteudo,
} from '../../scripts/validate-content';
import { catalogoSchema } from '../../src/content/schema';
import { DIR_FIXTURES } from './helpers';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

let raiz: string;
let dirConteudo: string;
let dirUploads: string;

function ler(nome: string): Json {
  return JSON.parse(readFileSync(path.join(dirConteudo, nome), 'utf8'));
}
function gravar(nome: string, dados: Json): void {
  writeFileSync(path.join(dirConteudo, nome), JSON.stringify(dados));
}
function validar() {
  return validarConteudo({ dirConteudo, dirUploads });
}

beforeEach(() => {
  raiz = mkdtempSync(path.join(tmpdir(), 'frigobar-validacao-'));
  cpSync(DIR_FIXTURES, raiz, { recursive: true });
  dirConteudo = path.join(raiz, 'content');
  dirUploads = path.join(raiz, 'uploads');
});

afterEach(() => {
  rmSync(raiz, { recursive: true, force: true });
});

describe('validarConteudo', () => {
  it('aprova o conteúdo de teste', () => {
    expect(validar()).toEqual([]);
  });

  it('reporta arquivo referenciado inexistente com o caminho do campo', () => {
    const catalogo = ler('catalog.json');
    catalogo.categorias[0].itens[0].foto = 'uploads/nao-existe.jpg';
    gravar('catalog.json', catalogo);
    expect(validar()).toEqual([
      {
        arquivo: 'catalog.json',
        campo: 'categorias[0].itens[0].foto',
        mensagem: expect.stringContaining('"uploads/nao-existe.jpg" não foi encontrado'),
      },
    ]);
  });

  it('recusa foto acima de 10 MB', () => {
    truncateSync(path.join(dirUploads, 'agua.jpg'), 10 * 1024 * 1024 + 1); // arquivo esparso
    const erros = validar();
    expect(erros).toHaveLength(1);
    expect(erros[0]!.mensagem).toContain('o limite é 10,0 MB');
  });

  it('reporta imagem de selo inexistente no campo do selo', () => {
    const catalogo = ler('catalog.json');
    catalogo.selos[0].imagem = 'uploads/selo-sumiu.png';
    gravar('catalog.json', catalogo);
    expect(validar()).toEqual([
      {
        arquivo: 'catalog.json',
        campo: 'selos[0].imagem',
        mensagem: expect.stringContaining('"uploads/selo-sumiu.png" não foi encontrado'),
      },
    ]);
  });

  it('reporta ícone da página inexistente no campo iconePagina', () => {
    const site = ler('site.json');
    site.iconePagina = 'uploads/icone-sumiu.png';
    gravar('site.json', site);
    expect(validar()).toEqual([
      {
        arquivo: 'site.json',
        campo: 'iconePagina',
        mensagem: expect.stringContaining('"uploads/icone-sumiu.png" não foi encontrado'),
      },
    ]);
  });

  it('recusa ícone da página acima de 10 MB', () => {
    const site = ler('site.json');
    site.iconePagina = 'uploads/icone-largo.png';
    gravar('site.json', site);
    truncateSync(path.join(dirUploads, 'icone-largo.png'), 10 * 1024 * 1024 + 1);
    const erros = validar();
    expect(erros).toHaveLength(1);
    expect(erros[0]).toMatchObject({ campo: 'iconePagina' });
    expect(erros[0]!.mensagem).toContain('o limite é 10,0 MB');
  });

  it('aprova o conteúdo sem ícone da página', () => {
    const site = ler('site.json');
    delete site.iconePagina;
    gravar('site.json', site);
    expect(validar()).toEqual([]);
  });

  it('recusa imagem de selo acima de 10 MB', () => {
    truncateSync(path.join(dirUploads, 'selo-largo.png'), 10 * 1024 * 1024 + 1);
    const erros = validar();
    expect(erros).toHaveLength(1);
    expect(erros[0]).toMatchObject({ arquivo: 'catalog.json', campo: 'selos[0].imagem' });
    expect(erros[0]!.mensagem).toContain('o limite é 10,0 MB');
  });

  it('aceita item com selo removido (referência órfã)', () => {
    const catalogo = ler('catalog.json');
    catalogo.selos = [];
    gravar('catalog.json', catalogo);
    expect(validar()).toEqual([]);
  });

  it('recusa fonte própria acima de 2 MB', () => {
    const fonte = path.join(dirUploads, 'marca.woff2');
    writeFileSync(fonte, '');
    truncateSync(fonte, 2 * 1024 * 1024 + 1);
    const tema = ler('theme.json');
    tema.fontes.textos = { origem: 'propria', nome: 'Marca', arquivo: 'uploads/marca.woff2' };
    gravar('theme.json', tema);
    const erros = validar();
    expect(erros).toHaveLength(1);
    expect(erros[0]).toMatchObject({ arquivo: 'theme.json', campo: 'fontes.textos.arquivo' });
    expect(erros[0]!.mensagem).toContain('o limite é 2,0 MB');
  });

  it('aceita logo SVG mas recusa foto SVG (extensão validada pelo schema)', () => {
    const catalogo = ler('catalog.json');
    catalogo.categorias[0].itens[0].foto = 'uploads/logo.svg';
    gravar('catalog.json', catalogo);
    const erros = validar();
    expect(erros).toHaveLength(1);
    expect(erros[0]!.mensagem).toContain('Use imagem JPEG, PNG ou WebP');
  });

  it('recusa fonte .ttc', () => {
    const tema = ler('theme.json');
    tema.fontes.titulos = { origem: 'propria', nome: 'Marca', arquivo: 'uploads/marca.ttc' };
    gravar('theme.json', tema);
    expect(validar()[0]!.mensagem).toBe('Use arquivo de fonte WOFF2, WOFF, TTF ou OTF.');
  });

  it('contraste insuficiente só avisa, não é erro (feature 006, constituição v2.0.0)', () => {
    const tema = ler('theme.json');
    tema.cores.texto = '#999999';
    tema.cores.textoBotao = tema.cores.principal;
    gravar('theme.json', tema);
    expect(validar()).toEqual([]);
    const { avisos } = analisarConteudo({ dirConteudo, dirUploads });
    expect(avisos).toEqual([
      expect.stringMatching(
        /^Aviso de contraste \(theme\.json\): Texto sobre o fundo: contraste 2,85:1/,
      ),
      expect.stringContaining('Texto dos botões sobre a cor dos botões: contraste 1,00:1'),
    ]);
  });

  it('seção com texto forçado abaixo do mínimo gera aviso no log', () => {
    const catalogo = ler('catalog.json');
    catalogo.secoes[0].cor = '#E82429';
    catalogo.secoes[0].textoSobreCor = 'branco';
    gravar('catalog.json', catalogo);
    expect(validar()).toEqual([]);
    expect(analisarConteudo({ dirConteudo, dirUploads }).avisos).toEqual([
      expect.stringContaining('seção "Loja Parceira": texto sobre a cor 4,45:1'),
    ]);
  });

  it('cor em formato inválido continua sendo erro', () => {
    const tema = ler('theme.json');
    tema.cores.botao = 'vermelho';
    gravar('theme.json', tema);
    expect(validar()).toEqual([expect.objectContaining({ arquivo: 'theme.json' })]);
  });

  it('ícone próprio ausente ou acima de 200 KB só avisa (feature 007, FR-026)', () => {
    const catalogo = ler('catalog.json');
    catalogo.categorias[0].iconeArquivo = 'uploads/nao-existe.svg';
    catalogo.categorias[1].iconeArquivo = 'uploads/grande.png';
    gravar('catalog.json', catalogo);
    writeFileSync(path.join(dirUploads, 'grande.png'), Buffer.alloc(201 * 1024));
    const { erros, avisos } = analisarConteudo({ dirConteudo, dirUploads });
    expect(erros).toEqual([]);
    expect(avisos).toEqual([
      expect.stringContaining('Ícone próprio de "Bebidas" não encontrado'),
      expect.stringContaining('Ícone próprio de "Snacks" maior que 200 KB'),
    ]);
    const semInvalidos = semIconesInvalidos(catalogoSchema.parse(catalogo), dirUploads);
    expect(semInvalidos.categorias.map((c) => c.iconeArquivo)).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('ícone próprio que existe e é pequeno continua no catálogo', () => {
    const catalogo = ler('catalog.json');
    catalogo.categorias[0].iconeArquivo = 'uploads/logo.svg';
    gravar('catalog.json', catalogo);
    expect(analisarConteudo({ dirConteudo, dirUploads })).toEqual({ erros: [], avisos: [] });
    expect(
      semIconesInvalidos(catalogoSchema.parse(catalogo), dirUploads).categorias[0]!.iconeArquivo,
    ).toBe('uploads/logo.svg');
  });

  it('reporta JSON inválido e erros de vários arquivos juntos', () => {
    writeFileSync(path.join(dirConteudo, 'site.json'), '{ quebrado');
    const catalogo = ler('catalog.json');
    catalogo.categorias[0].itens[0].preco = -1;
    gravar('catalog.json', catalogo);
    const erros = validar();
    expect(erros.map((e) => e.arquivo)).toEqual(['site.json', 'catalog.json']);
    expect(erros[0]!.mensagem).toMatch(/^JSON inválido/);
    expect(erros[1]).toMatchObject({ campo: 'categorias[0].itens[0].preco' });
  });
});
