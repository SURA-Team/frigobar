import { useEffect, useState, type RefObject } from 'react';

/** Movimento a partir do qual um clique com o mouse vira arrasto (research R5). */
export const LIMITE_ARRASTO_PX = 6;

/**
 * Arrastar com o mouse (research R5 da 004) ou girar a roda sobre ela (feature 005) rola a lista
 * na horizontal. Toque e caneta ficam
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

    // Roda do mouse (vertical) sobre a barra rola as categorias na horizontal (feature 005, sem
    // setas). Só enquanto houver para onde rolar naquele sentido; no fim da barra, a página rola.
    // Trackpad com gesto horizontal e Shift + roda já rolam sozinhos.
    const aoGirarRoda = (e: WheelEvent) => {
      if (e.shiftKey || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const passo = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1);
      const maximo = el.scrollWidth - el.clientWidth;
      const podeRolar = passo > 0 ? el.scrollLeft < maximo - 1 : el.scrollLeft > 1;
      if (maximo <= 0 || !podeRolar) return;
      e.preventDefault();
      el.scrollLeft += passo;
    };

    el.addEventListener('pointerdown', aoPressionar);
    el.addEventListener('pointermove', aoMover);
    el.addEventListener('pointerup', terminar);
    el.addEventListener('pointercancel', terminar);
    el.addEventListener('lostpointercapture', terminar);
    el.addEventListener('click', aoClicar, true);
    el.addEventListener('dragstart', aoArrastarNativo);
    el.addEventListener('wheel', aoGirarRoda, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', aoPressionar);
      el.removeEventListener('pointermove', aoMover);
      el.removeEventListener('pointerup', terminar);
      el.removeEventListener('pointercancel', terminar);
      el.removeEventListener('lostpointercapture', terminar);
      el.removeEventListener('click', aoClicar, true);
      el.removeEventListener('dragstart', aoArrastarNativo);
      el.removeEventListener('wheel', aoGirarRoda);
    };
  }, [ref]);

  return { arrastando };
}
