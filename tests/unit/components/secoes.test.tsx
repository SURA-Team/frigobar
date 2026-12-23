/**
 * Feature 005: página por seções, "Ver os N itens", chips agrupados e detalhe com disponibilidade
 * e aviso da seção (contrato specs/005-novo-visual-secoes/contracts/interface-publica.md).
 * Conteúdo de tests/fixtures/content via alias @conteudo.
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../../src/App';
import { Footer } from '../../../src/components/Footer';
import { conteudoPublicado } from '../../../src/content/load';
import { catalogoSchema } from '../../../src/content/schema';

const { catalogo, site } = conteudoPublicado;

/** Catálogo de teste com Bebidas (seção em grade) ampliada para 9 itens visíveis. */
function comBebidasGrandes() {
  const bruto = structuredClone(catalogo) as typeof catalogo;
  const bebidas = bruto.categorias.find((c) => c.nome === 'Bebidas')!;
  for (let i = 1; bebidas.itens.filter((it) => it.visivel).length < 9; i++) {
    bebidas.itens.push({ nome: `Extra ${i}`, etiquetas: [], visivel: true });
  }
  return { ...conteudoPublicado, catalogo: catalogoSchema.parse(bruto) };
}

const cardsDe = (categoria: string) =>
  Array.from(
    document.getElementById(`cat/${categoria}`)!.querySelectorAll<HTMLButtonElement>('.card'),
  );

