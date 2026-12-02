import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LARGURA_COMPUTADOR, PagePreview } from '../../../src/admin/preview/PagePreview';
import { lerFixture } from '../helpers';

/** Imitação mínima da entrada do Decap (Immutable) que o PagePreview lê. */
function entrada(slug: string, dados: unknown) {
  return {
    get: (chave: string) =>
      chave === 'slug' ? slug : chave === 'data' ? { toJS: () => dados } : undefined,
  };
}

function renderizar() {
  const props = {
    entry: entrada('catalogo', lerFixture('catalog.json')),
    getAsset: () => null,
  } as unknown as Parameters<typeof PagePreview>[0];
  return render(<PagePreview {...props} />);
}

describe('PagePreview', () => {
  // Limite próprio: é o primeiro render da página inteira dentro do preview (1–3 s sozinho) e,
  // com a suíte completa em paralelo, passava dos 5 s padrão (validacao.md da 004).
  it(
    'abre na moldura de celular e alterna para computador (FR-020, R15)',
    { timeout: 15_000 },
    () => {
      renderizar();
      const celular = screen.getByRole('button', { name: 'Celular' });
      const computador = screen.getByRole('button', { name: 'Computador' });
      expect(celular).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByLabelText('Pré-visualização no celular')).toBeInTheDocument();

      fireEvent.click(computador);
      expect(computador).toHaveAttribute('aria-pressed', 'true');
      expect(celular).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByLabelText('Pré-visualização no celular')).toBeNull();
      const moldura = screen.getByLabelText('Pré-visualização no computador');
      expect(moldura).toHaveStyle({ width: `${LARGURA_COMPUTADOR}px` });
      // A mesma página do hóspede é renderizada dentro da moldura.
      expect(moldura.querySelector('.pagina')).not.toBeNull();
    },
  );

  it('mostra o selo recém-enviado (blob) no card antes de publicar (FR-009a)', () => {
    const catalogo = lerFixture<Record<string, any>>('catalog.json'); // eslint-disable-line @typescript-eslint/no-explicit-any
    catalogo.selos.push({ id: 'novo1', nome: 'Selo Novo', imagem: 'uploads/selo-novo.png' });
    catalogo.categorias[0].itens[1].selo = 'novo1';
    const props = {
      entry: entrada('catalogo', catalogo),
      getAsset: (caminho: string) =>
        caminho === 'uploads/selo-novo.png' ? { url: 'blob:selo-novo' } : null,
    } as unknown as Parameters<typeof PagePreview>[0];
    render(<PagePreview {...props} />);
    const card = screen.getByRole('button', { name: /Refrigerante lata/ });
    expect(card.querySelector('img.selo')).toHaveAttribute('src', 'blob:selo-novo');
    expect(card.querySelector('img.selo')).toHaveAttribute('alt', 'Selo Novo');
  });
});
