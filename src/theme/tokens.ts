/** Tema → variáveis CSS aplicadas no :root (research R7). */
import type { Fonte, Tema } from '../content/schema';
import { melhorTextoSobre, resolverCoresTema } from './contrast';
import { pilhaFontePadrao, pilhaFontePropria } from './fonts';

export function pilhaFonte(fonte: Fonte): string {
  return fonte.origem === 'padrao' ? pilhaFontePadrao(fonte.padrao) : pilhaFontePropria(fonte.nome);
}

export function temaParaVariaveisCss(tema: Tema): Record<string, string> {
  const { cores, fontes } = tema;
  const c = resolverCoresTema(cores);
  return {
    '--cor-principal': cores.principal,
    '--cor-secundaria': cores.secundaria,
    '--cor-fundo': cores.fundo,
    '--cor-texto': cores.texto,
    '--cor-destaque': cores.destaque,
    '--cor-sobre-principal': melhorTextoSobre(cores.principal),
    '--cor-sobre-destaque': melhorTextoSobre(cores.destaque),
    // Feature 006: botões, etiquetas e cabeçalho (vazios = mesmas cores de antes).
    '--cor-botao': c.botao,
    '--cor-sobre-botao': c.textoBotao,
    '--cor-etiqueta': c.etiqueta,
    '--cor-sobre-etiqueta': c.textoEtiqueta,
    '--cor-etiqueta-especial': c.etiquetaEspecial,
    '--cor-sobre-etiqueta-especial': c.textoEtiquetaEspecial,
    '--cor-veu': c.veu,
    '--intensidade-veu': `${c.intensidadeVeu}%`,
    '--cor-texto-cabecalho': c.textoCabecalho,
    '--fonte-titulos': pilhaFonte(fontes.titulos),
    '--fonte-textos': pilhaFonte(fontes.textos),
  };
}

export function aplicarTema(tema: Tema, alvo: HTMLElement = document.documentElement): void {
  for (const [nome, valor] of Object.entries(temaParaVariaveisCss(tema))) {
    alvo.style.setProperty(nome, valor);
  }
}
