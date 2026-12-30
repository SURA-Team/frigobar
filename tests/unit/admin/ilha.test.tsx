import * as React from 'react';
import { act, Component } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { criarIlhas } from '../../../src/admin/ilha';

/**
 * Nos testes o "React do CMS" é o nosso: a ilha precisa funcionar igual, montando uma raiz
 * própria dentro do `<div>` desenhado pelo componente externo.
 */
const { comoIlha, comoIlhaPreview } = criarIlhas(React);

// Este arquivo usa `act` direto (sem o render da Testing Library).
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

interface PropsTeste {
  value?: string;
  onChange?: (v: string) => void;
}

class Controle extends Component<PropsTeste> {
  static desmontados = 0;
  isValid = () => (this.props.value ? true : { error: { message: 'Vazio.' } });
  componentWillUnmount() {
    Controle.desmontados += 1;
  }
  render() {
    return <span data-testid="valor">{this.props.value ?? ''}</span>;
  }
}

function Preview({ document: doc, texto }: { document?: Document; texto: string }) {
  return <p data-dono={doc === document ? 'principal' : 'outro'}>{texto}</p>;
}

/** Espera os microtasks (montagem e desmontagem das raízes internas). */
const esperar = () => act(async () => await Promise.resolve());

const raizes: Array<() => void> = [];
afterEach(() => {
  raizes.splice(0).forEach((desmontar) => desmontar());
});

function montar(elemento: React.ReactElement, doc: Document = document) {
  const conteiner = doc.createElement('div');
  doc.body.appendChild(conteiner);
  const raiz = createRoot(conteiner);
  act(() => raiz.render(elemento));
  raizes.push(() => act(() => raiz.unmount()));
  return { conteiner, raiz };
}

describe('ilha React (feature 007)', () => {
  it('monta o controle dentro de um div e renderiza de novo quando as props mudam', async () => {
    const Ilha = comoIlha(Controle);
    const { conteiner, raiz } = montar(<Ilha value="a" />);
    await esperar();
    expect(conteiner.querySelector('.ilha-campo [data-testid="valor"]')?.textContent).toBe('a');
    act(() => raiz.render(<Ilha value="b" />));
    await esperar();
    expect(conteiner.querySelector('[data-testid="valor"]')?.textContent).toBe('b');
  });

  it('repassa isValid ao controle interno', async () => {
    const Ilha = comoIlha(Controle) as unknown as React.ComponentClass<PropsTeste>;
    const ref = React.createRef<{ isValid: () => unknown }>();
    const { raiz } = montar(<Ilha ref={ref as never} value="" />);
    await esperar();
    expect(ref.current!.isValid()).toEqual({ error: { message: 'Vazio.' } });
    act(() => raiz.render(<Ilha ref={ref as never} value="ok" />));
    await esperar();
    expect(ref.current!.isValid()).toBe(true);
  });

  it('valida o valor recém-enviado mesmo antes de o painel devolvê-lo nas props', async () => {
    class ComEnvio extends Controle {
      render() {
        return (
          <button type="button" onClick={() => this.props.onChange?.('novo')}>
            {this.props.value ?? ''}
          </button>
        );
      }
    }
    const Ilha = comoIlha(ComEnvio) as unknown as React.ComponentClass<PropsTeste>;
    const ref = React.createRef<{ isValid: () => unknown }>();
    // O "painel" valida dentro do onChange, antes de renderizar com o valor novo.
    let validacao: unknown;
    const onChange = () => {
      validacao = ref.current!.isValid();
    };
    const { conteiner } = montar(<Ilha ref={ref as never} value="" onChange={onChange} />);
    await esperar();
    act(() => conteiner.querySelector('button')!.click());
    expect(validacao).toBe(true);
  });

  it('desmonta a raiz interna quando a ilha sai da tela', async () => {
    const Ilha = comoIlha(Controle);
    const antes = Controle.desmontados;
    const { raiz } = montar(<Ilha value="a" />);
    await esperar();
    act(() => raiz.render(<></>));
    await esperar();
    expect(Controle.desmontados).toBe(antes + 1);
  });

  it('pré-visualização: monta no documento onde o div foi desenhado (iframe)', async () => {
    const outro = document.implementation.createHTMLDocument('iframe');
    const Ilha = comoIlhaPreview(Preview);
    const { conteiner } = montar(<Ilha document={outro} texto="Olá" />, outro);
    await esperar();
    const p = conteiner.querySelector('.ilha-preview p');
    expect(p?.textContent).toBe('Olá');
    expect(p?.ownerDocument).toBe(outro);
    // Elemento de outro documento: o toHaveAttribute só aceita elementos do documento principal.
    expect(p?.getAttribute('data-dono')).toBe('outro');
  });
});
