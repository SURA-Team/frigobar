import { describe, expect, it } from 'vitest';
import { criarConfig, PUBLICAR_COM_RASCUNHO } from '../../../src/admin/config';
import {
  CAMPOS_TEXTO,
  LIMITES_TEXTOS,
  MARCADORES_OBRIGATORIOS,
} from '../../../src/content/textosPadrao';
import { LIMITES, MENSAGENS, PADROES } from '../../../src/content/schema';
import { ICONE_IDS } from '../../../src/icons/registry';
import { ETIQUETA_IDS, ETIQUETAS } from '../../../src/icons/tags';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function campo(campos: Json[], nome: string): Json {
  const encontrado = campos.find((c) => c.name === nome);
  if (!encontrado) throw new Error(`campo ${nome} não encontrado`);
  return encontrado;
}

function camposDoArquivo(config: Json, colecao: string, arquivo: string): Json[] {
  const c = config.collections.find((x: Json) => x.name === colecao);
  const f = c.files.find((x: Json) => x.name === arquivo);
  // Arquivo com abas (`field_groups`): os campos de todas as abas, na ordem.
  return f.fields ?? f.field_groups.flatMap((g: Json) => g.fields);
}

describe('configuração do CMS', () => {
  const config = criarConfig({ urlAuth: 'https://exemplo.workers.dev' }) as Json;

  it('usa editorial workflow, GitHub e o Worker de login (Sveltia, feature 007)', () => {
    expect(PUBLICAR_COM_RASCUNHO).toBe(true);
    expect(config.publish_mode).toBe('editorial_workflow');
    expect(config.load_config_file).toBe(false);
    // O Sveltia segue o idioma do navegador (FR-005); `locale` do Decap não existe mais.
    expect(config.locale).toBeUndefined();
    expect(config.backend).toMatchObject({
      name: 'github',
      repo: 'SURA-Team/frigobar',
      branch: 'main',
      base_url: 'https://exemplo.workers.dev',
      auth_endpoint: 'auth',
    });
    expect(config.local_backend).toBeUndefined();
  });

  it('nome e logotipo do hotel na tela de login e no topo do painel', () => {
    const comIdentidade = criarConfig({
      urlAuth: 'https://exemplo.workers.dev',
      identidade: { nomeHotel: 'Hotel Teste', logo: 'https://exemplo.com/uploads/logo.png' },
    }) as Json;
    expect(comIdentidade.app_title).toBe('Frigobar · Hotel Teste');
    expect(comIdentidade.logo).toEqual({
      src: 'https://exemplo.com/uploads/logo.png',
      show_in_header: true,
    });
    expect(config.app_title).toBeUndefined();
  });

  it('as coleções dizem onde ficam os textos e não avisam "publica na hora" com rascunho', () => {
    const catalogo = config.collections.find((c: Json) => c.name === 'catalogo');
    expect(catalogo.description).toContain('Textos das seções');
    for (const colecao of config.collections) {
      expect(colecao.description).not.toContain('Salvar publica na hora');
    }
  });

  it('grava mídia em public/uploads com caminho relativo uploads/', () => {
    expect(config.media_folder).toBe('public/uploads');
    expect(config.public_folder).toBe('uploads');
    expect(config.media_libraries).toEqual({ stock_assets: false });
  });

  it('catálogo: foto com limite de 10 MB e extensões do schema; ícones e etiquetas do código', () => {
    const categorias = campo(camposDoArquivo(config, 'catalogo', 'catalogo'), 'categorias');
    const itens = campo(categorias.fields, 'itens');
    const foto = campo(itens.fields, 'foto');
    expect(foto.widget).toBe('image');
    expect(foto.pattern[0]).toBe(PADROES.imagem);
    expect(foto.media_library.config.max_file_size).toBe(LIMITES.imagemBytes);
    expect(LIMITES.imagemBytes).toBe(10 * 1024 * 1024);

    const icone = campo(categorias.fields, 'icone');
    expect(icone.options.map((o: Json) => o.value)).toEqual([...ICONE_IDS]);
    const etiquetas = campo(itens.fields, 'etiquetas');
    expect(etiquetas.options.map((o: Json) => o.value)).toEqual([...ETIQUETA_IDS]);
    // Feature 002: 11 etiquetas, com os rótulos do registro.
    expect(etiquetas.options).toHaveLength(11);
    expect(etiquetas.options.map((o: Json) => o.label)).toEqual(
      ETIQUETA_IDS.map((id) => ETIQUETAS[id].rotulo),
    );

    const preco = campo(itens.fields, 'preco');
    expect(preco).toMatchObject({ widget: 'number', min: 0, max: 9999.99, required: false });
  });

  it('seções (feature 005): primeiro campo do catálogo, até 10, com todos os campos do data-model', () => {
    const campos = camposDoArquivo(config, 'catalogo', 'catalogo');
    const secoes = campo(campos, 'secoes');
    expect(secoes).toMatchObject({ widget: 'list', max: 10, required: false });
    expect(secoes.fields.map((c: { name: string }) => c.name)).toEqual([
      'id',
      'nome',
      'apresentacao',
      'logo',
      'cor',
      'corApoio',
      'textoSobreCor',
      'selo',
      'aviso',
    ]);
    expect(campo(secoes.fields, 'id').widget).toBe('identificador');
    expect(campo(secoes.fields, 'apresentacao')).toMatchObject({
      widget: 'select',
      default: 'grade',
    });
    expect(campo(secoes.fields, 'cor').widget).toBe('color');
    expect(campo(secoes.fields, 'textoSobreCor')).toMatchObject({
      widget: 'select',
      default: 'auto',
    });
    expect(campo(secoes.fields, 'logo').pattern[0]).toBe(PADROES.logo);
    expect(campo(secoes.fields, 'selo')).toMatchObject({ widget: 'selo', required: false });
    const nomeSecao = campo(secoes.fields, 'nome');
    expect(nomeSecao.maxlength).toBe(30);
    const regex = new RegExp(nomeSecao.pattern[0]);
    expect(regex.test('x'.repeat(30))).toBe(true);
    expect(regex.test('x'.repeat(31))).toBe(false);

    const categorias = campo(campos, 'categorias');
    expect(campo(categorias.fields, 'secao')).toMatchObject({ widget: 'secao', required: false });
    const nomeCurto = new RegExp(campo(categorias.fields, 'nomeCurto').pattern[0]);
    expect(nomeCurto.test('x'.repeat(20))).toBe(true);
    expect(nomeCurto.test('x'.repeat(21))).toBe(false);
    const descricao = new RegExp(campo(categorias.fields, 'descricao').pattern[0]);
    expect(descricao.test('x'.repeat(200))).toBe(true);
    expect(descricao.test('x'.repeat(201))).toBe(false);
    const disponibilidade = new RegExp(
      campo(campo(categorias.fields, 'itens').fields, 'disponibilidade').pattern[0],
    );
    expect(disponibilidade.test('x'.repeat(200))).toBe(true);
    expect(disponibilidade.test('x'.repeat(201))).toBe(false);
  });

  it('selos (feature 002): lista antes das categorias, até 10, nome de 40, imagem como logo', () => {
    const campos = camposDoArquivo(config, 'catalogo', 'catalogo');
    expect(campos.map((c) => c.name)).toEqual(['secoes', 'selos', 'avisos', 'categorias']);
    const selos = campo(campos, 'selos');
    expect(selos).toMatchObject({ widget: 'list', max: 10 });
    expect(campo(selos.fields, 'id').widget).toBe('identificador');

    const nome = new RegExp(campo(selos.fields, 'nome').pattern[0]);
    expect(nome.test('x'.repeat(40))).toBe(true);
    expect(nome.test('x'.repeat(41))).toBe(false);
    expect(nome.test('')).toBe(false);

    const imagem = campo(selos.fields, 'imagem');
    expect(imagem).toMatchObject({ widget: 'image', required: true });
    expect(imagem.pattern[0]).toBe(PADROES.logo);
    expect(imagem.media_library.config.max_file_size).toBe(LIMITES.imagemBytes);

    const itens = campo(campo(campos, 'categorias').fields, 'itens');
    expect(campo(itens.fields, 'selo')).toMatchObject({
      widget: 'selo',
      required: false,
      default: '',
    });
  });

  it('avisos de pagamento (feature 007): lista antes das categorias e campo aviso na seção e no item', () => {
    const campos = camposDoArquivo(config, 'catalogo', 'catalogo');
    const avisos = campo(campos, 'avisos');
    expect(avisos).toMatchObject({ widget: 'list', max: 20, required: false });
    expect(avisos.hint).toContain('muda em todos os itens que o usam');
    expect(avisos.fields.map((c: { name: string }) => c.name)).toEqual([
      'id',
      'nome',
      'titulo',
      'texto',
    ]);
    expect(campo(avisos.fields, 'id').widget).toBe('identificador');
    const limites = { nome: 40, titulo: 40, texto: 300 };
    for (const [nome, limite] of Object.entries(limites)) {
      const c = campo(avisos.fields, nome);
      expect(c.maxlength).toBe(limite);
      const regex = new RegExp(c.pattern[0]);
      expect(regex.test('x'.repeat(limite))).toBe(true);
      expect(regex.test('x'.repeat(limite + 1))).toBe(false);
    }
    expect(campo(avisos.fields, 'nome').required).toBe(true);
    expect(campo(avisos.fields, 'texto')).toMatchObject({ required: true, widget: 'text' });
    expect(campo(avisos.fields, 'titulo').required).toBe(false);

    const secoes = campo(campos, 'secoes');
    expect(campo(secoes.fields, 'aviso')).toMatchObject({
      widget: 'aviso',
      nivel: 'secao',
      required: false,
    });
    const itens = campo(campo(campos, 'categorias').fields, 'itens');
    const doItem = campo(itens.fields, 'aviso');
    expect(doItem).toMatchObject({ widget: 'aviso', required: false });
    expect(doItem.nivel).toBeUndefined();
  });

  it('ícone próprio (feature 007): SVG ou PNG até 200 KB, opcional, depois do ícone da lista', () => {
    const categorias = campo(camposDoArquivo(config, 'catalogo', 'catalogo'), 'categorias');
    const nomes = categorias.fields.map((c: { name: string }) => c.name);
    expect(nomes.indexOf('iconeArquivo')).toBe(nomes.indexOf('icone') + 1);
    const icone = campo(categorias.fields, 'iconeArquivo');
    expect(icone).toMatchObject({ widget: 'image', required: false, accept: '.svg,.png' });
    expect(icone.pattern).toEqual([PADROES.iconeArquivo, MENSAGENS.iconeArquivo]);
    expect(icone.media_library.config.max_file_size).toBe(LIMITES.iconeBytes);
    expect(icone.hint).toContain('Substitui o ícone da lista');
  });

  it('limites de texto seguem o data-model', () => {
    const categorias = campo(camposDoArquivo(config, 'catalogo', 'catalogo'), 'categorias');
    const nomeCategoria = campo(categorias.fields, 'nome');
    const regex = new RegExp(nomeCategoria.pattern[0]);
    expect(regex.test('x'.repeat(40))).toBe(true);
    expect(regex.test('x'.repeat(41))).toBe(false);
    expect(regex.test('')).toBe(false);
  });

  it('identidade visual: paleta e fontes (o limite de 2 MB é conferido no próprio campo)', () => {
    const campos = camposDoArquivo(config, 'identidade-visual', 'identidade-visual');
    expect(campo(campos, 'cores').widget).toBe('paleta');
    const fontes = campo(campos, 'fontes').fields as Json[];
    for (const nome of ['titulos', 'textos']) expect(campo(fontes, nome).widget).toBe('fonte');
    expect(LIMITES.fonteBytes).toBe(2 * 1024 * 1024);
  });

  it('textos e contatos usam os mesmos padrões do schema', () => {
    const campos = camposDoArquivo(config, 'textos-contatos', 'textos-contatos');
    expect(campo(campos, 'logo').pattern[0]).toBe(PADROES.logo);
    expect(campo(campos, 'fotoCapa').pattern[0]).toBe(PADROES.imagem);
    const contatos = campo(campos, 'contatos').fields as Json[];
    expect(campo(contatos, 'telefone').pattern[0]).toBe(PADROES.telefone);
    expect(campo(contatos, 'whatsapp').pattern[0]).toBe(PADROES.telefone);
    expect(campo(contatos, 'email').pattern[0]).toBe(PADROES.email);
    expect(campo(contatos, 'ramal').pattern[0]).toBe(PADROES.ramal);
    for (const contato of contatos) expect(contato.required).toBe(false);
    expect(campo(campos, 'urlPublica').pattern[0]).toBe(PADROES.urlHttps);
  });

  it('padrões do painel aceitam e recusam os mesmos casos que o schema', () => {
    expect(PADROES.telefone.test('(51) 99999-8888')).toBe(true);
    expect(PADROES.telefone.test('(51) 3333-444')).toBe(false); // 9 dígitos
    expect(PADROES.telefone.test('51 999998888 1')).toBe(false); // 12 dígitos
    expect(PADROES.email.test('recepcao@hotel.com.br')).toBe(true);
    expect(PADROES.email.test('recepcao@')).toBe(false);
  });

  it('sem o endereço do login só a edição local funciona (sem base_url)', () => {
    const local = criarConfig() as Json;
    expect(local.local_backend).toBeUndefined();
    expect(local.backend.base_url).toBeUndefined();
  });
});

