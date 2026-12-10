/**
 * Feature 006: cores de botões, etiquetas e cabeçalho no tema. Contrato:
 * specs/006-cores-personalizaveis/data-model.md e contracts/content-files.md.
 */
import { describe, expect, it } from 'vitest';
import { resolverCoresSecao } from '../../src/content/derive';
import { temaSchema, type Tema } from '../../src/content/schema';
import { resolverCoresTema } from '../../src/theme/contrast';
import { temaParaVariaveisCss } from '../../src/theme/tokens';
import { lerFixture } from './helpers';

const tema = temaSchema.parse(lerFixture<Tema>('theme.json'));

describe('tema sem os campos novos (FR-009)', () => {
  it('variáveis novas repetem as cores de antes', () => {
    const v = temaParaVariaveisCss(tema);
    expect(v['--cor-botao']).toBe(v['--cor-principal']);
    expect(v['--cor-sobre-botao']).toBe(v['--cor-sobre-principal']);
    expect(v['--cor-etiqueta']).toBe(v['--cor-destaque']);
    expect(v['--cor-sobre-etiqueta']).toBe(v['--cor-sobre-destaque']);
    expect(v['--cor-etiqueta-especial']).toBe(v['--cor-principal']);
    expect(v['--cor-sobre-etiqueta-especial']).toBe(v['--cor-sobre-principal']);
    expect(v['--cor-veu']).toBe(v['--cor-principal']);
    expect(v['--intensidade-veu']).toBe('88%');
    expect(v['--cor-texto-cabecalho']).toBe(v['--cor-sobre-principal']);
  });

  it('seção sem cor própria continua na cor principal', () => {
    expect(resolverCoresSecao(tema.cores).cor).toBe(tema.cores.principal);
  });
});

describe('campos novos preenchidos', () => {
  const cores = {
    ...tema.cores,
    botao: '#E82429',
    textoBotao: '#FFFFFF',
    etiqueta: '#F37B20',
    textoEtiqueta: '#1A1A1A',
    etiquetaEspecial: '#007C70',
    textoEtiquetaEspecial: '#FFFFFF',
    veu: '#000000',
    intensidadeVeu: 40,
    textoCabecalho: '#FFE08A',
  };

  it('cada campo vai para a sua variável CSS', () => {
    const v = temaParaVariaveisCss({ ...tema, cores });
    expect(v).toMatchObject({
      '--cor-botao': '#E82429',
      '--cor-sobre-botao': '#FFFFFF',
      '--cor-etiqueta': '#F37B20',
      '--cor-sobre-etiqueta': '#1A1A1A',
      '--cor-etiqueta-especial': '#007C70',
      '--cor-sobre-etiqueta-especial': '#FFFFFF',
      '--cor-veu': '#000000',
      '--intensidade-veu': '40%',
      '--cor-texto-cabecalho': '#FFE08A',
    });
    // As variáveis de antes continuam publicadas.
    expect(v['--cor-principal']).toBe(tema.cores.principal);
  });

  it('texto vazio é automático sobre a cor escolhida', () => {
    const resolvidas = resolverCoresTema({ ...tema.cores, botao: '#F7E36B', veu: '#FFFFFF' });
    expect(resolvidas.textoBotao).toBe('#000000');
    expect(resolvidas.textoCabecalho).toBe('#000000');
  });

  it('seção sem cor própria usa a cor e o texto dos botões', () => {
    expect(resolverCoresSecao(cores)).toMatchObject({ cor: '#E82429', corSobre: '#FFFFFF' });
    // Seção com cor própria em automático não herda o texto dos botões.
    expect(resolverCoresSecao(cores, { cor: '#F7E36B' }).corSobre).toBe('#000000');
  });
});

describe('schema dos campos novos', () => {
  const comCores = (extra: Record<string, unknown>) =>
    temaSchema.safeParse({ ...tema, cores: { ...tema.cores, ...extra } });

  it('aceita vazio (= padrão) e intensidade de 0 a 100', () => {
    for (const extra of [{ botao: '' }, { intensidadeVeu: 0 }, { intensidadeVeu: 100 }, {}]) {
      expect(comCores(extra).success).toBe(true);
    }
    expect(comCores({ botao: '' }).data?.cores.botao).toBeUndefined();
  });

  it.each([
    ['cor inválida', { textoBotao: 'branco' }],
    ['intensidade acima de 100', { intensidadeVeu: 101 }],
    ['intensidade negativa', { intensidadeVeu: -1 }],
    ['intensidade fracionária', { intensidadeVeu: 50.5 }],
  ])('rejeita %s', (_caso, extra) => {
    expect(comCores(extra).success).toBe(false);
  });
});
