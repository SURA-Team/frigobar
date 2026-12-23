/**
 * Feature 007 (US2): todos os textos de interface vêm de Textos (`site.textos`), com os
 * marcadores {n}, {termo}, {categoria} e {ramal} preenchidos. Sem `textos`, a página fica igual
 * à de antes (teste de equivalência, `equivalencia-007.test.tsx`).
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../../src/App';
import { conteudoPublicado } from '../../../src/content/load';
import { catalogoSchema, siteSchema, type Conteudo } from '../../../src/content/schema';
import { lerFixture } from '../helpers';

const TEXTOS = {
  rotuloBusca: 'Procurar',
  dicaBusca: 'Digite o que procura',
  limparBusca: 'Apagar',
  verTodas: 'Voltar ao catálogo',
  contagemUm: 'Achamos 1',
  contagemVarios: 'Achamos {n}',
  semResultado: 'Nada para “{termo}”.',
  rotuloCategorias: 'Atalhos',
  catalogoVazio: 'Sem itens hoje.',
  quantidadeVarios: 'Qtd. {n}',
  verTodos: 'Mostrar {n}',
  verTodosAcessivel: 'Mostrar {n} de {categoria}',
  precoCortesia: 'Grátis',
  rotuloEtiquetas: 'Selos do item',
  rotuloDisponibilidade: 'Onde tem',
  fechar: 'Sair',
  tituloInformacoes: 'Avisos',
  tituloContatos: 'Recepção',
  botaoWhatsapp: 'Chamar no Zap',
  textoRamal: 'Ramal {ramal} do quarto',
  etiquetas: { vegano: 'Plant-based' },
};

/** Conteúdo de teste com os textos acima e Bebidas com 9 itens (botão "Ver os N itens"). */
function conteudoComTextos(): Conteudo {
  const site = siteSchema.parse({
    ...lerFixture<Record<string, unknown>>('site.json'),
    textos: TEXTOS,
  });
  const bruto = structuredClone(conteudoPublicado.catalogo);
  const bebidas = bruto.categorias.find((c) => c.nome === 'Bebidas')!;
  for (let i = 1; bebidas.itens.filter((it) => it.visivel).length < 9; i++) {
    bebidas.itens.push({ nome: `Extra ${i}`, etiquetas: [], visivel: true });
  }
  return { ...conteudoPublicado, site, catalogo: catalogoSchema.parse(bruto) };
}

describe('textos editáveis na página (feature 007)', () => {
  it('busca, barra, catálogo, informações, contatos e etiquetas usam os textos de Textos', () => {
    const { container } = render(<App conteudo={conteudoComTextos()} modoPreview />);

    const campo = screen.getByRole('searchbox', { name: 'Procurar' });
    expect(campo).toHaveAttribute('placeholder', 'Digite o que procura');
    expect(screen.getByRole('search', { name: 'Procurar' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Atalhos' })).toBeInTheDocument();

    // Grade: quantidade e "Ver os N itens", com nome acessível distinto por categoria.
    const bebidas = document.getElementById('cat/bebidas')!;
    expect(within(bebidas).getByText('Qtd. 9')).toBeInTheDocument();
    const verTodos = within(bebidas).getByRole('button', { name: 'Mostrar 9 de Bebidas' });
    expect(verTodos).toHaveTextContent('Mostrar 9');

    // Preço zero (Bombom de boas-vindas) e etiqueta renomeada.
    expect(screen.getByText('Grátis')).toBeInTheDocument();
    expect(screen.getAllByText('Plant-based').length).toBeGreaterThan(0);
    expect(screen.queryByText('Vegano')).toBeNull();

    expect(screen.getByRole('heading', { name: 'Avisos' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Recepção' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Chamar no Zap' })).toBeInTheDocument();
    // O número do ramal continua em negrito, no lugar de {ramal}.
    const ramal = container.querySelector('.contatos__ramal span')!;
    expect(ramal).toHaveTextContent('Ramal 9 do quarto');
    expect(ramal.querySelector('strong')).toHaveTextContent(/^9$/);
  });

  it('contagem com {n}, busca sem resultado com {termo} e botões da busca', async () => {
    const usuario = userEvent.setup();
    render(<App conteudo={conteudoComTextos()} modoPreview />);
    const campo = screen.getByRole('searchbox', { name: 'Procurar' });

    await usuario.type(campo, 'agua');
    expect(screen.getByText(/^Achamos \d+$/)).toBeInTheDocument();

    await usuario.clear(campo);
    await usuario.type(campo, 'zzz');
    expect(screen.getByText('Nada para “zzz”.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apagar' })).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Voltar ao catálogo' }));
    expect(campo).toHaveValue('');
  });

  it('detalhe do item: disponibilidade, lista de etiquetas e botão de fechar', () => {
    render(<App conteudo={conteudoComTextos()} modoPreview />);
    fireEvent.click(screen.getByRole('button', { name: /Bebida Whey/ }));
    const dialogo = document.querySelector('dialog')!;
    expect(within(dialogo).getByText('Onde tem')).toBeInTheDocument();
    expect(within(dialogo).getByRole('list', { name: 'Selos do item' })).toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: 'Sair' })).toBeInTheDocument();
  });

  it('catálogo vazio usa o texto de Textos', () => {
    const conteudo = conteudoComTextos();
    const catalogo = {
      ...conteudo.catalogo,
      categorias: conteudo.catalogo.categorias.map((c) => ({ ...c, visivel: false })),
    };
    render(<App conteudo={{ ...conteudo, catalogo }} modoPreview />);
    expect(screen.getByRole('status')).toHaveTextContent('Sem itens hoje.');
  });
});
