/**
 * Cálculo de contraste WCAG 2.1 e verificações do tema. Desde a feature 006 (constituição v2.0.0)
 * as verificações são **avisos**: nunca impedem salvar nem publicar.
 */
import type { Cores } from '../content/schema';

function canalLinear(valor: number): number {
  const c = valor / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function paraRgb(hex: string): [number, number, number] {
  const limpo = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(limpo)) {
    throw new Error(`Cor inválida: ${hex}`);
  }
  return [0, 2, 4].map((i) => parseInt(limpo.slice(i, i + 2), 16)) as [number, number, number];
}

export function luminanciaRelativa(hex: string): number {
  const [r, g, b] = paraRgb(hex).map(canalLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function razaoContraste(a: string, b: string): number {
  const la = luminanciaRelativa(a);
  const lb = luminanciaRelativa(b);
  const [claro, escuro] = la > lb ? [la, lb] : [lb, la];
  return (claro + 0.05) / (escuro + 0.05);
}

export const PRETO = '#000000';
export const BRANCO = '#FFFFFF';

/** Preto ou branco, o que tiver maior contraste sobre a cor dada. */
export function melhorTextoSobre(hex: string): typeof PRETO | typeof BRANCO {
  return razaoContraste(hex, PRETO) >= razaoContraste(hex, BRANCO) ? PRETO : BRANCO;
}

/** Intensidade padrão do véu sobre a foto de capa (%), a de antes da feature 006. */
export const INTENSIDADE_VEU_PADRAO = 88;

/** Todas as cores do tema já preenchidas: padrões de antes e textos automáticos (feature 006). */
export interface CoresTemaResolvidas {
  principal: string;
  secundaria: string;
  fundo: string;
  texto: string;
  destaque: string;
  botao: string;
  textoBotao: string;
  etiqueta: string;
  textoEtiqueta: string;
  etiquetaEspecial: string;
  textoEtiquetaEspecial: string;
  veu: string;
  intensidadeVeu: number;
  textoCabecalho: string;
}

export function resolverCoresTema(cores: Cores): CoresTemaResolvidas {
  const botao = cores.botao ?? cores.principal;
  const etiqueta = cores.etiqueta ?? cores.destaque;
  const etiquetaEspecial = cores.etiquetaEspecial ?? cores.principal;
  const veu = cores.veu ?? cores.principal;
  return {
    principal: cores.principal,
    secundaria: cores.secundaria,
    fundo: cores.fundo,
    texto: cores.texto,
    destaque: cores.destaque,
    botao,
    textoBotao: cores.textoBotao ?? melhorTextoSobre(botao),
    etiqueta,
    textoEtiqueta: cores.textoEtiqueta ?? melhorTextoSobre(etiqueta),
    etiquetaEspecial,
    textoEtiquetaEspecial: cores.textoEtiquetaEspecial ?? melhorTextoSobre(etiquetaEspecial),
    veu,
    intensidadeVeu: cores.intensidadeVeu ?? INTENSIDADE_VEU_PADRAO,
    textoCabecalho: cores.textoCabecalho ?? melhorTextoSobre(veu),
  };
}

export type RegraContraste =
  | 'texto-fundo'
  | 'principal-fundo'
  | 'botao-fundo'
  | 'sobre-botao'
  | 'sobre-etiqueta'
  | 'sobre-etiqueta-especial'
  | 'texto-cabecalho';

export interface VerificacaoContraste {
  regra: RegraContraste;
  descricao: string;
  razao: number;
  minimo: number;
  aprovado: boolean;
  /** Aviso em português quando abaixo do mínimo (não impede publicar). */
  mensagem?: string;
}

function formatarRazao(razao: number): string {
  return `${razao.toFixed(2).replace('.', ',')}:1`;
}

/** Calcula as 7 verificações de contraste do tema (sobre as cores resolvidas), aprovadas ou não. */
export function verificarContrasteTema(cores: Cores): VerificacaoContraste[] {
  const c = resolverCoresTema(cores);
  const regras: Array<Omit<VerificacaoContraste, 'aprovado' | 'mensagem'> & { dica: string }> = [
    {
      regra: 'texto-fundo',
      descricao: 'Texto sobre o fundo',
      razao: razaoContraste(c.texto, c.fundo),
      minimo: 4.5,
      dica: 'Escureça o texto ou clareie o fundo (ou o contrário).',
    },
    {
      regra: 'principal-fundo',
      descricao: 'Cor principal sobre o fundo (títulos)',
      razao: razaoContraste(c.principal, c.fundo),
      minimo: 3,
      dica: 'Escolha uma cor principal mais distante da cor de fundo.',
    },
    {
      regra: 'botao-fundo',
      descricao: 'Cor dos botões sobre o fundo',
      razao: razaoContraste(c.botao, c.fundo),
      minimo: 3,
      dica: 'Escolha uma cor de botão mais distante da cor de fundo.',
    },
    {
      regra: 'sobre-botao',
      descricao: 'Texto dos botões sobre a cor dos botões',
      razao: razaoContraste(c.textoBotao, c.botao),
      minimo: 4.5,
      dica: 'Use "Automático" no texto dos botões ou outra cor de botão.',
    },
    {
      regra: 'sobre-etiqueta',
      descricao: 'Texto das etiquetas sobre a cor das etiquetas',
      razao: razaoContraste(c.textoEtiqueta, c.etiqueta),
      minimo: 4.5,
      dica: 'Use "Automático" no texto das etiquetas ou outra cor de etiqueta.',
    },
    {
      regra: 'sobre-etiqueta-especial',
      descricao: 'Texto de "Novo" e "Festivo" sobre a cor delas',
      razao: razaoContraste(c.textoEtiquetaEspecial, c.etiquetaEspecial),
      minimo: 4.5,
      dica: 'Use "Automático" no texto dessas etiquetas ou outra cor para elas.',
    },
    {
      regra: 'texto-cabecalho',
      descricao: 'Texto do cabeçalho sobre o véu da foto',
      razao: razaoContraste(c.textoCabecalho, c.veu),
      minimo: 4.5,
      dica: 'Use "Automático" no texto do cabeçalho ou outra cor de véu. Com véu fraco, a foto também pesa.',
    },
  ];

  return regras.map(({ dica, ...r }) => {
    const aprovado = r.razao >= r.minimo;
    return {
      ...r,
      aprovado,
      mensagem: aprovado
        ? undefined
        : `${r.descricao}: contraste ${formatarRazao(r.razao)}, abaixo do mínimo de ${formatarRazao(r.minimo)}. ${dica}`,
    };
  });
}

/** Só as combinações abaixo do mínimo (avisos; lista vazia = tudo no AA). */
export function validarContrasteTema(cores: Cores): VerificacaoContraste[] {
  return verificarContrasteTema(cores).filter((v) => !v.aprovado);
}
