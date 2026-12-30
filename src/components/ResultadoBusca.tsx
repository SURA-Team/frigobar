import { useEffect, useState } from 'react';
import { textoContagem, textoSemResultado } from '../content/textos';
import { useTextos } from './TextosContext';

/** Espera depois da última tecla antes de anunciar ao leitor de tela (research R7). */
export const ATRASO_ANUNCIO_MS = 700;

export interface ContagemBuscaProps {
  consulta: string;
  buscaAtiva: boolean;
  total: number;
}

/**
 * Contagem visível na hora e anúncio para leitores de tela só depois que o hóspede para de
 * digitar, para não falar a cada tecla (FR-018).
 */
export function ContagemBusca({ consulta, buscaAtiva, total }: ContagemBuscaProps) {
  const textos = useTextos();
  const [anuncio, setAnuncio] = useState('');
  const mensagem = !buscaAtiva
    ? ''
    : total > 0
      ? textoContagem(textos, total)
      : textoSemResultado(textos, consulta.trim());

  // Reinicia a cada tecla (`consulta`), mesmo quando a contagem não muda.
  useEffect(() => {
    if (!mensagem) {
      setAnuncio('');
      return;
    }
    const espera = setTimeout(() => setAnuncio(mensagem), ATRASO_ANUNCIO_MS);
    return () => clearTimeout(espera);
  }, [mensagem, consulta]);

  return (
    <>
      {buscaAtiva && total > 0 && <p className="busca-contagem">{textoContagem(textos, total)}</p>}
      <p role="status" className="sr-only">
        {anuncio}
      </p>
    </>
  );
}

export interface SemResultadosProps {
  consulta: string;
  onLimpar: () => void;
}

export function SemResultados({ consulta, onLimpar }: SemResultadosProps) {
  const textos = useTextos();
  return (
    <div className="vazio busca-vazia">
      <p>{textoSemResultado(textos, consulta.trim())}</p>
      <button type="button" className="busca-vazia__botao" onClick={onLimpar}>
        {textos.verTodas}
      </button>
    </div>
  );
}
