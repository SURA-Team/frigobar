import { ArrowLeft, Search, X } from 'lucide-react';
import type { FormEvent, KeyboardEvent, MouseEvent, Ref } from 'react';
import { DICA_BUSCA, FECHAR_BUSCA, LIMPAR_BUSCA, ROTULO_BUSCA } from './textos';

export interface BuscaProps {
  consulta: string;
  onConsulta: (valor: string) => void;
  /** Tela estreita: a lupa abre o campo. */
  onAbrir: () => void;
  /** Tela estreita: voltar (ou Esc com o campo vazio) limpa e fecha. */
  onFechar: () => void;
  refCampo: Ref<HTMLInputElement>;
  refLupa: Ref<HTMLButtonElement>;
}

/**
 * Campo de busca do topo fixo (research R10 da 004; contrato interface-publica.md §1 e §3).
 * Lupa e voltar só aparecem em tela estreita; em tela larga o campo fica sempre aberto. Quem
 * decide é o CSS (container query), não este componente.
 */
export function Busca({ consulta, onConsulta, onAbrir, onFechar, refCampo, refLupa }: BuscaProps) {
  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    // Fecha o teclado no celular; os resultados já estão na tela.
    evento.currentTarget.querySelector('input')?.blur();
  }

  function aoTeclar(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key !== 'Escape') return;
    evento.preventDefault();
    if (consulta !== '') onConsulta('');
    else onFechar();
  }

  function limpar(evento: MouseEvent<HTMLButtonElement>) {
    onConsulta('');
    evento.currentTarget.form?.querySelector('input')?.focus();
  }

  return (
    <>
      <button
        type="button"
        className="busca__abrir"
        aria-label={ROTULO_BUSCA}
        onClick={onAbrir}
        ref={refLupa}
      >
        <Search aria-hidden size={20} />
      </button>
      <form role="search" aria-label={ROTULO_BUSCA} className="busca" onSubmit={aoEnviar}>
        <button
          type="button"
          className="busca__fechar"
          aria-label={FECHAR_BUSCA}
          onClick={onFechar}
        >
          <ArrowLeft aria-hidden size={20} />
        </button>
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
    </>
  );
}