describe('ícone e título da página no painel (feature 003)', () => {
  const config = criarConfig({ urlAuth: 'https://exemplo.workers.dev' }) as Json;
  const campos = camposDoArquivo(config, 'textos-contatos', 'textos-contatos');
  const nomes = campos.map((c) => c.name);

  it('"Título da página" vem logo depois do nome do hotel, opcional e com até 60 caracteres', () => {
    expect(nomes.indexOf('tituloPagina')).toBe(nomes.indexOf('nomeHotel') + 1);
    const titulo = campo(campos, 'tituloPagina');
    expect(titulo).toMatchObject({ widget: 'string', required: false, label: 'Título da página' });
    const limite = new RegExp(titulo.pattern[0]);
    expect(limite.test('a'.repeat(60))).toBe(true);
    expect(limite.test('a'.repeat(61))).toBe(false);
    expect(titulo.hint).toContain('Frigobar · {nome do hotel}');
  });

  it('"Ícone da página" vem logo depois do logotipo, opcional, com os formatos e o limite do schema', () => {
    expect(nomes.indexOf('iconePagina')).toBe(nomes.indexOf('logo') + 1);
    const icone = campo(campos, 'iconePagina');
    expect(icone).toMatchObject({ widget: 'image', required: false, choose_url: false });
    expect(icone.pattern).toEqual([PADROES.logo, MENSAGENS.icone]);
    expect(icone.media_library.config.max_file_size).toBe(LIMITES.imagemBytes);
    expect(icone.hint).toContain('512×512');
  });
});

