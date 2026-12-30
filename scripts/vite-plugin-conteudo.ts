/**
 * Plugin do Vite que valida e normaliza o conteúdo no build e o entrega ao navegador como
 * JSON pronto (módulo `virtual:conteudo`). Assim o Zod não entra no bundle da página pública:
 * o conteúdo já foi validado por `npm run validate` e é reparseado aqui, em Node.
 * Também preenche título, ícones, descrição e theme-color do HTML (nada fixo no código).
 * Ícone próprio de categoria ausente ou grande é retirado aqui (o `validate` já avisou).
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import {
  catalogoSchema,
  descreverErro,
  errosDoZod,
  siteSchema,
  temaSchema,
  type Conteudo,
} from '../src/content/schema';
import type { ArquivoIconesPagina } from '../src/images/icones';
import type { ImageManifest } from '../src/images/manifest';
import { semIconesInvalidos } from './validate-content';

const ID_VIRTUAL = 'virtual:conteudo';
const ID_RESOLVIDO = `\0${ID_VIRTUAL}`;

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Lê e valida o conteúdo. Com `dirUploads`, retira os ícones próprios de categoria cujo arquivo
 * falta ou passa de 200 KB (FR-026).
 */
export function carregarConteudo(dirConteudo: string, dirUploads?: string): Conteudo {
  const ler = (nome: string): unknown =>
    JSON.parse(readFileSync(path.join(dirConteudo, nome), 'utf8'));
  const partes = [
    ['site.json', siteSchema],
    ['theme.json', temaSchema],
    ['catalog.json', catalogoSchema],
  ] as const;
  const erros: string[] = [];
  const dados = partes.map(([nome, schema]) => {
    const resultado = schema.safeParse(ler(nome));
    if (!resultado.success) erros.push(...errosDoZod(resultado.error, nome).map(descreverErro));
    return resultado.data;
  });
  if (erros.length > 0) {
    throw new Error(`Conteúdo inválido em ${dirConteudo}:\n  - ${erros.join('\n  - ')}`);
  }
  const [site, tema, catalogo] = dados as [
    Conteudo['site'],
    Conteudo['tema'],
    Conteudo['catalogo'],
  ];
  return { site, tema, catalogo: dirUploads ? semIconesInvalidos(catalogo, dirUploads) : catalogo };
}

const ARQUIVO_MANIFESTO = path.resolve('src/generated/image-manifest.json');

/**
 * `<link rel="preload">` da imagem do topo (capa ou, sem capa, o logotipo), que é o elemento de
 * LCP. Sem isso o navegador só descobre a imagem depois de executar o JS.
 */
function preloadImagemDoTopo(site: Conteudo['site'], base: string): string {
  if (!existsSync(ARQUIVO_MANIFESTO)) return '';
  const manifesto = JSON.parse(readFileSync(ARQUIVO_MANIFESTO, 'utf8')) as ImageManifest;
  const entrada = manifesto[site.fotoCapa ?? site.logo];
  if (!entrada || entrada.variantes.length === 0) return '';
  const url = (u: string) => escaparHtml(`${base}${u}`);
  const maior = entrada.variantes[entrada.variantes.length - 1]!;
  const srcset = entrada.variantes.map((v) => `${url(v.url)} ${v.largura}w`).join(', ');
  const atributos = site.fotoCapa ? ` imagesrcset="${srcset}" imagesizes="100vw"` : '';
  return `<link rel="preload" as="image" href="${url(maior.url)}"${atributos} fetchpriority="high" />`;
}

const ARQUIVO_ICONES = path.resolve('src/generated/icones-pagina.json');

/** Título da aba (feature 003): o do painel ou, em branco, o padrão de antes da feature. */
export function tituloEfetivo(site: Conteudo['site']): string {
  return site.tituloPagina ?? `Frigobar · ${site.nomeHotel}`;
}

/** Ícones gerados por `npm run images`; arquivo ausente (ex.: `npm run dev`) = sem ícone. */
export function lerIconesPagina(arquivo = ARQUIVO_ICONES): ArquivoIconesPagina {
  if (!existsSync(arquivo)) return null;
  return JSON.parse(readFileSync(arquivo, 'utf8')) as ArquivoIconesPagina;
}

/** Tags de ícone do `<head>` com o base path; sem ícone, nenhuma (o navegador usa o padrão). */
export function tagsIconesPagina(icones: ArquivoIconesPagina, base: string): string {
  if (!icones) return '';
  const url = (u: string) => escaparHtml(`${base}${u}`);
  return [
    `<link rel="icon" type="image/png" sizes="32x32" href="${url(icones.pequeno)}" />`,
    `<link rel="icon" type="image/png" sizes="192x192" href="${url(icones.grande)}" />`,
    `<link rel="apple-touch-icon" href="${url(icones.toque)}" />`,
  ].join('\n    ');
}

const MARCADORES = [
  '%TITULO_PAGINA%',
  '%NOME_HOTEL%',
  '%COR_PRINCIPAL%',
  '<!-- %PRELOAD_IMAGEM% -->',
  '<!-- %ICONES_PAGINA% -->',
];

export function conteudoPlugin(dirConteudo: string, dirUploads?: string): Plugin {
  const arquivos = ['site.json', 'theme.json', 'catalog.json'].map((n) =>
    path.join(dirConteudo, n),
  );
  let base = '/';
  return {
    name: 'frigobar-conteudo',
    configResolved(config) {
      base = config.base;
    },
    resolveId(id) {
      return id === ID_VIRTUAL ? ID_RESOLVIDO : undefined;
    },
    load(id) {
      if (id !== ID_RESOLVIDO) return undefined;
      for (const arquivo of arquivos) this.addWatchFile(arquivo);
      return `export default ${JSON.stringify(carregarConteudo(dirConteudo, dirUploads))};`;
    },
    handleHotUpdate({ file, server }) {
      if (arquivos.includes(path.resolve(file))) {
        const modulo = server.moduleGraph.getModuleById(ID_RESOLVIDO);
        if (modulo) server.moduleGraph.invalidateModule(modulo);
        server.ws.send({ type: 'full-reload' });
      }
    },
    transformIndexHtml(html) {
      // HTML sem marcadores (painel e gerador de QR code) volta intacto (FR-015).
      if (!MARCADORES.some((m) => html.includes(m))) return html;
      const { site, tema } = carregarConteudo(dirConteudo);
      const valores: Record<string, string> = {
        TITULO_PAGINA: tituloEfetivo(site),
        NOME_HOTEL: site.nomeHotel,
        COR_PRINCIPAL: tema.cores.principal,
      };
      return (
        html
          // Uma passada só: um texto do hotel que contenha "%NOME_HOTEL%" não é trocado de novo.
          .replace(/%(TITULO_PAGINA|NOME_HOTEL|COR_PRINCIPAL)%/g, (_, chave: string) =>
            escaparHtml(valores[chave]!),
          )
          .replace('<!-- %ICONES_PAGINA% -->', tagsIconesPagina(lerIconesPagina(), base))
          .replace('<!-- %PRELOAD_IMAGEM% -->', preloadImagemDoTopo(site, base))
      );
    },
  };
}
