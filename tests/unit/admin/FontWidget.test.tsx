import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  AMOSTRA_FONTE,
  conferirArquivoFonte,
  FontControl,
  FORMATOS_FONTE,
} from '../../../src/admin/widgets/FontWidget';
import { validarFonte } from '../../../src/admin/widgets/validacao';

type Props = Partial<React.ComponentProps<typeof FontControl>>;

function renderizar(props: Props = {}) {
  const ref = createRef<FontControl>();
  const onChange = vi.fn();
  render(<FontControl ref={ref} onChange={onChange} forID="fonte" {...props} />);
  return { ref, onChange };
}

function arquivo(nome: string, tamanho: number): File {
  const f = new File(['x'], nome);
  Object.defineProperty(f, 'size', { value: tamanho });
  return f;
}

/** Abre a escolha de arquivo, devolvendo `escolhido`, e espera o campo processar. */
async function enviar(escolhido: { value: string; file?: Blob } | null) {
  const pickFile = vi.fn().mockResolvedValue(escolhido);
  const utils = renderizar({
    value: { origem: 'propria', nome: 'Marca', arquivo: '' },
    pickFile,
  });
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Enviar arquivo da fonte' }));
  });
  return { ...utils, pickFile };
}

describe('FontWidget', () => {
  it('recusa extensão .ttc', () => {
    const { ref } = renderizar({
      value: { origem: 'propria', nome: 'Marca', arquivo: 'uploads/marca.ttc' },
    });
    expect(ref.current!.isValid()).toEqual({
      error: { type: 'CUSTOM', message: 'Use arquivo de fonte WOFF2, WOFF, TTF ou OTF.' },
    });
  });

  it('aceita .woff2 publicado', () => {
    const { ref } = renderizar({
      value: { origem: 'propria', nome: 'Marca', arquivo: 'uploads/marca.woff2' },
    });
    expect(ref.current!.isValid()).toBe(true);
  });

  it('com origem padrão exige um id da lista', () => {
    expect(
      renderizar({ value: { origem: 'padrao', padrao: 'comic-sans' } }).ref.current!.isValid(),
    ).toMatchObject({
      error: { message: 'Escolha uma fonte da lista.' },
    });
  });

  it('mostra amostras das fontes padrão e troca para fonte própria', () => {
    const { onChange } = renderizar({ value: { origem: 'padrao', padrao: 'lora' } });
    expect(screen.getAllByText(AMOSTRA_FONTE)).toHaveLength(8);
    fireEvent.click(screen.getByLabelText('Fonte própria (arquivo da marca)'));
    expect(onChange).toHaveBeenCalledWith({ origem: 'propria', nome: '', arquivo: '' });
  });

  it('envia pelo pickFile do painel, só com formatos de fonte', async () => {
    const blob = 'blob:http://localhost/abc';
    const { onChange, pickFile } = await enviar({
      value: blob,
      file: arquivo('Marca-Regular.woff2', 100 * 1024),
    });
    expect(pickFile).toHaveBeenCalledWith({
      kind: 'file',
      accept: FORMATOS_FONTE,
      allowURL: false,
    });
    expect(onChange).toHaveBeenCalledWith({ origem: 'propria', nome: 'Marca', arquivo: blob });
  });

  it('arquivo já publicado: grava o caminho relativo', async () => {
    const { onChange } = await enviar({ value: '/uploads/marca.otf' });
    expect(onChange).toHaveBeenCalledWith({
      origem: 'propria',
      nome: 'Marca',
      arquivo: 'uploads/marca.otf',
    });
  });

  it('recusa na hora arquivo grande ou de outro formato, sem gravar', async () => {
    const grande = await enviar({ value: 'blob:x', file: arquivo('m.ttf', 3 * 1024 * 1024) });
    expect(screen.getByRole('alert')).toHaveTextContent(
      'O arquivo tem 3,0 MB; o limite é 2 MB. Use a versão WOFF2, que é menor.',
    );
    expect(grande.onChange).not.toHaveBeenCalled();
  });

  it('cancelar a escolha não muda nada', async () => {
    const { onChange } = await enviar(null);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('conferirArquivoFonte', () => {
  it('formato pelo nome do arquivo enviado e tamanho até 2 MB', () => {
    expect(conferirArquivoFonte({ value: 'blob:x', file: arquivo('a.ttc', 10) })).toBe(
      'Use arquivo de fonte WOFF2, WOFF, TTF ou OTF.',
    );
    expect(
      conferirArquivoFonte({ value: 'blob:x', file: arquivo('a.woff', 2 * 1024 * 1024) }),
    ).toBeNull();
    expect(
      conferirArquivoFonte({ value: 'blob:x', file: arquivo('a.woff', 2 * 1024 * 1024 + 1) }),
    ).toMatch(/limite é 2 MB/);
    expect(conferirArquivoFonte({ value: 'uploads/a.png' })).toMatch(/WOFF2/);
  });
});

describe('validarFonte', () => {
  it('cobre nome vazio, nome longo e arquivo ausente', () => {
    expect(validarFonte({ origem: 'propria', nome: '', arquivo: 'uploads/a.woff' })).toBe(
      'Informe o nome da fonte.',
    );
    expect(
      validarFonte({ origem: 'propria', nome: 'x'.repeat(61), arquivo: 'uploads/a.woff' }),
    ).toBe('O nome da fonte deve ter até 60 caracteres.');
    expect(validarFonte({ origem: 'propria', nome: 'Marca' })).toBe('Envie o arquivo da fonte.');
    expect(validarFonte({})).toBe('Escolha "Fonte da lista" ou "Fonte própria".');
    expect(validarFonte({ origem: 'padrao', padrao: 'inter' })).toBeNull();
  });
});
