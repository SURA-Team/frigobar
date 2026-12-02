import type { SeloExibido } from '../content/derive';
import { manifestoImagens, type ImageManifest } from '../images/manifest';
import { Picture } from '../images/Picture';

/** Altura e largura máxima do selo na página, em px (research R5 da feature 002). */
export const ALTURA_SELO = 24;
export const LARGURA_MAXIMA_SELO = 96;

/** Largura em que o selo será exibido, pela proporção da imagem (para o `sizes`). */
export function larguraExibidaSelo(imagem: string, manifesto: ImageManifest): number {
  const entrada = manifesto[imagem];
  if (!entrada || !entrada.largura || !entrada.altura) return LARGURA_MAXIMA_SELO;
  const largura = (ALTURA_SELO * entrada.largura) / entrada.altura;
  return Math.round(Math.min(LARGURA_MAXIMA_SELO, largura));
}

/**
 * Selo do item (ex.: logotipo de um parceiro). Informativo: não é botão nem link. O nome do selo
 * é o texto alternativo (FR-008).
 */
export function SeloItem({
  selo,
  manifesto = manifestoImagens,
}: {
  selo: SeloExibido;
  /** Permite injetar outro manifesto (testes). */
  manifesto?: ImageManifest;
}) {
  return (
    <Picture
      src={selo.imagem}
      alt={selo.nome}
      className="selo"
      sizes={`${larguraExibidaSelo(selo.imagem, manifesto)}px`}
      manifesto={manifesto}
    />
  );
}
