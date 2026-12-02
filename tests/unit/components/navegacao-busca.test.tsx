/**
 * Feature 004: barra de categorias com setas e arrasto, e busca de itens
 * (contrato specs/004-navegacao-busca/contracts/interface-publica.md). Conteúdo de
 * tests/fixtures/content via alias @conteudo.
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../../src/App';
import { CategoryNav } from '../../../src/components/CategoryNav';
import { ATRASO_ANUNCIO_MS } from '../../../src/components/ResultadoBusca';
import { atribuirSlugs, categoriasExibidas } from '../../../src/content/derive';
import { conteudoPublicado } from '../../../src/content/load';

const { catalogo } = conteudoPublicado;
const categorias = categoriasExibidas(atribuirSlugs(catalogo));

function medidas(
  el: HTMLElement,
  { scrollWidth, clientWidth, scrollLeft }: Record<string, number>,
) {
  Object.defineProperty(el, 'scrollWidth', { configurable: true, value: scrollWidth });
  Object.defineProperty(el, 'clientWidth', { configurable: true, value: clientWidth });
  Object.defineProperty(el, 'scrollLeft', {
    configurable: true,
    writable: true,
    value: scrollLeft,
  });
}

function montarBarra() {
  render(<CategoryNav categorias={categorias} />);
  const nav = screen.getByRole('navigation', { name: 'Categorias' });
  const lista = nav.querySelector('ul')!;
  return { nav, lista };
}

async function comMedidas(medida: Record<string, number>) {
  const barra = montarBarra();
  medidas(barra.lista, medida);
  fireEvent.scroll(barra.lista);
  return barra;
}

describe('CategoryNav — setas e arrasto', () => {
  it('sem overflow: nada escondido', async () => {
    const { nav } = await comMedidas({ scrollWidth: 300, clientWidth: 300, scrollLeft: 0 });
    await waitFor(() => expect(nav).toHaveAttribute('data-depois', 'false'));
    expect(nav).toHaveAttribute('data-antes', 'false');
  });

  it.each([
    ['no início', 0, 'false', 'true'],
    ['no meio', 150, 'true', 'true'],
    ['no fim', 300, 'true', 'false'],
    ['no fim, com fração de pixel', 299.5, 'true', 'false'],
  ])('%s: data-antes/data-depois conforme a rolagem', async (_, scrollLeft, antes, depois) => {
    const { nav } = await comMedidas({ scrollWidth: 600, clientWidth: 300, scrollLeft });
    await waitFor(() => {
      expect(nav).toHaveAttribute('data-antes', antes);
      expect(nav).toHaveAttribute('data-depois', depois);
    });
  });

  it('setas com os nomes do contrato, fora da ordem de Tab, rolando no sentido certo', async () => {
    const { lista } = await comMedidas({ scrollWidth: 600, clientWidth: 300, scrollLeft: 150 });
    const scrollBy = vi.fn();
    lista.scrollBy = scrollBy;
    const anterior = screen.getByRole('button', { name: 'Categorias anteriores' });
    const proxima = screen.getByRole('button', { name: 'Próximas categorias' });
    expect(anterior).toHaveAttribute('tabindex', '-1');
    expect(proxima).toHaveAttribute('tabindex', '-1');
    fireEvent.click(proxima);
    fireEvent.click(anterior);
    expect(scrollBy.mock.calls[0]![0].left).toBeGreaterThan(0);
    expect(scrollBy.mock.calls[1]![0].left).toBeLessThan(0);
  });

  describe('arrasto', () => {
    let replaceState: ReturnType<typeof vi.spyOn>;
    const secoes: HTMLElement[] = [];

    beforeEach(() => {
      // Seções de destino, para o clique num atalho de fato navegar (rolarParaCategoria → true).
      for (const c of categorias) {
        const secao = document.createElement('section');
        secao.id = `cat/${c.slug}`;
        document.body.append(secao);
        secoes.push(secao);
      }
      replaceState = vi.spyOn(history, 'replaceState');
    });

    afterEach(() => {
      secoes.splice(0).forEach((s) => s.remove());
      replaceState.mockRestore();
    });

    const mouse = { pointerType: 'mouse', pointerId: 1, button: 0 };

    it('arrastar com o mouse rola a barra e não abre o atalho', async () => {
      const { lista } = await comMedidas({ scrollWidth: 600, clientWidth: 300, scrollLeft: 100 });
      const link = screen.getByRole('link', { name: 'Snacks' });
      fireEvent.pointerDown(link, { ...mouse, clientX: 200 });
      fireEvent.pointerMove(link, { ...mouse, clientX: 150 });
      fireEvent.pointerUp(link, { ...mouse, clientX: 150 });
      fireEvent.click(link);
      expect(lista.scrollLeft).toBe(150);
      expect(replaceState).not.toHaveBeenCalled();
    });

    it('movimento abaixo do limite continua sendo clique', async () => {
      const { lista } = await comMedidas({ scrollWidth: 600, clientWidth: 300, scrollLeft: 100 });
      const link = screen.getByRole('link', { name: 'Snacks' });
      fireEvent.pointerDown(link, { ...mouse, clientX: 200 });
      fireEvent.pointerMove(link, { ...mouse, clientX: 197 });
      fireEvent.pointerUp(link, { ...mouse, clientX: 197 });
      fireEvent.click(link);
      expect(lista.scrollLeft).toBe(100);
      expect(replaceState).toHaveBeenCalledWith(history.state, '', '#cat/snacks');
    });

    it('um arrasto solto fora (sem clique) não cancela o clique seguinte', async () => {
      await comMedidas({ scrollWidth: 600, clientWidth: 300, scrollLeft: 100 });
      const link = screen.getByRole('link', { name: 'Chocolates' });
      fireEvent.pointerDown(link, { ...mouse, clientX: 200 });
      fireEvent.pointerMove(link, { ...mouse, clientX: 120 });
      fireEvent.pointerCancel(link, { ...mouse });
      // Novo clique simples, sem o "click" do arrasto entre eles.
      fireEvent.pointerDown(link, { ...mouse, clientX: 120 });
      fireEvent.pointerUp(link, { ...mouse, clientX: 120 });
      fireEvent.click(link);
      expect(replaceState).toHaveBeenCalledWith(history.state, '', '#cat/chocolates');
    });

    it('toque não usa o arrasto: rolagem nativa e clique normal', async () => {
      const { lista } = await comMedidas({ scrollWidth: 600, clientWidth: 300, scrollLeft: 100 });
      const link = screen.getByRole('link', { name: 'Snacks' });
      const toque = { pointerType: 'touch', pointerId: 2, button: 0 };
      fireEvent.pointerDown(link, { ...toque, clientX: 200 });
      fireEvent.pointerMove(link, { ...toque, clientX: 100 });
      fireEvent.pointerUp(link, { ...toque, clientX: 100 });
      fireEvent.click(link);
      expect(lista.scrollLeft).toBe(100);
      expect(replaceState).toHaveBeenCalledWith(history.state, '', '#cat/snacks');
    });
  });
});

describe('App com busca', () => {
  const montar = (conteudo = conteudoPublicado) => {
    const usuario = userEvent.setup();
    const resultado = render(<App conteudo={conteudo} modoPreview />);
    const campo = screen.getByRole('searchbox', { name: 'Buscar itens' });
    return { usuario, campo, ...resultado };
  };
  const cards = () =>
    Array.from(document.querySelectorAll('main .card .card__nome')).map((n) => n.textContent);
  const titulos = () =>
    Array.from(document.querySelectorAll('main section h2')).map((h) => h.textContent);

  it('formulário de busca com campo rotulado', () => {
    montar();
    expect(screen.getByRole('search', { name: 'Buscar itens' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar itens' })).toBeInTheDocument();
  });

  it('"agua" deixa só as duas águas, sob Bebidas, com a contagem no plural', async () => {
    const { usuario, campo } = montar();
    await usuario.type(campo, 'agua');
    expect(cards()).toEqual(['Água mineral sem gás 500 ml', 'Água com gás 500 ml']);
    expect(titulos()).toEqual(['Bebidas']);
    expect(screen.getByText('2 itens encontrados')).toBeInTheDocument();
  });

  it('contagem no singular', async () => {
    const { usuario, campo } = montar();
    await usuario.type(campo, 'cerveja');
    expect(screen.getByText('1 item encontrado')).toBeInTheDocument();
  });

  it('sem resultado: mensagem com o termo e botão que restaura o catálogo', async () => {
    const { usuario, campo } = montar();
    await usuario.type(campo, ' xyz ');
    expect(
      screen.getByText(
        'Nenhum item encontrado para “xyz”. Confira a grafia ou veja todas as categorias.',
      ),
    ).toBeInTheDocument();
    expect(cards()).toEqual([]);
    await usuario.click(screen.getByRole('button', { name: 'Ver todas as categorias' }));
    expect(titulos()).toEqual(['Bebidas', 'Snacks', 'Chocolates']);
    expect(campo).toHaveValue('');
    expect(campo).toHaveFocus();
  });

  it('Esc com texto limpa e mantém o foco; Esc com o campo vazio fecha a busca', async () => {
    const { usuario, campo, container } = montar();
    await usuario.click(screen.getByRole('button', { name: 'Buscar itens' }));
    const barra = container.querySelector('.barra-topo')!;
    expect(barra).toHaveAttribute('data-busca-aberta', 'true');
    expect(campo).toHaveFocus();
    await usuario.type(campo, 'agua');
    await usuario.keyboard('{Escape}');
    expect(campo).toHaveValue('');
    expect(campo).toHaveFocus();
    expect(barra).toHaveAttribute('data-busca-aberta', 'true');
    await usuario.keyboard('{Escape}');
    expect(barra).toHaveAttribute('data-busca-aberta', 'false');
  });

  it('voltar ("Fechar busca") limpa e fecha', async () => {
    const { usuario, campo, container } = montar();
    await usuario.click(screen.getByRole('button', { name: 'Buscar itens' }));
    await usuario.type(campo, 'agua');
    await usuario.click(screen.getByRole('button', { name: 'Fechar busca' }));
    expect(campo).toHaveValue('');
    expect(container.querySelector('.barra-topo')).toHaveAttribute('data-busca-aberta', 'false');
    expect(titulos()).toEqual(['Bebidas', 'Snacks', 'Chocolates']);
  });

  it('"Limpar busca" só existe com texto, limpa e foca o campo', async () => {
    const { usuario, campo } = montar();
    expect(screen.queryByRole('button', { name: 'Limpar busca' })).toBeNull();
    await usuario.type(campo, 'agua');
    await usuario.click(screen.getByRole('button', { name: 'Limpar busca' }));
    expect(campo).toHaveValue('');
    expect(campo).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Limpar busca' })).toBeNull();
  });

  it('Enter não envia nem navega, e o termo nunca vai para o endereço', async () => {
    const endereco = location.href;
    const { usuario, campo } = montar();
    await usuario.type(campo, 'agua{Enter}');
    expect(location.href).toBe(endereco);
    expect(location.hash + location.search).not.toContain('agua');
    expect(cards()).toHaveLength(2);
  });

  it('anuncia a contagem ao leitor de tela só 700 ms depois da última tecla', async () => {
    vi.useFakeTimers();
    try {
      render(<App conteudo={conteudoPublicado} modoPreview />);
      const campo = screen.getByRole('searchbox', { name: 'Buscar itens' });
      const status = screen.getByRole('status');
      for (const parcial of ['a', 'ag', 'agu', 'agua']) {
        fireEvent.change(campo, { target: { value: parcial } });
        act(() => vi.advanceTimersByTime(300));
      }
      // Cada tecla reinicia a espera: nada foi anunciado ainda, mas a contagem visível já está lá.
      expect(status.textContent).toBe('');
      expect(screen.getByText('2 itens encontrados')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(ATRASO_ANUNCIO_MS));
      expect(status).toHaveTextContent('2 itens encontrados');
    } finally {
      vi.useRealTimers();
    }
  });

  it('catálogo com uma categoria: busca presente, sem barra de categorias', () => {
    const umaCategoria = {
      selos: conteudoPublicado.catalogo.selos,
      categorias: conteudoPublicado.catalogo.categorias.slice(0, 1),
    };
    montar({ ...conteudoPublicado, catalogo: umaCategoria });
    expect(screen.queryByRole('navigation', { name: 'Categorias' })).toBeNull();
  });

  it('abrir e fechar um item mantém a busca e devolve o foco ao card', async () => {
    const { usuario, campo } = montar();
    await usuario.type(campo, 'agua');
    const card = screen.getByRole('button', { name: /Água com gás 500 ml/ });
    // fireEvent, como nos testes do detalhe da 001: o <dialog> do jsdom trava o userEvent.
    fireEvent.click(card);
    expect(screen.getByRole('heading', { level: 2, name: /Água com gás/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(campo).toHaveValue('agua');
    expect(cards()).toHaveLength(2);
    expect(card).toHaveFocus();
  });
});
