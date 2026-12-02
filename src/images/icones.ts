/**
 * Ícones da página (favicon e atalho na tela inicial) gerados por `scripts/icones-pagina.ts` e
 * gravados em `src/generated/icones-pagina.json` (fora do Git). Só tipos: o arquivo é lido em
 * Node pelo plugin de conteúdo e não entra no bundle da página (feature 003, research R4).
 *
 * URLs relativas à raiz do site, sem base path, como no `image-manifest.json`
 * (ex.: `_img/ab12cd34ef56-icone-32.png`).
 */
export interface IconesPagina {
  /** 32×32, fundo transparente: aba, histórico e favoritos. */
  pequeno: string;
  /** 192×192, fundo transparente: atalho na tela inicial do Android. */
  grande: string;
  /** 180×180, fundo = cor de fundo do tema: atalho na tela inicial do iPhone. */
  toque: string;
}

/** `null` = nenhum ícone cadastrado (a página não declara ícone). */
export type ArquivoIconesPagina = IconesPagina | null;
