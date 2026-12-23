import { Search, X } from 'lucide-react';
import type { FormEvent, KeyboardEvent, MouseEvent, Ref } from 'react';
import { useTextos } from './TextosContext';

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
  const textos = useTextos();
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
    <form role="search" aria-label={textos.rotuloBusca} className="busca" onSubmit={aoEnviar}>
      <span className="busca__caixa">
        <Search aria-hidden size={18} className="busca__icone" />
        <input
          ref={refCampo}
          type="search"
          className="busca__campo"
          aria-label={textos.rotuloBusca}
          placeholder={textos.dicaBusca}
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
            aria-label={textos.limparBusca}
            onClick={limpar}
          >
            <X aria-hidden size={18} />
          </button>
        )}
      </span>
    </form>
  );
}
