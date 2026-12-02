import { useEffect, useState, type RefObject } from 'react';

export interface EstadoRolagem {
  /** Há conteúdo escondido à esquerda. */
  antes: boolean;
  /** Há conteúdo escondido à direita. */
  depois: boolean;
}

/** 1 px de tolerância para as frações de pixel do zoom (data-model da 004). */
export function medirRolagem(el: HTMLElement): EstadoRolagem {
  return {
    antes: el.scrollLeft > 1,
    depois: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
  };
}

/**
 * Diz se há conteúdo escondido antes/depois numa lista com rolagem horizontal (research R3).
 * Recalcula na rolagem (agrupada por rAF), quando a lista ou qualquer filho muda de tamanho
 * (inclusive quando a fonte do tema termina de carregar) e quando `dependencia` muda.
 */
export function useRolagemHorizontal(
  ref: RefObject<HTMLElement | null>,
  dependencia: unknown,
): EstadoRolagem {
  const [estado, setEstado] = useState<EstadoRolagem>({ antes: false, depois: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let ativo = true;
    let quadro = 0;

    const recalcular = () => {
      if (!ativo) return;
      const novo = medirRolagem(el);
      setEstado((atual) =>
        atual.antes === novo.antes && atual.depois === novo.depois ? atual : novo,
      );
    };
    const agendar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(recalcular);
    };

    el.addEventListener('scroll', agendar, { passive: true });

    // Mede dentro do callback do ResizeObserver, que roda logo depois do layout do quadro: ler
    // as medidas ali não custa nada. Medir na montagem ou num rAF posterior forçava um layout
    // síncrono da página inteira durante o carregamento (medido: ~76 ms com CPU 4× mais lenta).
    // Observar cada <li> cobre a troca da fonte do tema, que muda a largura dos atalhos sem
    // mudar a da lista. (`document.fonts.ready` não serve: resolve antes de a fonte chegar.)
    let observador: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observador = new ResizeObserver(recalcular);
      observador.observe(el);
      for (const filho of Array.from(el.children)) observador.observe(filho);
    } else {
      recalcular();
    }

    return () => {
      ativo = false;
      cancelAnimationFrame(quadro);
      el.removeEventListener('scroll', agendar);
      observador?.disconnect();
    };
  }, [ref, dependencia]);

  return estado;
}
