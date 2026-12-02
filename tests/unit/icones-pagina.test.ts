import { mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { gerarIconesPagina } from '../../scripts/icones-pagina';
import { DIR_UPLOADS_TESTE } from './helpers';

const FUNDO = '#F5F0E6';
const ICONE_LARGO = path.join(DIR_UPLOADS_TESTE, 'icone-largo.png'); // 300×150, cantos transparentes

let saida: string;

beforeEach(() => {
  saida = mkdtempSync(path.join(tmpdir(), 'frigobar-icones-'));
});

afterEach(() => {
  rmSync(saida, { recursive: true, force: true });
});

const arquivo = (url: string) => path.join(saida, path.basename(url));

async function pixelDoCanto(url: string) {
  const { data, info } = await sharp(arquivo(url))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { r: data[0]!, g: data[1]!, b: data[2]!, alpha: data[info.channels - 1]! };
}

describe('gerarIconesPagina (feature 003)', () => {
  it('gera três PNG quadrados a partir de uma imagem paisagem', async () => {
    const icones = await gerarIconesPagina(ICONE_LARGO, FUNDO, saida);
    for (const [url, lado] of [
      [icones.pequeno, 32],
      [icones.grande, 192],
      [icones.toque, 180],
    ] as const) {
      expect(url).toMatch(/^_img\/[0-9a-f]{12}-(icone|toque)-\d+\.png$/);
      const meta = await sharp(arquivo(url)).metadata();
      expect(meta).toMatchObject({ format: 'png', width: lado, height: lado });
    }
  });

  it('mantém transparência na aba e preenche o ícone de toque com o fundo do tema', async () => {
    const icones = await gerarIconesPagina(ICONE_LARGO, FUNDO, saida);
    expect((await pixelDoCanto(icones.pequeno)).alpha).toBe(0);
    expect((await pixelDoCanto(icones.grande)).alpha).toBe(0);
    expect(await pixelDoCanto(icones.toque)).toEqual({ r: 0xf5, g: 0xf0, b: 0xe6, alpha: 255 });
  });

  it('centraliza sem distorcer: o desenho fica no meio e as faixas de cima e de baixo ficam vazias', async () => {
    const icones = await gerarIconesPagina(ICONE_LARGO, FUNDO, saida);
    const { data, info } = await sharp(arquivo(icones.grande))
      .raw()
      .toBuffer({ resolveWithObject: true });
    const alpha = (x: number, y: number) => data[(y * info.width + x) * info.channels + 3]!;
    expect(alpha(96, 96)).toBe(255); // centro: desenho
    expect(alpha(96, 10)).toBe(0); // faixa de cima: vazia (imagem 2:1 ocupa só o meio)
    expect(alpha(96, 181)).toBe(0); // faixa de baixo
  });

  it('converte SVG em PNG e nunca publica o SVG', async () => {
    const icones = await gerarIconesPagina(path.join(DIR_UPLOADS_TESTE, 'logo.svg'), FUNDO, saida);
    expect(Object.values(icones).every((u) => u.endsWith('.png'))).toBe(true);
    expect(readdirSync(saida).some((n) => n.endsWith('.svg'))).toBe(false);
  });

  it('outra cor de fundo muda só o nome do ícone de toque', async () => {
    const a = await gerarIconesPagina(ICONE_LARGO, FUNDO, saida);
    const b = await gerarIconesPagina(ICONE_LARGO, '#000000', saida);
    expect(b.pequeno).toBe(a.pequeno);
    expect(b.grande).toBe(a.grande);
    expect(b.toque).not.toBe(a.toque);
  });

  it('não regrava arquivos que já existem', async () => {
    const icones = await gerarIconesPagina(ICONE_LARGO, FUNDO, saida);
    const antes = Object.values(icones).map((u) => statSync(arquivo(u)).mtimeMs);
    await gerarIconesPagina(ICONE_LARGO, FUNDO, saida);
    const depois = Object.values(icones).map((u) => statSync(arquivo(u)).mtimeMs);
    expect(depois).toEqual(antes);
  });
});