describe('página por seções', () => {
  it('ordem das seções, apresentação e grupo final das categorias sem seção válida', () => {
    const { container } = render(<App conteudo={conteudoPublicado} modoPreview />);
    const secoes = Array.from(container.querySelectorAll<HTMLElement>('main section.secao'));
    expect(secoes.map((s) => [s.dataset.secao, s.dataset.apresentacao])).toEqual([
      ['loja', 'grade'],
      ['quarto', 'lista'],
      ['sem-secao', 'grade'],
    ]);
    // Cores da seção viram variáveis CSS no próprio elemento.
    expect(secoes[0]!.style.getPropertyValue('--cor-secao')).toBe('#E62429');
  });

  it('faixa da marca com logotipo, título e descrição; pílula de destaque na lista', () => {
    const { container } = render(<App conteudo={conteudoPublicado} modoPreview />);
    const faixa = container.querySelector('[data-secao="loja"] .secao__faixa')!;
    expect(within(faixa as HTMLElement).getByRole('heading', { level: 2 })).toHaveTextContent(
      'Conveniência parceira',
    );
    expect(faixa.querySelector('img')).toHaveAttribute('alt', 'Loja Parceira');
    const quarto = container.querySelector('[data-secao="quarto"]')!;
    expect(quarto.querySelector('.pilula')).toHaveTextContent('No seu quarto');
    // Leitor de tela: só a categoria é região (a seção sem título não repete o nome).
    expect(screen.getAllByRole('region', { name: 'Snacks' })).toHaveLength(1);
    expect(screen.queryByRole('region', { name: 'No quarto' })).toBeNull();
    expect(quarto.querySelector('.categoria__descricao')).toHaveTextContent(
      'Itens que já estão no seu quarto.',
    );
  });

  it('grade mostra 6 itens e "Ver os N itens"; ao expandir, o foco vai ao 7º card', () => {
    render(<App conteudo={comBebidasGrandes()} modoPreview />);
    expect(cardsDe('bebidas')).toHaveLength(6);
    expect(screen.getByText('9 itens')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ver os 9 itens de Bebidas' }));
    const cards = cardsDe('bebidas');
    expect(cards).toHaveLength(9);
    expect(cards[6]).toHaveFocus();
    expect(screen.queryByRole('button', { name: /Ver os 9 itens/ })).toBeNull();
  });

  it('na busca, todos os resultados aparecem e a faixa some', async () => {
    const usuario = userEvent.setup();
    const { container } = render(<App conteudo={comBebidasGrandes()} modoPreview />);
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar itens' }), 'extra');
    expect(cardsDe('bebidas')).toHaveLength(4);
    await usuario.clear(screen.getByRole('searchbox', { name: 'Buscar itens' }));
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar itens' }), 'bebidas');
    expect(cardsDe('bebidas')).toHaveLength(9);
    expect(container.querySelector('.secao__faixa')).toBeNull();
    expect(screen.queryByRole('button', { name: /Ver os/ })).toBeNull();
  });

  it('a lista não tem limite de itens', () => {
    const bruto = structuredClone(catalogo) as typeof catalogo;
    const snacks = bruto.categorias.find((c) => c.nome === 'Snacks')!;
    for (let i = 1; i <= 8; i++)
      snacks.itens.push({ nome: `Lanche ${i}`, etiquetas: [], visivel: true });
    render(
      <App
        conteudo={{ ...conteudoPublicado, catalogo: catalogoSchema.parse(bruto) }}
        modoPreview
      />,
    );
    expect(cardsDe('snacks').length).toBeGreaterThan(6);
    expect(screen.queryByRole('button', { name: /Ver os/ })).toBeNull();
  });
});

describe('barra de categorias por seção', () => {
  it('rótulo da seção, divisor entre grupos e primeiro chip ativo', () => {
    render(<App conteudo={conteudoPublicado} modoPreview />);
    const nav = screen.getByRole('navigation', { name: 'Categorias' });
    const itens = Array.from(nav.querySelectorAll('li'));
    expect(itens.map((li) => li.className || li.textContent)).toEqual([
      'atalhos__rotulo',
      expect.any(String),
      expect.stringContaining('divisor'),
      'atalhos__rotulo',
      expect.any(String),
      expect.stringContaining('divisor'),
      expect.any(String),
    ]);
    expect(nav.querySelectorAll('.atalhos__rotulo')[0]).toHaveTextContent('Loja Parceira');
    expect(within(nav).getByRole('link', { name: 'Bebidas' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(within(nav).getByRole('link', { name: 'Snacks' })).not.toHaveAttribute('aria-current');
  });
});

describe('detalhe do item (feature 005)', () => {
  it('pílula da seção, disponibilidade, aviso da seção e fundo que fecha', () => {
    render(<App conteudo={conteudoPublicado} modoPreview />);
    fireEvent.click(screen.getByRole('button', { name: /Bebida Whey/ }));
    const dialogo = document.querySelector('dialog')!;
    expect(dialogo.querySelector('.pilula--secao')).toHaveTextContent('Loja Parceira');
    expect(within(dialogo).getByText('Disponibilidade')).toBeInTheDocument();
    expect(within(dialogo).getByText('Apenas nas unidades do Rio de Janeiro')).toBeInTheDocument();
    // Feature 007: a seção aponta para o aviso-padrão "Pago na recepção".
    const aviso = catalogo.avisos.find((a) => a.id === 'recepcao')!.texto;
    expect(within(dialogo).getByText(aviso)).toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: 'Fechar' })).toHaveFocus();
    // Clique no fundo escurecido: o alvo é o próprio <dialog>.
    fireEvent.click(dialogo);
    expect(document.querySelector('dialog[open]')).toBeNull();
  });

  it('item de seção sem aviso nem disponibilidade não mostra as caixas', () => {
    render(<App conteudo={conteudoPublicado} modoPreview />);
    fireEvent.click(screen.getByRole('button', { name: /Batata chips/ }));
    const dialogo = document.querySelector('dialog')!;
    expect(within(dialogo).queryByText('Disponibilidade')).toBeNull();
    expect(dialogo.querySelector('.detalhe__aviso-secao')).toBeNull();
  });
});

describe('rodapé', () => {
  it('informações gerais com **negrito** como <strong>, nunca como HTML', () => {
    render(
      <Footer
        site={{
          ...site,
          informacoesGerais: 'O **frigobar** é cobrado no check-out. <b>não</b>',
        }}
      />,
    );
    const forte = screen.getByText('frigobar');
    expect(forte.tagName).toBe('STRONG');
    expect(screen.getByText(/<b>não<\/b>/)).toBeInTheDocument();
  });
});
