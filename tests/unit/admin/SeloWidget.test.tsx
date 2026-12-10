import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  INTERVALO_MS,
  SeloControl,
  TEXTO_SECAO_REMOVIDA,
  TEXTO_SELO_REMOVIDO,
  TEXTO_SEM_SECOES,
  TEXTO_SEM_SELOS,
} from '../../../src/admin/widgets/SeloWidget';

type Selo = { id?: string; nome?: string; imagem?: string };

/** Imitação do rascunho do Decap: `getIn(['data', 'selos'])` devolve algo com `toJS()`. */
function rascunho(estado: { selos: Selo[] }) {
  return () => ({
    getIn: (caminho: string[]) =>
      caminho.join('.') === 'data.selos' ? { toJS: () => estado.selos } : undefined,
  });
}

const doisSelos = (): { selos: Selo[] } => ({
  selos: [
    { id: 'mix24abc', nome: 'mix24', imagem: 'uploads/selo.png' },
    { id: 'parceiro2', nome: 'Parceiro Dois', imagem: 'uploads/p2.svg' },
  ],
});

function renderizar(value: string | undefined, estado = doisSelos()) {
  const onChange = vi.fn();
  const getAsset = (caminho: string) => ({ url: `blob:${caminho}` });
  const props = { onChange, getEntry: rascunho(estado), getAsset, forID: 'selo' };
  const utils = render(<SeloControl {...props} value={value} />);
  const rerender = (novo?: string) => utils.rerender(<SeloControl {...props} value={novo} />);
  return { onChange, rerender, estado };
}

describe('SeloWidget', () => {
  it('lista "Nenhum" e os selos do rascunho, com miniatura', () => {
    renderizar('');
    const grupo = screen.getByRole('radiogroup', { name: 'Selo do item' });
    const opcoes = screen.getAllByRole('radio');
    expect(opcoes.map((o) => o.textContent)).toEqual(['Nenhum', 'mix24', 'Parceiro Dois']);
    expect(grupo.querySelector('img')).toHaveAttribute('src', 'blob:uploads/selo.png');
    expect(screen.getByRole('radio', { name: 'Nenhum' })).toHaveAttribute('aria-checked', 'true');
  });

  it('marca o selo atual e grava "" ao escolher Nenhum', () => {
    const { onChange } = renderizar('parceiro2');
    expect(screen.getByRole('radio', { name: 'Parceiro Dois' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Nenhum' }));
    expect(onChange).toHaveBeenCalledWith('');
    fireEvent.click(screen.getByRole('radio', { name: 'mix24' }));
    expect(onChange).toHaveBeenLastCalledWith('mix24abc');
  });

  it('selo removido: avisa e não marca nenhuma opção', () => {
    renderizar('removido1');
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTO_SELO_REMOVIDO);
    for (const opcao of screen.getAllByRole('radio')) {
      expect(opcao).toHaveAttribute('aria-checked', 'false');
    }
  });

  it('um selo acrescentado ao rascunho aparece no render seguinte', () => {
    const { estado, rerender } = renderizar('');
    estado.selos.push({ id: 'novo1', nome: 'Novo', imagem: 'uploads/novo.png' });
    rerender('');
    expect(screen.getByRole('radio', { name: 'Novo' })).toBeInTheDocument();
  });

  it('atualiza sozinho quando a lista de selos muda, mesmo sem o Decap renderizar de novo', () => {
    vi.useFakeTimers();
    try {
      const { estado } = renderizar('');
      estado.selos.push({ id: 'novo1', nome: 'Novo', imagem: 'uploads/novo.png' });
      expect(screen.queryByRole('radio', { name: 'Novo' })).toBeNull();
      act(() => {
        vi.advanceTimersByTime(INTERVALO_MS + 10);
      });
      expect(screen.getByRole('radio', { name: 'Novo' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('ignora selo ainda sem id', () => {
    renderizar('', { selos: [{ nome: 'Incompleto' }] });
    expect(screen.queryByRole('radio', { name: 'Incompleto' })).toBeNull();
  });

  it('setas do teclado mudam a seleção', () => {
    const { onChange } = renderizar('mix24abc');
    const grupo = screen.getByRole('radiogroup');
    fireEvent.keyDown(grupo, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('parceiro2');
    fireEvent.keyDown(grupo, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('sem selos cadastrados orienta onde cadastrar', () => {
    renderizar(undefined, { selos: [] });
    expect(screen.getAllByRole('radio')).toHaveLength(1);
    expect(screen.getByText(TEXTO_SEM_SELOS)).toBeInTheDocument();
  });
});

describe('SecaoWidget (feature 005: mesmo controle com lista "secoes")', () => {
  type Secao = { id?: string; nome?: string };
  function renderizarSecao(value: string | undefined, secoes: Secao[]) {
    const onChange = vi.fn();
    const getEntry = () => ({
      getIn: (caminho: string[]) =>
        caminho.join('.') === 'data.secoes' ? { toJS: () => secoes } : undefined,
    });
    const field = { get: (chave: string) => (chave === 'lista' ? 'secoes' : undefined) };
    render(
      <SeloControl
        onChange={onChange}
        getEntry={getEntry}
        getAsset={() => null}
        forID="secao"
        field={field}
        value={value}
      />,
    );
    return { onChange };
  }

  it('lista "Nenhuma" e as seções do rascunho, e grava o id escolhido', () => {
    const { onChange } = renderizarSecao('', [
      { id: 'frigo001', nome: 'Frigobar' },
      { id: 'mix24001', nome: 'MIX 24' },
      { nome: 'Sem id ainda' },
    ]);
    screen.getByRole('radiogroup', { name: 'Seção da categoria' });
    expect(screen.getAllByRole('radio').map((o) => o.textContent)).toEqual([
      'Nenhuma',
      'Frigobar',
      'MIX 24',
    ]);
    fireEvent.click(screen.getByRole('radio', { name: 'MIX 24' }));
    expect(onChange).toHaveBeenLastCalledWith('mix24001');
  });

  it('seção removida avisa; sem seções orienta onde cadastrar', () => {
    renderizarSecao('apagada1', [{ id: 'frigo001', nome: 'Frigobar' }]);
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTO_SECAO_REMOVIDA);
  });

  it('sem seções cadastradas orienta onde cadastrar', () => {
    renderizarSecao(undefined, []);
    expect(screen.getByText(TEXTO_SEM_SECOES)).toBeInTheDocument();
  });
});
