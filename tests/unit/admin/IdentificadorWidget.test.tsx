import { render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { gerarIdSelo, IdentificadorControl } from '../../../src/admin/widgets/IdentificadorWidget';
import { MENSAGENS, PADROES } from '../../../src/content/schema';

describe('IdentificadorWidget', () => {
  it('gera um id válido quando o valor está vazio', () => {
    const onChange = vi.fn();
    render(<IdentificadorControl onChange={onChange} forID="id" />);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0]).toMatch(PADROES.idSelo);
    expect(onChange.mock.calls[0]![0]).toHaveLength(8);
  });

  it('gera de novo se o valor voltar vazio ao renderizar', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <IdentificadorControl onChange={onChange} value="abc12345" forID="id" />,
    );
    expect(onChange).not.toHaveBeenCalled();
    rerender(<IdentificadorControl onChange={onChange} value="" forID="id" />);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0]).toMatch(PADROES.idSelo);
  });

  it('nunca altera um id existente e o exibe', () => {
    const onChange = vi.fn();
    const { container } = render(
      <IdentificadorControl onChange={onChange} value="mix24abc" forID="id" />,
    );
    expect(onChange).not.toHaveBeenCalled();
    expect(container).toHaveTextContent('mix24abc');
  });

  it('isValid recusa id fora do padrão', () => {
    const ref = createRef<IdentificadorControl>();
    render(<IdentificadorControl ref={ref} onChange={() => {}} value="ABC!" forID="id" />);
    expect(ref.current!.isValid()).toEqual({
      error: { type: 'CUSTOM', message: MENSAGENS.idSelo },
    });
  });

  it('ids gerados variam', () => {
    const ids = new Set(Array.from({ length: 50 }, gerarIdSelo));
    expect(ids.size).toBe(50);
  });
});