describe('Textos editáveis no painel (feature 007)', () => {
  const config = criarConfig({ urlAuth: 'https://exemplo.workers.dev' }) as Json;
  const arquivo = config.collections
    .find((c: Json) => c.name === 'textos-contatos')
    .files.find((f: Json) => f.name === 'textos-contatos');

  it('três abas: hotel e contatos, textos da página e textos das seções', () => {
    expect(arquivo.fields).toBeUndefined();
    expect(arquivo.field_groups.map((g: Json) => g.label)).toEqual([
      'Hotel e contatos',
      'Textos da página',
      'Textos das seções',
    ]);
  });

  it('cada texto é opcional, com o limite da data-model e a dica do padrão', () => {
    const textos = campo(camposDoArquivo(config, 'textos-contatos', 'textos-contatos'), 'textos');
    expect(textos.fields.map((c: Json) => c.name)).toEqual([...CAMPOS_TEXTO, 'etiquetas']);
    for (const nome of CAMPOS_TEXTO) {
      const c = campo(textos.fields, nome);
      expect(c, nome).toMatchObject({ widget: 'string', required: false });
      expect(c.maxlength, nome).toBe(LIMITES_TEXTOS[nome]);
      expect(c.hint, nome).toMatch(/^Vazio = /);
    }
    expect(campo(textos.fields, 'contagemVarios').label).toBe(
      'Busca · Resultado com 2 ou mais itens',
    );
    const etiquetas = campo(textos.fields, 'etiquetas');
    expect(etiquetas.fields).toHaveLength(11);
    expect(campo(etiquetas.fields, 'vegano')).toMatchObject({ maxlength: 24, required: false });
  });

  it('marcador obrigatório: o pattern aceita vazio ou texto com o marcador e recusa sem ele', () => {
    const textos = campo(camposDoArquivo(config, 'textos-contatos', 'textos-contatos'), 'textos');
    const comMarcador = Object.keys(MARCADORES_OBRIGATORIOS);
    for (const nome of CAMPOS_TEXTO) {
      const c = campo(textos.fields, nome);
      if (!comMarcador.includes(nome)) {
        expect(c.pattern, nome).toBeUndefined();
      }
    }
    const contagem = campo(textos.fields, 'contagemVarios');
    const regex = new RegExp(contagem.pattern[0]);
    expect(regex.test('')).toBe(true);
    expect(regex.test('{n} itens achados')).toBe(true);
    expect(regex.test('itens achados')).toBe(false);
    expect(contagem.pattern[1]).toBe('Inclua {n} onde entra o número, ex.: {n} itens encontrados');
    const acessivel = new RegExp(campo(textos.fields, 'verTodosAcessivel').pattern[0]);
    expect(acessivel.test('Ver {n} de {categoria}')).toBe(true);
    expect(acessivel.test('Ver {n}')).toBe(false);
    const ramal = new RegExp(campo(textos.fields, 'textoRamal').pattern[0]);
    expect(ramal.test('Ramal\n{ramal}')).toBe(true);
  });

  it('textos das seções: seção por relação com o catálogo, título, descrição e pílula', () => {
    const lista = campo(
      camposDoArquivo(config, 'textos-contatos', 'textos-contatos'),
      'textosSecoes',
    );
    expect(lista).toMatchObject({ widget: 'list', max: 10, required: false });
    expect(lista.hint).toContain('depois que o catálogo é publicado');
    expect(campo(lista.fields, 'secao')).toMatchObject({
      widget: 'relation',
      collection: 'catalogo',
      file: 'catalogo',
      value_field: 'secoes.*.id',
      display_fields: ['secoes.*.nome'],
      required: true,
    });
    expect(campo(lista.fields, 'titulo').maxlength).toBe(60);
    expect(campo(lista.fields, 'descricao')).toMatchObject({ widget: 'text', maxlength: 200 });
    expect(campo(lista.fields, 'destaque').maxlength).toBe(24);
  });
});
