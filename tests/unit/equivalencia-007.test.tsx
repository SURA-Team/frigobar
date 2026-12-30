/**
 * Feature 007 (SC-004): a página gerada depois da migração do conteúdo é idêntica à de antes.
 * O snapshot `pagina-antes-007.html` foi gravado com as fixtures no formato antigo, antes da
 * migração. Depois dela, o teste lê a cópia congelada das fixtures migradas
 * (`tests/fixtures/equivalencia-007/`), que não recebe os casos novos das outras histórias.
 * Única atualização do snapshot depois disso: o aviso de álcool da categoria mista ganhou "Alguns
 * itens são alcoólicos." (PR #35, na `main`), mudança alheia à migração.
 * O manifesto de imagens é trocado por um vazio: ele é gerado no build (de `content/` no CI) e
 * mudaria o HTML conforme a máquina.
 */
import path from 'node:path';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { carregarConteudo } from '../../scripts/vite-plugin-conteudo';
import { App } from '../../src/App';
import { ItemDetail } from '../../src/components/ItemDetail';
import { agruparPorSecao, atribuirSlugs, categoriasExibidas } from '../../src/content/derive';
import { aplicarTextosSecoes } from '../../src/content/textos';

vi.mock('../../src/images/manifest', () => ({ manifestoImagens: {} }));

const DIR_EQUIVALENCIA = path.resolve('tests/fixtures/equivalencia-007');

describe('equivalência da página antes e depois da migração (feature 007)', () => {
  it('gera o mesmo HTML', async () => {
    const conteudo = carregarConteudo(DIR_EQUIVALENCIA);
    const html = renderToString(<App conteudo={conteudo} modoPreview />);
    await expect(html).toMatchFileSnapshot('__snapshots__/pagina-antes-007.html');
  });

  it('gera o mesmo detalhe para cada item (aviso de pagamento e textos da seção)', async () => {
    const conteudo = carregarConteudo(DIR_EQUIVALENCIA);
    const { catalogo, site, tema } = conteudo;
    const categorias = categoriasExibidas(atribuirSlugs(catalogo));
    const secoes = aplicarTextosSecoes(catalogo.secoes, site.textosSecoes);
    const grupos = agruparPorSecao(categorias, secoes, tema.cores);
    const detalhes = grupos.flatMap((grupo) =>
      grupo.categorias.flatMap((categoria) =>
        categoria.itens.map((item) =>
          renderToString(<ItemDetail aberto={{ item, categoria, grupo }} onFechar={() => {}} />),
        ),
      ),
    );
    await expect(detalhes.join('\n')).toMatchFileSnapshot('__snapshots__/detalhes-antes-007.html');
  });
});
