import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, type FocusEvent, type MouseEvent } from 'react';
import type { CategoriaComSlug } from '../content/derive';
import { IconeCategoria } from './IconeCategoria';
import { preferirMovimentoReduzido, rolarParaCategoria } from './rolagem';
import { SETA_ANTERIOR, SETA_PROXIMA } from './textos';
import { useArrastarParaRolar } from './useArrastarParaRolar';
import { useRolagemHorizontal } from './useRolagemHorizontal';

/** Área reservada às duas setas: o avanço deixa parte do último atalho à vista (research R4). */
const AREA_SETAS_PX = 96;

const bool = (valor: boolean) => (valor ? 'true' : 'false');

/**
 * Atalhos para as categorias. Quem decide se a barra aparece é o `App` (só com mais de uma
 * categoria exibida, FR-005 da 001), para a barra não sumir durante a busca (R11 da 004).
 *
 * Com mouse (feature 004): setas nos lados com categorias escondidas e arrastar para rolar. Em
 * qualquer aparelho, a borda cortada fica esmaecida. Setas e esmaecimento são CSS sobre os
 * atributos `data-*` do `<nav>` (contrato interface-publica.md §5).
 */
export function CategoryNav({ categorias }: { categorias: CategoriaComSlug[] }) {
  const lista = useRef<HTMLUListElement>(null);
  const { antes, depois } = useRolagemHorizontal(lista, categorias);
  const { arrastando } = useArrastarParaRolar(lista);

  function aoClicar(evento: MouseEvent<HTMLAnchorElement>, slug: string) {
    if (rolarParaCategoria(slug)) {
      evento.preventDefault();
      // Atualiza o endereço sem criar entrada no histórico ("voltar" não percorre atalhos).
      history.replaceState(history.state, '', `#cat/${slug}`);
    }
  }

  function rolar(sentido: 1 | -1) {
    const el = lista.current;
    if (!el) return;
    el.scrollBy({
      left: sentido * Math.max(el.clientWidth - AREA_SETAS_PX, 1),
      behavior: preferirMovimentoReduzido() ? 'auto' : 'smooth',
    });
  }

  // O atalho que recebe foco pelo teclado fica inteiro, fora da área das setas (FR-008).
  function aoFocar(evento: FocusEvent<HTMLAnchorElement>) {
    evento.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  return (
    <nav
      className="atalhos"
      aria-label="Categorias"
      data-antes={bool(antes)}
      data-depois={bool(depois)}
      data-arrastando={bool(arrastando)}
    >
      {/* Fora da ordem de Tab: cada atalho já é alcançável pelo teclado (FR-008). */}
      <button
        type="button"
        tabIndex={-1}
        className="atalhos__seta atalhos__seta--antes"
        aria-label={SETA_ANTERIOR}
        onClick={() => rolar(-1)}
      >
        <ChevronLeft aria-hidden size={20} />
      </button>
      <ul className="atalhos__lista" ref={lista}>
        {categorias.map((categoria) => (
          <li key={categoria.slug}>
            <a
              className="atalhos__link"
              href={`#cat/${categoria.slug}`}
              draggable={false}
              onClick={(e) => aoClicar(e, categoria.slug)}
              onFocus={aoFocar}
            >
              <IconeCategoria icone={categoria.icone} tamanho={18} />
              {categoria.nome}
            </a>
          </li>
        ))}
      </ul>
      <button
        type="button"
        tabIndex={-1}
        className="atalhos__seta atalhos__seta--depois"
        aria-label={SETA_PROXIMA}
        onClick={() => rolar(1)}
      >
        <ChevronRight aria-hidden size={20} />
      </button>
    </nav>
  );
}
