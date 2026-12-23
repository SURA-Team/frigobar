import type { CSSProperties } from 'react';
import type { IconeArquivo } from '../content/derive';
import { ICONES, ICONE_PADRAO, type IconeId } from '../icons/registry';
import { urlDoConteudo } from '../theme/fonts';

export interface IconeCategoriaProps {
  icone: IconeId;
  /** Ícone próprio enviado no painel (feature 007); substitui o da lista. */
  iconeArquivo?: IconeArquivo;
  tamanho?: number;
}

/**
 * Ícone da categoria, sempre decorativo (o nome da categoria está ao lado). O SVG próprio vira
 * máscara pintada com `currentColor`, para seguir a cor da seção como os ícones da lista; o PNG
 * mantém as cores do arquivo.
 */
export function IconeCategoria({ icone, iconeArquivo, tamanho = 20 }: IconeCategoriaProps) {
  if (iconeArquivo) {
    const url = urlDoConteudo(iconeArquivo.caminho);
    if (iconeArquivo.tipo === 'svg') {
      return (
        <span
          className="icone-proprio"
          aria-hidden="true"
          style={
            {
              width: tamanho,
              height: tamanho,
              '--icone-url': `url("${url.replace(/"/g, '%22')}")`,
            } as CSSProperties
          }
        />
      );
    }
    return (
      <img
        className="icone-proprio-imagem"
        src={url}
        alt=""
        aria-hidden="true"
        width={tamanho}
        height={tamanho}
        decoding="async"
      />
    );
  }
  const Icone = (ICONES[icone] ?? ICONES[ICONE_PADRAO]).componente;
  return <Icone size={tamanho} aria-hidden="true" focusable="false" />;
}
