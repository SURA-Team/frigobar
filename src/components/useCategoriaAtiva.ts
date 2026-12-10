import { useEffect, useState, type RefObject } from 'react';
import { idCategoria } from './rolagem';

/** Folga abaixo do topo fixo: a categoria vira ativa um pouco antes de encostar nele. */
const FOLGA_PX = 24;
/** Tolerância de arredondamento (posições fracionárias depois da rolagem suave). */
const TOLERANCIA_PX = 2;

/**
 * Categoria no topo da área de leitura (feature 005, research R4): a última cuja borda de cima
 * já passou da linha logo abaixo do topo fixo; no fim da página, a última. Começa na primeira e
 * só mede depois de rolagem ou redimensionamento: medir na montagem forçaria um layout síncrono
 * no carregamento (ver nota da 004 em `useRolagemHorizontal`).
 *
 * @param referencia elemento da página (a barra): dá o `document` certo também na
 *   pré-visualização do painel, que roda dentro de um iframe.
 */
export function useCategoriaAtiva(
  slugs: readonly string[],
  referencia: RefObject<HTMLElement | null>,
): string | undefined {
  const chave = slugs.join('|');
  const [ativa, setAtiva] = useState<string | undefined>(slugs[0]);

  // Lista mudou (busca): se a ativa sumiu, volta para a primeira da nova lista.
  const atual = ativa && slugs.includes(ativa) ? ativa : slugs[0];

  useEffect(() => {
    const doc = referencia.current?.ownerDocument;
    const janela = doc?.defaultView;
    if (!doc || !janela) return;
    const lista = chave ? chave.split('|') : [];
    let quadro = 0;

    function medir() {
      quadro = 0;
      if (!doc || !janela || lista.length === 0) return;
      const topo = doc.querySelector('.barra-topo');
      const primeira = doc.getElementById(idCategoria(lista[0]!));
      // O atalho rola a categoria até o `scroll-margin-top` dela: essa posição tem de contar como
      // "em vista", senão o chip só acende depois de rolar mais um pouco (no computador a margem
      // passava 1 px da linha).
      const margem = primeira ? parseFloat(janela.getComputedStyle(primeira).scrollMarginTop) : 0;
      const linha =
        Math.max((topo?.getBoundingClientRect().bottom ?? 0) + FOLGA_PX, margem || 0) +
        TOLERANCIA_PX;
      let encontrada = lista[0];
      for (const slug of lista) {
        const secao = doc.getElementById(idCategoria(slug));
        if (!secao) continue;
        if (secao.getBoundingClientRect().top <= linha) encontrada = slug;
        else break;
      }
      const raiz = doc.documentElement;
      if (janela.scrollY > 0 && janela.innerHeight + janela.scrollY >= raiz.scrollHeight - 2) {
        encontrada = lista[lista.length - 1];
      }
      setAtiva(encontrada);
    }

    function agendar() {
      if (!quadro && janela) quadro = janela.requestAnimationFrame(medir);
    }

    janela.addEventListener('scroll', agendar, { passive: true });
    janela.addEventListener('resize', agendar);
    return () => {
      janela.removeEventListener('scroll', agendar);
      janela.removeEventListener('resize', agendar);
      if (quadro) janela.cancelAnimationFrame(quadro);
    };
  }, [chave, referencia]);

  return atual;
}
