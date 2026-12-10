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

  it('mostra o logotipo de seção recém-enviado (blob) na faixa antes de publicar (feature 005)', () => {
    const catalogo = lerFixture<Record<string, any>>('catalog.json'); // eslint-disable-line @typescript-eslint/no-explicit-any
    catalogo.secoes[0].logo = 'uploads/logo-secao-novo.png';
    const props = {
      entry: entrada('catalogo', catalogo),
      getAsset: (caminho: string) =>
        caminho === 'uploads/logo-secao-novo.png' ? { url: 'blob:logo-secao' } : null,
    } as unknown as Parameters<typeof PagePreview>[0];
    const { container } = render(<PagePreview {...props} />);
    const logo = container.querySelector('.secao__logo img, img.secao__logo');
    expect(logo).toHaveAttribute('src', 'blob:logo-secao');
    expect(logo).toHaveAttribute('alt', 'Loja Parceira');
    // Selos não aparecem mais nos cards (feature 005, FR-012).
    expect(container.querySelector('.card img.selo')).toBeNull();
  });

  it('avisa (sem impedir publicar) quando o texto forçado da seção fica abaixo de 4,5:1', () => {
    const catalogo = lerFixture<Record<string, any>>('catalog.json'); // eslint-disable-line @typescript-eslint/no-explicit-any
    catalogo.secoes[0].cor = '#E82429';
    catalogo.secoes[0].textoSobreCor = 'branco';
    const props = {
      entry: entrada('catalogo', catalogo),
      getAsset: () => null,
    } as unknown as Parameters<typeof PagePreview>[0];
    const { container } = render(<PagePreview {...props} />);
    expect(container.querySelector('.preview-avisos')).toHaveTextContent(
      'Seção “Loja Parceira”: contraste de 4,45:1 do texto sobre a cor e de 4,45:1 do nome',
    );
    expect(container.querySelector('.preview-erros')).toBeNull();
    expect(
      container
        .querySelector<HTMLElement>('[data-secao="loja"]')!
        .style.getPropertyValue('--cor-sobre-secao'),
    ).toBe('#FFFFFF');
  });
});
