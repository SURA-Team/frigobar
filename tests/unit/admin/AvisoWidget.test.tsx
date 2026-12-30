import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  AvisoControl,
  lerAviso,
  TEXTO_AVISO_EXCLUIDO,
  TEXTO_SEM_AVISOS,
  validarAviso,
} from '../../../src/admin/widgets/AvisoWidget';

type AvisoPadrao = { id?: string; nome?: string; titulo?: string; texto?: string };

/** Imitação do rascunho (prop `entry`): `getIn(['data', 'avisos'])` devolve algo com `toJS()`. */
function rascunho(avisos: AvisoPadrao[]) {
  return {
    getIn: (caminho: string[]) =>
      caminho.join('.') === 'data.avisos' ? { toJS: () => [...avisos] } : undefined,
  };
}

const AVISOS: AvisoPadrao[] = [
  { id: 'recepcao', nome: 'Pago na recepção', texto: 'Valor pago na recepção, no check-out.' },
  { id: 'auto', nome: 'Autoatendimento', texto: 'Pagamento antecipado, antes da retirada.' },
  { nome: 'Incompleto, ainda sem id', texto: '...' },
];

function renderizar(value: unknown, opcoes: { avisos?: AvisoPadrao[]; nivel?: 'secao' } = {}) {
  const onChange = vi.fn();
  const ref = createRef<AvisoControl>();
  const field = { get: (chave: string) => (chave === 'nivel' ? opcoes.nivel : undefined) };
  const props = { onChange, field, forID: 'aviso' };
  const utils = render(
    <AvisoControl ref={ref} {...props} entry={rascunho(opcoes.avisos ?? AVISOS)} value={value} />,
  );
  const rerender = (novo: unknown, avisos = opcoes.avisos ?? AVISOS) =>
    utils.rerender(<AvisoControl ref={ref} {...props} entry={rascunho(avisos)} value={novo} />);
  return { onChange, ref, rerender };
}

describe('AvisoWidget', () => {
  it('três modos; vazio = usar o aviso da seção (no item) ou sem aviso (na seção)', () => {
    renderizar('');
    const modos = screen.getAllByRole('radio').map((r) => r.closest('label')?.textContent);
    expect(modos).toEqual(['Usar o aviso da seção', 'Aviso-padrão', 'Texto próprio']);
    expect(screen.getByRole('radio', { name: 'Usar o aviso da seção' })).toBeChecked();
    renderizar(undefined, { nivel: 'secao' });
    expect(screen.getByRole('radio', { name: 'Sem aviso' })).toBeChecked();
  });

  it('aviso-padrão: lista os do rascunho (com id), com nome e trecho, e grava { padrao }', () => {
    const { onChange } = renderizar({ padrao: 'recepcao' });
    expect(screen.getByRole('radio', { name: 'Aviso-padrão' })).toBeChecked();
    const lista = screen.getByRole('combobox');
    const opcoes = [...lista.querySelectorAll('option')].map((o) => o.textContent);
    expect(opcoes).toEqual([
      'Escolha um aviso…',
      'Pago na recepção — Valor pago na recepção, no check-out.',
      'Autoatendimento — Pagamento antecipado, antes da retirada.',
    ]);
    expect(lista).toHaveValue('recepcao');
    // O texto inteiro do aviso escolhido aparece abaixo da lista.
    expect(screen.getByText('Valor pago na recepção, no check-out.')).toBeInTheDocument();
    fireEvent.change(lista, { target: { value: 'auto' } });
    expect(onChange).toHaveBeenLastCalledWith({ padrao: 'auto' });
  });

  it('aviso cadastrado no mesmo rascunho aparece sem salvar', () => {
    const { rerender } = renderizar({ padrao: '' });
    expect(screen.queryByRole('option', { name: /Promoção/ })).toBeNull();
    rerender({ padrao: '' }, [...AVISOS, { id: 'promo', nome: 'Promoção', texto: 'Grátis hoje.' }]);
    expect(screen.getByRole('option', { name: /Promoção/ })).toBeInTheDocument();
  });

  it('sem avisos cadastrados, explica onde cadastrar', () => {
    renderizar({ padrao: '' }, { avisos: [] });
    expect(screen.getByText(TEXTO_SEM_AVISOS)).toBeInTheDocument();
  });

  it('aviso-padrão excluído aparece como tal, avisa e não bloqueia', () => {
    const { ref } = renderizar({ padrao: 'apagado' });
    expect(screen.getByRole('combobox')).toHaveValue('apagado');
    expect(screen.getByRole('option', { name: TEXTO_AVISO_EXCLUIDO })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('vale o aviso da seção');
    expect(ref.current!.isValid()).toBe(true);
  });

  it('trocar de modo grava o formato de cada um', () => {
    // O painel devolve o valor gravado a cada mudança (`rerender`).
    const { onChange, rerender } = renderizar('');
    fireEvent.click(screen.getByRole('radio', { name: 'Aviso-padrão' }));
    expect(onChange).toHaveBeenLastCalledWith({ padrao: '' });
    rerender({ padrao: '' });
    fireEvent.click(screen.getByRole('radio', { name: 'Texto próprio' }));
    expect(onChange).toHaveBeenLastCalledWith({ texto: '' });
    rerender({ texto: '' });
    expect(screen.getByRole('textbox', { name: 'Texto' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Usar o aviso da seção' }));
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('texto próprio: título opcional e texto; título vazio sai do valor', () => {
    const { onChange } = renderizar({ titulo: 'Pagamento', texto: 'Pago no balcão.' });
    const titulo = screen.getByRole('textbox', { name: 'Título (opcional)' });
    const texto = screen.getByRole('textbox', { name: 'Texto' });
    expect(titulo).toHaveAttribute('maxlength', '40');
    expect(texto).toHaveAttribute('maxlength', '300');
    fireEvent.change(texto, { target: { value: 'Pago na recepção.' } });
    expect(onChange).toHaveBeenLastCalledWith({ titulo: 'Pagamento', texto: 'Pago na recepção.' });
    fireEvent.change(titulo, { target: { value: '' } });
    expect(onChange).toHaveBeenLastCalledWith({ texto: 'Pago no balcão.' });
  });

  it('isValid recusa texto próprio vazio e aviso-padrão sem escolha', () => {
    const { ref, rerender } = renderizar({ texto: '  ' });
    expect(ref.current!.isValid()).toEqual({
      error: { type: 'CUSTOM', message: 'Escreva o texto do aviso.' },
    });
    rerender({ padrao: '' });
    expect(ref.current!.isValid()).toEqual({
      error: { type: 'CUSTOM', message: 'Escolha um aviso-padrão.' },
    });
    rerender({ titulo: 'Pagamento', texto: 'Pago no balcão.' });
    expect(ref.current!.isValid()).toBe(true);
    rerender('');
    expect(ref.current!.isValid()).toBe(true);
  });

  it('lê o texto puro de antes da 007 (seção) como texto próprio', () => {
    expect(lerAviso('Consulte a recepção.')).toEqual({
      modo: 'proprio',
      aviso: { texto: 'Consulte a recepção.' },
    });
    expect(lerAviso({ toJS: () => ({ padrao: 'auto' }) })).toEqual({
      modo: 'padrao',
      aviso: { padrao: 'auto' },
    });
    expect(lerAviso(null).modo).toBe('nenhum');
    expect(validarAviso('x'.repeat(301))).toBe('O texto do aviso deve ter até 300 caracteres.');
  });
});
