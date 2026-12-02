/**
 * Testes de componentes que exibem conteúdo (constituição: componentes dinâmicos têm testes).
 * Usam o conteúdo de tests/fixtures/content via alias @conteudo.
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../../src/App';
import { CategoryNav } from '../../../src/components/CategoryNav';
import { ContactBlock } from '../../../src/components/ContactBlock';
import { Footer } from '../../../src/components/Footer';
import { GeneralInfo } from '../../../src/components/GeneralInfo';
import { Header } from '../../../src/components/Header';
import { ItemCard } from '../../../src/components/ItemCard';
import { ItemDetail } from '../../../src/components/ItemDetail';
import { larguraExibidaSelo } from '../../../src/components/SeloItem';
import { TagBadge } from '../../../src/components/TagBadge';
import { atribuirSlugs, categoriasExibidas } from '../../../src/content/derive';
import { conteudoPublicado } from '../../../src/content/load';

const { site, catalogo } = conteudoPublicado;
const categorias = categoriasExibidas(atribuirSlugs(catalogo));
const todosItens = categorias.flatMap((c) => c.itens);
const item = (nome: string) => todosItens.find((i) => i.nome.startsWith(nome))!;

describe('ItemCard', () => {
  it('corta a descrição em 2 linhas e usa miniatura decorativa', () => {
    const { container } = render(
      <ItemCard item={item('Chocolate 70%')} iconeCategoria="candy" onAbrir={() => {}} />,
    );
    expect(container.querySelector('.card__descricao')).toHaveTextContent('Chocolate amargo');
    const comFoto = render(
      <ItemCard item={item('Cerveja')} iconeCategoria="cup-soda" onAbrir={() => {}} />,
    );
    // O nome já está no botão; a miniatura não repete o nome para leitores de tela.
    expect(comFoto.container.querySelector('img')).toHaveAttribute('alt', '');
    expect(
      screen.getByRole('button', { name: /Cerveja long neck.*R\$ 14,50/ }),
    ).toBeInTheDocument();
  });

  it('não mostra preço quando o item não tem preço', () => {
    const { container } = render(
      <ItemCard item={item('Mix de castanhas')} iconeCategoria="popcorn" onAbrir={() => {}} />,
    );
    expect(container.querySelector('.preco')).toBeNull();
    expect(container).not.toHaveTextContent(/R\$|Cortesia/);
  });

  it('chama onAbrir com o slug ao tocar', () => {
    const onAbrir = vi.fn();
    render(<ItemCard item={item('Batata')} iconeCategoria="popcorn" onAbrir={onAbrir} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onAbrir).toHaveBeenCalledWith('batata-chips-45-g', expect.any(HTMLElement));
  });
});

describe('ItemDetail', () => {
  it('mostra foto com alt = nome, descrição completa e aviso de álcool', () => {
    const { container } = render(
      <ItemDetail item={item('Cerveja')} iconeCategoria="cup-soda" onFechar={() => {}} />,
    );
    expect(container.querySelector('dialog img')).toHaveAttribute('alt', 'Cerveja long neck');
    expect(screen.getByRole('note')).toHaveTextContent('Venda proibida para menores de 18 anos.');
  });

  it('Esc (evento cancel) e o botão Fechar pedem o fechamento', () => {
    const onFechar = vi.fn();
    const { container } = render(
      <ItemDetail item={item('Batata')} iconeCategoria="popcorn" onFechar={onFechar} />,
    );
    fireEvent(container.querySelector('dialog')!, new Event('cancel', { cancelable: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onFechar).toHaveBeenCalledTimes(2);
  });

  it('não mostra preço no detalhe quando o item não tem preço', () => {
    const { container } = render(
      <ItemDetail item={item('Mix de castanhas')} iconeCategoria="popcorn" onFechar={() => {}} />,
    );
    expect(container.querySelector('.preco')).toBeNull();
  });

  it('não mostra aviso de álcool para item comum', () => {
    render(<ItemDetail item={item('Batata')} iconeCategoria="popcorn" onFechar={() => {}} />);
    expect(screen.queryByRole('note')).toBeNull();
  });
});

describe('selo do item (feature 002)', () => {
  const card = (nome: string) =>
    render(<ItemCard item={item(nome)} iconeCategoria="cup-soda" onAbrir={() => {}} />);

  it('card com selo e sem etiquetas: selo sozinho na linha de marcas, alt = nome do selo', () => {
    const { container } = card('Água mineral');
    const marcas = container.querySelector('.card__marcas')!;
    expect(marcas).not.toBeNull();
    const selo = within(marcas as HTMLElement).getByRole('img', { name: 'mix24' });
    expect(selo).toHaveClass('selo');
    expect(marcas.querySelector('.etiquetas')).toBeNull();
    expect(screen.getByRole('button', { name: /Água mineral.*mix24/ })).toBeInTheDocument();
  });

  it('card com etiquetas e selo: o selo vem depois das etiquetas', () => {
    const { container } = card('Mix de castanhas');
    const filhos = [...container.querySelector('.card__marcas')!.children];
    expect(filhos.map((f) => f.className)).toEqual(['etiquetas', 'selo']);
    expect(filhos[1]).toHaveAttribute('alt', 'Parceiro Dois');
  });

  // Nenhum item do fixture fica sem selo e sem etiquetas: a variante é montada aqui.
  const semMarcas = () => ({ ...item('Chocolate ao leite'), etiquetas: [] });

  it('card sem selo e sem etiquetas não cria linha vazia', () => {
    const { container } = render(
      <ItemCard item={semMarcas()} iconeCategoria="candy" onAbrir={() => {}} />,
    );
    expect(container.querySelector('.card__marcas')).toBeNull();
  });

  it('item com selo removido aparece sem selo', () => {
    const { container } = card('Batata');
    expect(container.querySelector('.selo')).toBeNull();
    expect(container.querySelector('.card__marcas .etiquetas')).not.toBeNull();
  });

  it('detalhe: etiquetas e selo na mesma linha, aviso de álcool mantido', () => {
    const { container } = render(
      <ItemDetail item={item('Cerveja')} iconeCategoria="cup-soda" onFechar={() => {}} />,
    );
    const marcas = container.querySelector('.detalhe__marcas') as HTMLElement;
    expect(within(marcas).getByRole('list', { name: 'Etiquetas' })).toHaveTextContent('Alcoólico');
    expect(within(marcas).getByRole('img', { name: 'mix24' })).toHaveClass('selo');
    expect(within(container).getByRole('note')).toHaveTextContent('Venda proibida');
  });

  it('detalhe sem selo e sem etiquetas não cria a linha', () => {
    const { container } = render(
      <ItemDetail item={semMarcas()} iconeCategoria="candy" onFechar={() => {}} />,
    );
    expect(container.querySelector('.detalhe__marcas')).toBeNull();
  });

  it('sizes do selo segue a proporção da imagem, limitado a 96px', () => {
    expect(
      larguraExibidaSelo('uploads/a.png', {
        'uploads/a.png': { largura: 240, altura: 80, variantes: [] },
      }),
    ).toBe(72);
    expect(
      larguraExibidaSelo('uploads/b.png', {
        'uploads/b.png': { largura: 800, altura: 80, variantes: [] },
      }),
    ).toBe(96);
    expect(larguraExibidaSelo('uploads/sem-manifesto.png', {})).toBe(96);
  });
});

describe('etiquetas novas (feature 002)', () => {
  it.each([
    ['zero-acucar', 'Zero açúcar'],
    ['com-gas', 'Com gás'],
    ['cafeina', 'Contém cafeína'],
    ['proteico', 'Proteico'],
    ['algumas-unidades', 'Só em algumas unidades'],
  ] as const)('%s mostra o rótulo "%s" com ícone decorativo', (id, rotulo) => {
    const { container } = render(<TagBadge etiqueta={id} />);
    const etiqueta = container.querySelector('.etiqueta')!;
    expect(etiqueta).toHaveTextContent(rotulo);
    expect(etiqueta.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('festivo mostra "Festivo"; Novo e Festivo usam a cor principal, as demais o destaque', () => {
    const classes = (id: Parameters<typeof TagBadge>[0]['etiqueta']) =>
      render(<TagBadge etiqueta={id} />).container.querySelector('.etiqueta')!;
    const festivo = classes('festivo');
    expect(festivo).toHaveTextContent('Festivo');
    expect(festivo).toHaveClass('etiqueta--principal');
    expect(classes('novo')).toHaveClass('etiqueta--principal');
    expect(classes('vegano')).not.toHaveClass('etiqueta--principal');
    expect(classes('zero-acucar')).not.toHaveClass('etiqueta--principal');
  });

  it('etiquetas novas não geram aviso legal', () => {
    const { container } = render(
      <ItemDetail item={item('Refrigerante')} iconeCategoria="cup-soda" onFechar={() => {}} />,
    );
    const lista = within(container).getByRole('list', { name: 'Etiquetas' });
    expect(lista).toHaveTextContent('Zero açúcar');
    expect(lista).toHaveTextContent('Contém cafeína');
    expect(within(container).queryByRole('note')).toBeNull();
  });
});

describe('ContactBlock', () => {
  it('não renderiza sem contatos', () => {
    const { container } = render(<ContactBlock contatos={{}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('mostra só os contatos preenchidos; ramal sem link', () => {
    render(<ContactBlock contatos={site.contatos} />);
    expect(screen.getByRole('link', { name: 'Conversar no WhatsApp' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Ligar/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /e-mail/ })).toBeNull();
    const ramal = screen.getByText('9');
    expect(ramal.closest('a')).toBeNull();
  });

  it('gera botões de telefone e e-mail quando preenchidos', () => {
    render(<ContactBlock contatos={{ telefone: '(51) 3333-4444', email: 'a@b.com.br' }} />);
    expect(screen.getByRole('link', { name: 'Ligar para a recepção' })).toHaveAttribute(
      'href',
      'tel:+555133334444',
    );
    expect(screen.getByRole('link', { name: 'Enviar e-mail' })).toHaveAttribute(
      'href',
      'mailto:a@b.com.br',
    );
  });
});

describe('Header', () => {
  it('mostra logotipo com alt = nome do hotel, título e boas-vindas', () => {
    render(<Header site={site} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Andrade Hotéis');
    expect(screen.getByAltText('Andrade Hotéis')).toBeInTheDocument();
    expect(screen.getByText(site.boasVindas!)).toBeInTheDocument();
  });

  it('não deixa elemento vazio sem boas-vindas nem capa', () => {
    const { container } = render(
      <Header site={{ ...site, boasVindas: undefined, fotoCapa: undefined }} />,
    );
    expect(container.querySelector('.cabecalho__boas-vindas')).toBeNull();
    expect(container.querySelector('.cabecalho__capa')).toBeNull();
  });
});

describe('GeneralInfo', () => {
  it('preserva quebras de linha', () => {
    render(<GeneralInfo texto={'Linha 1\nLinha 2'} />);
    const texto = screen.getByText(/Linha 1/);
    expect(texto.textContent).toBe('Linha 1\nLinha 2');
    expect(texto).toHaveClass('info__texto'); // white-space: pre-line no CSS
  });

  it('não renderiza se vazio', () => {
    expect(render(<GeneralInfo texto="" />).container).toBeEmptyDOMElement();
    expect(render(<GeneralInfo />).container).toBeEmptyDOMElement();
  });
});

describe('Footer', () => {
  it('exibe o rodapé e some quando vazio', () => {
    render(<Footer texto="Andrade Hotéis" />);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Andrade Hotéis');
    expect(render(<Footer texto="  " />).container).toBeEmptyDOMElement();
  });
});

describe('CategoryNav', () => {
  it('não aparece com uma única categoria exibida (regra decidida pelo App)', () => {
    const umaCategoria = { selos: catalogo.selos, categorias: catalogo.categorias.slice(0, 1) };
    render(<App conteudo={{ ...conteudoPublicado, catalogo: umaCategoria }} modoPreview />);
    expect(screen.queryByRole('navigation', { name: 'Categorias' })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Bebidas' })).toBeInTheDocument();
  });

  it('um link #cat/<slug> por categoria exibida', () => {
    render(<CategoryNav categorias={categorias} />);
    const links = within(screen.getByRole('navigation')).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '#cat/bebidas',
      '#cat/snacks',
      '#cat/chocolates',
    ]);
  });
});

describe('App', () => {
  it('renderiza categorias, informações, contatos e rodapé do conteúdo', () => {
    render(<App conteudo={conteudoPublicado} modoPreview />);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Bebidas',
      'Snacks',
      'Chocolates',
      'Informações',
      'Fale com a recepção',
    ]);
  });

  it('com todos os itens ocultos mostra o estado vazio, sem atalhos nem seções', () => {
    const oculto = {
      selos: catalogo.selos,
      categorias: catalogo.categorias.map((c) => ({
        ...c,
        itens: c.itens.map((i) => ({ ...i, visivel: false })),
      })),
    };
    const { container } = render(
      <App conteudo={{ ...conteudoPublicado, catalogo: oculto }} modoPreview />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Fale com a recepção');
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(container.querySelectorAll('section.categoria')).toHaveLength(0);
  });

  it('no modo preview abre e fecha o detalhe sem mexer no histórico', () => {
    const pushState = vi.spyOn(history, 'pushState');
    render(<App conteudo={conteudoPublicado} modoPreview />);
    fireEvent.click(screen.getByRole('button', { name: /Batata chips/ }));
    expect(screen.getByRole('heading', { level: 2, name: /Batata chips/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('heading', { level: 2, name: /Batata chips/ })).toBeNull();
    expect(pushState).not.toHaveBeenCalled();
  });
});
