/**
 * Gera os ícones da página a partir da imagem enviada pelo painel (feature 003, research R2–R4):
 * três PNG quadrados, com a imagem inteira e centralizada (`fit: 'contain'`).
 * - 32 e 192 px com fundo transparente (aba, favoritos, Android);
 * - 180 px com a cor de fundo do tema (iPhone, que pinta a transparência de preto).
 * SVG também vira PNG: o arquivo original nunca é publicado.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { IconesPagina } from '../src/images/icones';

const TRANSPARENTE = { r: 0, g: 0, b: 0, alpha: 0 };

function hash(...partes: (Buffer | string)[]): string {
  const h = createHash('sha256');
  for (const parte of partes) h.update(parte);
  return h.digest('hex').slice(0, 12);
}

export async function gerarIconesPagina(
  origem: string,
  corFundo: string,
  dirSaida: string,
): Promise<IconesPagina> {
  const bytes = readFileSync(origem);
  const hashImagem = hash(bytes);
  // A cor entra no hash do ícone de toque: trocar o fundo do tema gera um arquivo (e URL) novo.
  const hashToque = hash(bytes, corFundo);

  const gerar = async (nome: string, lado: number, fundo: string | typeof TRANSPARENTE) => {
    const destino = path.join(dirSaida, nome);
    if (!existsSync(destino)) {
      let imagem = sharp(bytes)
        .rotate()
        .resize({ width: lado, height: lado, fit: 'contain', background: fundo });
      if (typeof fundo === 'string') imagem = imagem.flatten({ background: fundo });
      await imagem.png().toFile(destino);
    }
    return `_img/${nome}`;
  };

  return {
    pequeno: await gerar(`${hashImagem}-icone-32.png`, 32, TRANSPARENTE),
    grande: await gerar(`${hashImagem}-icone-192.png`, 192, TRANSPARENTE),
    toque: await gerar(`${hashToque}-toque-180.png`, 180, corFundo),
  };
}
