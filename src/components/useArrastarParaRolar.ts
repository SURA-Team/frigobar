import { useEffect, useState, type RefObject } from 'react';

/** Movimento a partir do qual um clique com o mouse vira arrasto (research R5). */
export const LIMITE_ARRASTO_PX = 6;

/**
 * Arrastar com o mouse rola a lista na horizontal (research R5 da 004). Toque e caneta ficam
 * com a rolagem nativa. O clique que encerra um arrasto é cancelado, para o arrasto não abrir
 * o atalho em que começou ou terminou.
 */
export function useArrastarParaRolar(ref: RefObject<HTMLElement | null>): {
  arrastando: boolean;
} {
  const [arrastando, setArrastando] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let inicio: { id: number; x: number; scrollLeft: number } | null = null;
    let emArrasto = false;
    let cancelarProximoClique = false;

    const terminar = () => {
      if (emArrasto) {
        cancelarProximoClique = true;
        emArrasto = false;
        setArrastando(false);
      }
      inicio = null;
    };

    const aoPressionar = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      // Soltar fora da lista não gera clique: o próximo clique legítimo não pode ser cancelado.
      cancelarProximoClique = false;
      inicio = { id: e.pointerId, x: e.clientX, scrollLeft: el.scrollLeft };
    };

    const aoMover = (e: PointerEvent) => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const dx = e.clientX - inicio.x;
      if (!emArrasto) {
        if (Math.abs(dx) <= LIMITE_ARRASTO_PX) return;
        emArrasto = true;
        setArrastando(true);
        el.setPointerCapture(e.pointerId);
      }
      el.scrollLeft = inicio.scrollLeft - dx;
    };

    const aoClicar = (e: MouseEvent) => {
      if (!cancelarProximoClique) return;
      cancelarProximoClique = false;
      e.preventDefault();
      e.stopPropagation();
    };

    const aoArrastarNativo = (e: DragEvent) => e.preventDefault();

    el.addEventListener('pointerdown', aoPressionar);
    el.addEventListener('pointermove', aoMover);
    el.addEventListener('pointerup', terminar);
    el.addEventListener('pointercancel', terminar);
    el.addEventListener('lostpointercapture', terminar);
    el.addEventListener('click', aoClicar, true);
    el.addEventListener('dragstart', aoArrastarNativo);
    return () => {
      el.removeEventListener('pointerdown', aoPressionar);
      el.removeEventListener('pointermove', aoMover);
      el.removeEventListener('pointerup', terminar);
      el.removeEventListener('pointercancel', terminar);
      el.removeEventListener('lostpointercapture', terminar);
      el.removeEventListener('click', aoClicar, true);
      el.removeEventListener('dragstart', aoArrastarNativo);
    };
  }, [ref]);

  return { arrastando };
}
