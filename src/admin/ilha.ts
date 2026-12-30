/**
 * "Ilhas" React (feature 007, research R2). O Sveltia CMS traz o próprio React e só aceita
 * campos e pré-visualizações feitos com ele: hooks de outra cópia quebram. Cada campo próprio e a
 * pré-visualização viram, para o Sveltia, um componente de classe mínimo, sem hooks, feito com o
 * React dele. Esse componente desenha um `<div>` e, dentro dele, monta uma raiz do **nosso** React
 * (`createRoot`), renderizada de novo a cada mudança das props. As duas cópias nunca se misturam.
 *
 * O React do CMS é recebido por parâmetro (`criarIlhas(CMS.React)`), para os testes usarem o
 * nosso.
 */
import { createElement, createRef, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';

/** O mínimo do React do CMS que as ilhas usam (`CMS.React`). */
export type ReactDoCms = Pick<typeof import('react'), 'Component' | 'createElement' | 'createRef'>;

/** Componente interno que valida o campo (`isValid` do Sveltia). */
export interface ComValidacao {
  isValid?: () => unknown;
}

type Props = Record<string, unknown>;

export function criarIlhas(R: ReactDoCms) {
  /**
   * O painel chama `isValid` logo depois de cada mudança. A raiz interna precisa já estar com as
   * props novas nesse momento, senão a validação vê o valor anterior (ex.: a fonte recém-enviada
   * aparecia como "Envie o arquivo da fonte."). Com outra cópia do React (o painel real), dá
   * para renderizar na hora com `flushSync`; com a mesma cópia (testes), o React não deixa
   * chamá-lo durante o ciclo de vida, e a renderização segue assíncrona.
   */
  const outraCopia = R.createElement !== createElement;
  /** Monta `Componente` (nosso React) dentro de um `<div>` desenhado pelo React do CMS. */
  function montar<P extends object>(
    Componente: ComponentType<P>,
    nome: string,
    classe: string,
    comRef: boolean,
  ) {
    class Ilha extends R.Component<Props> {
      static displayName = nome;
      private readonly conteiner = R.createRef<HTMLDivElement>();
      private readonly interno = createRef<ComValidacao>();
      private raiz?: Root;
      /**
       * Último valor que o controle mandou pelo `onChange` e que o painel ainda não devolveu nas
       * props. Quando o `onChange` vem de uma promessa (ex.: arquivo escolhido no `pickFile`), o
       * painel valida antes de renderizar de novo, e a validação veria o valor anterior.
       */
      private pendente?: { valor: unknown };

      private aoMudar = (valor: unknown) => {
        this.pendente = { valor };
        (this.props.onChange as ((v: unknown) => void) | undefined)?.(valor);
      };

      componentDidMount() {
        const elemento = this.conteiner.current;
        if (!elemento) return;
        this.raiz = createRoot(elemento);
        this.renderizar();
      }

      componentDidUpdate(anteriores: Props) {
        // O painel devolveu um valor novo: as props voltam a ser a fonte da verdade.
        if (anteriores.value !== this.props.value) this.pendente = undefined;
        this.renderizar();
      }

      componentWillUnmount() {
        const raiz = this.raiz;
        this.raiz = undefined;
        // Fora da fase de renderização do CMS (desmontar uma raiz durante outra renderização
        // gera aviso do React quando as duas cópias são a mesma, como nos testes).
        queueMicrotask(() => raiz?.unmount());
      }

      /** Chamado pelo painel a cada mudança e ao salvar: repassa ao componente interno. */
      isValid = () => {
        // Fora do ciclo de vida do React: dá para renderizar na hora, também nos testes.
        if (this.pendente && this.raiz) flushSync(() => this.raiz!.render(this.elemento()));
        return this.interno.current?.isValid?.() ?? true;
      };

      private elemento() {
        const props: Props = comRef
          ? { ...this.props, onChange: this.aoMudar, ref: this.interno }
          : this.props;
        if (this.pendente) props.value = this.pendente.valor;
        return createElement(Componente as ComponentType<Props>, props);
      }

      private renderizar() {
        const raiz = this.raiz;
        if (!raiz) return;
        const elemento = this.elemento();
        if (outraCopia) flushSync(() => raiz.render(elemento));
        else raiz.render(elemento);
      }

      render() {
        return R.createElement('div', { ref: this.conteiner, className: classe });
      }
    }
    return Ilha as unknown as ComponentType<P>;
  }

  return {
    /** Campo próprio: o `isValid` do Sveltia chama o do componente (de classe) interno. */
    comoIlha<P extends object>(Controle: ComponentType<P>) {
      const nome = `Ilha(${Controle.displayName ?? Controle.name ?? 'Campo'})`;
      return montar(Controle, nome, 'ilha-campo', true);
    },
    /**
     * Pré-visualização: o `<div>` é desenhado pelo Sveltia dentro do iframe, então a nossa raiz
     * fica no documento do iframe; o componente recebe `document` e `window` dele por props.
     */
    comoIlhaPreview<P extends object>(Componente: ComponentType<P>) {
      const nome = `IlhaPreview(${Componente.displayName ?? Componente.name ?? 'Preview'})`;
      return montar(Componente, nome, 'ilha-preview', false);
    },
  };
}
