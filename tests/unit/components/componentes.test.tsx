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
import { IconeCategoria } from '../../../src/components/IconeCategoria';
import { Header } from '../../../src/components/Header';
import { ItemCard } from '../../../src/components/ItemCard';
import { ItemDetail, type ItemAberto } from '../../../src/components/ItemDetail';
import { larguraExibidaSelo } from '../../../src/components/SeloItem';
import { TagBadge } from '../../../src/components/TagBadge';
import { idCategoria } from '../../../src/components/rolagem';
import { TextosProvider } from '../../../src/components/TextosContext';
import { agruparPorSecao, atribuirSlugs, categoriasExibidas } from '../../../src/content/derive';
import { conteudoPublicado } from '../../../src/content/load';

const { site, catalogo, tema } = conteudoPublicado;
const categorias = categoriasExibidas(atribuirSlugs(catalogo));
const grupos = agruparPorSecao(categorias, catalogo.secoes, tema.cores);
const todosItens = categorias.flatMap((c) => c.itens);
const item = (nome: string) => todosItens.find((i) => i.nome.startsWith(nome))!;

/** Item aberto no detalhe, com a categoria e o grupo (seção) dele. */
function aberto(nome: string, base = item(nome)): ItemAberto {
  for (const grupo of grupos) {
    for (const categoria of grupo.categorias) {
      if (categoria.itens.some((i) => i.slug === base.slug))
        return { item: base, categoria, grupo };
    }
  }
  throw new Error(`Item fora do fixture: ${nome}`);
}

