import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CategorySection } from '../../../src/components/CategorySection';
import type { CategoriaComSlug } from '../../../src/content/derive';

const AVISO = 'Venda proibida para menores de 18 anos. Beba com moderação.';

function categoria(etiquetasPorItem: ('alcoolico' | 'com-gas')[][]): CategoriaComSlug {
  return {
    nome: 'Bebidas',
    slug: 'bebidas',
    icone: 'beer',
    visivel: true,
    itens: etiquetasPorItem.map((etiquetas, i) => ({
      nome: `Item ${i}`,
      slug: `item-${i}`,
      etiquetas,
      visivel: true,
    })),
  };
}

function montar(etiquetasPorItem: ('alcoolico' | 'com-gas')[][]) {
  render(
    <CategorySection
      categoria={categoria(etiquetasPorItem)}
      grupo={{ apresentacao: 'lista' }}
      onAbrir={() => {}}
    />,
  );
}

describe('aviso de álcool na categoria (FR-004a da 001)', () => {
  it('categoria mista: diz que só alguns itens são alcoólicos', () => {
    montar([['com-gas'], ['alcoolico']]);
    expect(screen.getByRole('note')).toHaveTextContent(`Alguns itens são alcoólicos. ${AVISO}`);
  });

  it('categoria só com alcoólicos: aviso sem a abertura', () => {
    montar([['alcoolico'], ['alcoolico']]);
    expect(screen.getByRole('note').textContent).toBe(AVISO);
  });

  it('categoria sem alcoólicos: nenhum aviso', () => {
    montar([['com-gas']]);
    expect(screen.queryByRole('note')).toBeNull();
  });
});
