import { Search, X } from 'lucide-react';
import type { FormEvent, KeyboardEvent, MouseEvent, Ref } from 'react';
import { DICA_BUSCA, LIMPAR_BUSCA, ROTULO_BUSCA } from './textos';

export interface BuscaProps {
  consulta: string;
  onConsulta: (valor: string) => void;
  refCampo: Ref<HTMLInputElement>;
}

/**
 * Campo de busca do topo fixo, sempre visível em qualquer largura (feature 005, R7; antes, no
 * celular, ficava atrás de uma lupa). Contrato: interface-publica.md §1 da 005.
 */
export function Busca({ consulta, onConsulta, refCampo }: BuscaProps) {
  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    // Fecha o teclado no celular; os resultados já estão na tela.
    evento.currentTarget.querySelector('input')?.blur();
  }

  function aoTeclar(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key !== 'Escape' || consulta === '') return;
    evento.preventDefault();
    onConsulta('');
  }

  function limpar(evento: MouseEvent<HTMLButtonElement>) {
    onConsulta('');
    evento.currentTarget.form?.querySelector('input')?.focus();
  }

  return (
    <form role="search" aria-label={ROTULO_BUSCA} className="busca" onSubmit={aoEnviar}>
      <span className="busca__caixa">
        <Search aria-hidden size={18} className="busca__icone" />
        <input
          ref={refCampo}
          type="search"
          className="busca__campo"
          aria-label={ROTULO_BUSCA}
          placeholder={DICA_BUSCA}
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          value={consulta}
          onChange={(e) => onConsulta(e.target.value)}
          onKeyDown={aoTeclar}
        />
        {consulta !== '' && (
          <button
            type="button"
            className="busca__limpar"
            aria-label={LIMPAR_BUSCA}
            onClick={limpar}
          >
            <X aria-hidden size={18} />
          </button>
        )}
      </span>
    </form>
  );
}
