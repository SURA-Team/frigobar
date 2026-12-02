import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  conteudoPlugin,
  tagsIconesPagina,
  tituloEfetivo,
} from '../../scripts/vite-plugin-conteudo';
import type { Conteudo } from '../../src/content/schema';
import { DIR_CONTEUDO_TESTE, lerFixture } from './helpers';

const ICONES = {
  pequeno: '_img/aaaaaaaaaaaa-icone-32.png',
  grande: '_img/aaaaaaaaaaaa-icone-192.png',
  toque: '_img/bbbbbbbbbbbb-toque-180.png',
};

describe('tagsIconesPagina (feature 003)', () => {
  it('sem ícone, não declara nenhuma tag', () => {
    expect(tagsIconesPagina(null, '/frigobar/')).toBe('');
  });

  it('usa o base path provisório /frigobar/', () => {
    const tags = tagsIconesPagina(ICONES, '/frigobar/');
    expect(tags).toContain(
      '<link rel="icon" type="image/png" sizes="32x32" href="/frigobar/_img/aaaaaaaaaaaa-icone-32.png" />',
    );
    expect(tags).toContain(
      '<link rel="icon" type="image/png" sizes="192x192" href="/frigobar/_img/aaaaaaaaaaaa-icone-192.png" />',
    );
    expect(tags).toContain(
      '<link rel="apple-touch-icon" href="/frigobar/_img/bbbbbbbbbbbb-toque-180.png" />',
    );
  });

  it('usa a raiz com domínio próprio', () => {
    const tags = tagsIconesPagina(ICONES, '/');
    expect(tags.match(/href="\/_img\/[^"]+\.png"/g)).toHaveLength(3);
    expect(tags).not.toContain('/frigobar/');
  });

  it('o apple-touch-icon não tem atributo sizes (180×180 é o padrão do iOS)', () => {
    const toque = tagsIconesPagina(ICONES, '/')
      .split('\n')
      .find((l) => l.includes('apple'));
    expect(toque).not.toContain('sizes=');
  });
});

describe('título da página (feature 003)', () => {
  const site = lerFixture<Conteudo['site']>('site.json');

  it('sem tituloPagina, usa "Frigobar · {nome do hotel}"', () => {
    const { tituloPagina, ...semTitulo } = site;
    void tituloPagina;
    expect(tituloEfetivo(semTitulo)).toBe('Frigobar · Andrade Hotéis');
  });

  it('com tituloPagina, usa o título do painel', () => {
    expect(tituloEfetivo(site)).toBe('Menu · Andrade Hotéis');
  });
});

describe('conteudoPlugin.transformIndexHtml (feature 003)', () => {
  let raiz: string;

  beforeEach(() => {
    raiz = mkdtempSync(path.join(tmpdir(), 'frigobar-plugin-'));
    cpSync(DIR_CONTEUDO_TESTE, raiz, { recursive: true });
  });

  afterEach(() => {
    rmSync(raiz, { recursive: true, force: true });
  });

  function transformar(html: string): string {
    const plugin = conteudoPlugin(raiz);
    const hook = plugin.transformIndexHtml as (html: string) => string;
    return hook(html);
  }

  it('escreve o título no <title>', () => {
    expect(transformar('<title>%TITULO_PAGINA%</title>')).toBe(
      '<title>Menu · Andrade Hotéis</title>',
    );
  });

  it('escapa caracteres especiais e não reprocessa marcadores digitados pelo hotel', () => {
    const arquivo = path.join(raiz, 'site.json');
    const site = JSON.parse(readFileSync(arquivo, 'utf8'));
    site.tituloPagina = 'Café & Cia <24h> %NOME_HOTEL%';
    writeFileSync(arquivo, JSON.stringify(site));
    expect(transformar('<title>%TITULO_PAGINA%</title>')).toBe(
      '<title>Café &amp; Cia &lt;24h&gt; %NOME_HOTEL%</title>',
    );
  });

  it('HTML sem marcadores (painel) volta idêntico', () => {
    const painel = '<title>Administração · Frigobar</title>';
    expect(transformar(painel)).toBe(painel);
  });
});
