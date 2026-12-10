import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { PaletteControl } from '../../../src/admin/widgets/PaletteWidget';
import type { Tema } from '../../../src/content/schema';
import { lerFixture } from '../helpers';

const coresOk = lerFixture<Tema>('theme.json').cores;

function renderizar(value: unknown, onChange = vi.fn()) {
  const ref = createRef<PaletteControl>();
  render(<PaletteControl ref={ref} value={value} onChange={onChange} forID="cores" />);
  return { ref, onChange };
}

describe('PaletteWidget', () => {
  it('mostra a razão de contraste de cada uma das 7 regras', () => {
    renderizar(coresOk);
    const itens = screen
      .getByRole('list', { name: 'Verificação de contraste' })
      .querySelectorAll('li');
    expect([...itens].map((li) => li.dataset.regra)).toEqual([
      'texto-fundo',
      'principal-fundo',
      'botao-fundo',
      'sobre-botao',
      'sobre-etiqueta',
      'sobre-etiqueta-especial',
      'texto-cabecalho',
    ]);
    expect(itens[0]).toHaveTextContent(/✓ Texto sobre o fundo: 17,\d\d:1 \(mínimo 4,50:1\)/);
  });

  it('isValid aceita a paleta de exemplo', () => {
    const { ref } = renderizar(coresOk);
    expect(ref.current!.isValid()).toBe(true);
  });

  it('contraste baixo não bloqueia salvar: só mostra ⚠ (feature 006)', () => {
    const { ref } = renderizar({ ...coresOk, texto: '#999999' });
    expect(ref.current!.isValid()).toBe(true);
    expect(
      screen.getByText(/⚠ Texto sobre o fundo: 2,85:1 \(mínimo 4,50:1\) — abaixo do mínimo/),
    ).toBeInTheDocument();
  });

  it('isValid bloqueia cor fora de #RRGGBB, inclusive nos campos novos', () => {
    expect(renderizar({ ...coresOk, fundo: '#FFF' }).ref.current!.isValid()).toMatchObject({
      error: { message: expect.stringContaining('#RRGGBB') },
    });
    expect(renderizar({ ...coresOk, botao: 'vermelho' }).ref.current!.isValid()).toMatchObject({
      error: { message: expect.stringContaining('#RRGGBB') },
    });
    expect(renderizar({ ...coresOk, intensidadeVeu: 120 }).ref.current!.isValid()).toMatchObject({
      error: { message: expect.stringContaining('0 a 100') },
    });
  });

  it('aceita valor Immutable (como o Decap entrega) e envia a paleta completa ao alterar', () => {
    const immutable = { toJS: () => coresOk };
    const { onChange } = renderizar(immutable);
    fireEvent.change(screen.getByLabelText('Texto'), { target: { value: '#000000' } });
    expect(onChange).toHaveBeenCalledWith({ ...coresOk, texto: '#000000' });
  });

  it('texto dos botões: "Automático" por padrão; "Escolher cor" grava a cor em uso', () => {
    const { onChange } = renderizar(coresOk);
    const modo = screen.getByLabelText('Texto dos botões') as HTMLSelectElement;
    expect(modo.value).toBe('padrao');
    expect(modo.selectedOptions[0]!.textContent).toBe('Automático');
    fireEvent.change(modo, { target: { value: 'cor' } });
    // Sugere a cor que já está em uso (automático sobre #1F3A5F = branco).
    expect(onChange).toHaveBeenLastCalledWith({ ...coresOk, textoBotao: '#FFFFFF' });
  });

  it('voltar para "Automático" apaga o campo', () => {
    const { onChange } = renderizar({ ...coresOk, textoBotao: '#FFFFFF' });
    const modo = screen.getByLabelText('Texto dos botões') as HTMLSelectElement;
    expect(modo.value).toBe('cor');
    expect(screen.getByLabelText('Texto dos botões: código da cor')).toHaveValue('#FFFFFF');
    fireEvent.change(modo, { target: { value: 'padrao' } });
    expect(onChange).toHaveBeenLastCalledWith(coresOk);
  });

  it('cor dos botões vazia = "Igual à principal"; amostras usam as cores escolhidas', () => {
    renderizar({ ...coresOk, botao: '#E82429', textoBotao: '#FFFFFF' });
    const botao = screen.getByLabelText('Cor dos botões', {
      selector: 'select',
    }) as HTMLSelectElement;
    expect(botao.value).toBe('cor');
    const amostra = screen.getByLabelText('Amostras').querySelector('span:nth-child(2)')!;
    expect(amostra).toHaveTextContent('Botão');
    expect(amostra).toHaveStyle({ background: '#E82429', color: '#FFFFFF' });
    expect(
      screen.getByText(/⚠ Texto dos botões sobre a cor dos botões: 4,45:1/),
    ).toBeInTheDocument();
  });

  it('intensidade do véu: vazia mostra 88 como sugestão; número grava inteiro', () => {
    const { onChange } = renderizar(coresOk);
    const campo = screen.getByLabelText('Intensidade do véu (%)') as HTMLInputElement;
    expect(campo.value).toBe('');
    expect(campo.placeholder).toBe('88');
    fireEvent.change(campo, { target: { value: '60' } });
    expect(onChange).toHaveBeenLastCalledWith({ ...coresOk, intensidadeVeu: 60 });
  });
});