describe('ItemCard', () => {
  it('corta a descrição em 2 linhas e usa miniatura decorativa', () => {
    const { container } = render(
      <ItemCard
        item={item('Chocolate 70%')}
        iconeCategoria="candy"
        onAbrir={() => {}}
        variante="linha"
      />,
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
    const { container } = render(<ItemDetail aberto={aberto('Cerveja')} onFechar={() => {}} />);
    expect(container.querySelector('dialog img')).toHaveAttribute('alt', 'Cerveja long neck');
    expect(screen.getByRole('note')).toHaveTextContent('Venda proibida para menores de 18 anos.');
  });

  it('Esc (evento cancel) e o botão Fechar pedem o fechamento', () => {
    const onFechar = vi.fn();
    const { container } = render(<ItemDetail aberto={aberto('Batata')} onFechar={onFechar} />);
    fireEvent(container.querySelector('dialog')!, new Event('cancel', { cancelable: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onFechar).toHaveBeenCalledTimes(2);
  });

  it('não mostra preço no detalhe quando o item não tem preço', () => {
    const { container } = render(
      <ItemDetail aberto={aberto('Mix de castanhas')} onFechar={() => {}} />,
    );
    expect(container.querySelector('.preco')).toBeNull();
  });

  it('não mostra aviso de álcool para item comum', () => {
    render(<ItemDetail aberto={aberto('Batata')} onFechar={() => {}} />);
    expect(screen.queryByRole('note')).toBeNull();
  });
});

describe('selo do item (feature 002; regra da 005)', () => {
  const card = (nome: string) =>
    render(<ItemCard item={item(nome)} iconeCategoria="cup-soda" onAbrir={() => {}} />);
  const detalhe = (nome: string) =>
    render(<ItemDetail aberto={aberto(nome)} onFechar={() => {}} />).container;

  it('o card nunca mostra selo (a seção identifica a marca)', () => {
    expect(card('Mix de castanhas').container.querySelector('.selo')).toBeNull();
    expect(card('Água mineral').container.querySelector('.selo')).toBeNull();
  });

  it('detalhe: selo diferente do selo da seção aparece junto das etiquetas', () => {
    const marcas = detalhe('Mix de castanhas').querySelector('.detalhe__marcas') as HTMLElement;
    expect(within(marcas).getByRole('list', { name: 'Etiquetas' })).toHaveTextContent('Vegano');
    expect(within(marcas).getByRole('img', { name: 'Parceiro Dois' })).toHaveClass('selo');
  });

  it('detalhe: o selo da marca da seção não se repete; aviso de álcool mantido', () => {
    const container = detalhe('Cerveja');
    expect(container.querySelector('.selo')).toBeNull();
    expect(within(container).getByRole('note')).toHaveTextContent('Venda proibida');
  });

  it('item com selo removido aparece sem selo', () => {
    expect(detalhe('Batata').querySelector('.selo')).toBeNull();
  });

  // Nenhum item do fixture fica sem selo e sem etiquetas: a variante é montada aqui.
  it('detalhe sem selo e sem etiquetas não cria a linha', () => {
    const semMarcas = { ...item('Chocolate ao leite'), etiquetas: [] };
    const { container } = render(
      <ItemDetail aberto={aberto('Chocolate ao leite', semMarcas)} onFechar={() => {}} />,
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
    ['algumas-unidades', 'Algumas unidades'],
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
      <ItemDetail aberto={aberto('Refrigerante')} onFechar={() => {}} />,
    );
    const lista = within(container).getByRole('list', { name: 'Etiquetas' });
    expect(lista).toHaveTextContent('Zero açúcar');
    expect(lista).toHaveTextContent('Contém cafeína');
    expect(within(container).queryByRole('note')).toBeNull();
  });
});

describe('aviso de pagamento no detalhe (feature 007)', () => {
  const caixa = (nome: string, base = item(nome), textos?: Partial<typeof site.textos>) =>
    render(
      <TextosProvider textos={{ ...site.textos, ...textos }}>
        <ItemDetail aberto={aberto(nome, base)} onFechar={() => {}} />
      </TextosProvider>,
    ).container.querySelector('.detalhe__aviso-secao');

  it('sem aviso no item, usa o da seção, só com o texto', () => {
    const aviso = caixa('Água mineral sem gás')!;
    expect(aviso).toHaveTextContent('Valores e disponibilidade: consulte a recepção.');
    expect(aviso.querySelector('.detalhe__rotulo')).toBeNull();
  });

  it('aviso-padrão do item, com o título do aviso-padrão', () => {
    const aviso = caixa('Mix de castanhas')!;
    expect(aviso.querySelector('.detalhe__rotulo')).toHaveTextContent('Pagamento');
    expect(aviso).toHaveTextContent('Autoatendimento com pagamento antecipado');
    expect(aviso).not.toHaveTextContent('consulte a recepção');
  });

  it('texto próprio do item, com título, no lugar do aviso da seção', () => {
    const aviso = caixa('Refrigerante lata')!;
    expect(aviso.querySelector('.detalhe__rotulo')).toHaveTextContent('Como pagar');
    expect(aviso).toHaveTextContent('Pago na hora, no balcão do café da manhã.');
    expect(aviso).not.toHaveTextContent('consulte a recepção');
  });

  it('sem aviso no item nem na seção, a caixa não aparece', () => {
    expect(caixa('Batata chips')).toBeNull();
  });

  it('"Título do aviso" de Textos entra quando o aviso não tem título', () => {
    const aviso = caixa('Água mineral sem gás', undefined, { tituloAviso: 'Pagamento' })!;
    expect(aviso.querySelector('.detalhe__rotulo')).toHaveTextContent('Pagamento');
    // O título próprio do aviso vence o de Textos.
    const proprio = caixa('Refrigerante lata', undefined, { tituloAviso: 'Pagamento' })!;
    expect(proprio.querySelector('.detalhe__rotulo')).toHaveTextContent('Como pagar');
  });
});

describe('ícone próprio da categoria (feature 007)', () => {
  it('SVG vira máscara na cor do texto, com o tamanho pedido e escondida de leitores de tela', () => {
    const { container } = render(
      <IconeCategoria
        icone="popcorn"
        iconeArquivo={{ caminho: 'uploads/icone.svg', tipo: 'svg' }}
        tamanho={22}
      />,
    );
    const icone = container.querySelector('.icone-proprio') as HTMLElement;
    expect(icone).toHaveAttribute('aria-hidden', 'true');
    expect(icone.style.width).toBe('22px');
    expect(icone.style.getPropertyValue('--icone-url')).toBe(
      `url("${import.meta.env.BASE_URL}uploads/icone.svg")`,
    );
    expect(container.querySelector('svg')).toBeNull();
  });

  it('PNG vira imagem decorativa; sem arquivo, o ícone da lista', () => {
    const png = render(
      <IconeCategoria icone="popcorn" iconeArquivo={{ caminho: 'uploads/i.png', tipo: 'png' }} />,
    ).container.querySelector('img')!;
    expect(png).toHaveAttribute('alt', '');
    expect(png).toHaveAttribute('src', `${import.meta.env.BASE_URL}uploads/i.png`);
    expect(png).toHaveAttribute('width', '20');
    const lista = render(<IconeCategoria icone="popcorn" />).container;
    expect(lista.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(lista.querySelector('.icone-proprio')).toBeNull();
  });

  it('Snacks (fixture) usa o SVG na barra, no título da categoria, no card sem foto e no detalhe', () => {
    render(<App conteudo={conteudoPublicado} modoPreview />);
    const snacks = document.getElementById(idCategoria('snacks'))!;
    expect(snacks.querySelector('.categoria__titulo .icone-proprio')).not.toBeNull();
    const castanhas = within(snacks).getByRole('button', { name: /Mix de castanhas/ });
    expect(castanhas.querySelector('.icone-proprio')).not.toBeNull();
    const chip = screen.getByRole('link', { name: /^Snacks/ });
    expect(chip.querySelector('.icone-proprio')).not.toBeNull();
    // Categorias sem ícone próprio continuam com o da lista.
    expect(screen.getByRole('link', { name: /^Bebidas/ }).querySelector('svg')).not.toBeNull();
    fireEvent.click(castanhas);
    expect(document.querySelector('.detalhe__sem-foto .icone-proprio')).not.toBeNull();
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
  it('reúne informações, contatos e rodapé num bloco; some quando os três estão vazios', () => {
    render(<Footer site={site} />);
    const rodape = screen.getByRole('contentinfo');
    expect(within(rodape).getByRole('heading', { name: 'Informações' })).toBeInTheDocument();
    expect(within(rodape).getByRole('link', { name: 'Conversar no WhatsApp' })).toBeInTheDocument();
    expect(rodape).toHaveTextContent('Andrade Hotéis');
    const vazio = { ...site, informacoesGerais: undefined, rodape: '  ', contatos: {} };
    expect(render(<Footer site={vazio} />).container).toBeEmptyDOMElement();
  });
});

describe('CategoryNav', () => {
  it('não aparece com uma única categoria exibida (regra decidida pelo App)', () => {
    const umaCategoria = { ...catalogo, categorias: catalogo.categorias.slice(0, 1) };
    render(<App conteudo={{ ...conteudoPublicado, catalogo: umaCategoria }} modoPreview />);
    expect(screen.queryByRole('navigation', { name: 'Categorias' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Bebidas' })).toBeInTheDocument();
  });

  it('um link #cat/<slug> por categoria exibida', () => {
    render(<CategoryNav grupos={grupos} />);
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
    // Bebidas fica dentro da faixa da seção (título h2 da faixa, categoria h3).
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Conveniência parceira',
      'Snacks',
      'Chocolates',
      'Informações',
      'Fale com a recepção',
    ]);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Bebidas');
  });

  it('com todos os itens ocultos mostra o estado vazio, sem atalhos nem seções', () => {
    const oculto = {
      ...catalogo,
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
