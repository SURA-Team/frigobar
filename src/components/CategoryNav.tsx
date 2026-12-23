import {
  Fragment,
  useEffect,
  useRef,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type RefObject,
} from 'react';
import { variaveisSecao, type GrupoExibido } from '../content/derive';
import { IconeCategoria } from './IconeCategoria';
import { useTextos } from './TextosContext';
import { preferirMovimentoReduzido, rolarParaCategoria } from './rolagem';
import { useArrastarParaRolar } from './useArrastarParaRolar';
import { useRolagemHorizontal } from './useRolagemHorizontal';

/** Folga ao trazer o chip ativo para a vista (espaço do esmaecimento e das setas). */
const FOLGA_ATIVO_PX = 48;

const bool = (valor: boolean) => (valor ? 'true' : 'false');

export interface CategoryNavProps {
  grupos: GrupoExibido[];
  /** Slug da categoria no topo da área de leitura (feature 005). */
  ativa?: string;
  refNav?: RefObject<HTMLElement | null>;
}

/**
 * Atalhos para as categorias, agrupados por seção (feature 005): divisor entre grupos e rótulo da
 * seção antes dos chips dela. O chip da categoria em vista fica preenchido com a cor da seção e a
 * barra rola sozinha até ele. Quem decide se a barra aparece é o `App` (R11 da 004).
 *
 * Com mouse: arrastar ou girar a roda sobre a barra rola as categorias (as setas da 004 saíram
 * na 005, como no Figma). Em qualquer aparelho, a borda cortada fica esmaecida, por CSS sobre os
 * atributos `data-*` do `<nav>` (contrato interface-publica.md §5 da 004).
 */
export function CategoryNav({ grupos, ativa, refNav }: CategoryNavProps) {
  const textos = useTextos();
  const lista = useRef<HTMLUListElement>(null);
  const { antes, depois } = useRolagemHorizontal(lista, grupos);
  const { arrastando } = useArrastarParaRolar(lista);
  const montado = useRef(false);

  // Mantém o chip ativo inteiro à vista, só na horizontal (nunca `scrollIntoView`, que pode
  // mexer na rolagem da página). Não mede na montagem: a primeira categoria já está à vista.
  useEffect(() => {
    if (!montado.current) {
      montado.current = true;
      return;
    }
    const el = lista.current;
    const link = el?.querySelector<HTMLElement>(`[data-ativo="true"]`);
    if (!el || !link) return;
    const caixa = el.getBoundingClientRect();
    const chip = link.getBoundingClientRect();
    let destino: number | undefined;
    if (chip.left < caixa.left + FOLGA_ATIVO_PX) {
      destino = el.scrollLeft + chip.left - caixa.left - FOLGA_ATIVO_PX;
    } else if (chip.right > caixa.right - FOLGA_ATIVO_PX) {
      destino = el.scrollLeft + chip.right - caixa.right + FOLGA_ATIVO_PX;
    }
    if (destino !== undefined) {
      el.scrollTo({
        left: Math.max(0, destino),
        behavior: preferirMovimentoReduzido() ? 'auto' : 'smooth',
      });
    }
  }, [ativa]);

  function aoClicar(evento: MouseEvent<HTMLAnchorElement>, slug: string) {
    if (rolarParaCategoria(slug)) {
      evento.preventDefault();
      // Atualiza o endereço sem criar entrada no histórico ("voltar" não percorre atalhos).
      history.replaceState(history.state, '', `#cat/${slug}`);
    }
  }

  // O atalho que recebe foco pelo teclado fica inteiro à vista (FR-008 da 004).
  function aoFocar(evento: FocusEvent<HTMLAnchorElement>) {
    evento.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  return (
    <nav
      ref={refNav}
      className="atalhos"
      aria-label={textos.rotuloCategorias}
      data-antes={bool(antes)}
      data-depois={bool(depois)}
      data-arrastando={bool(arrastando)}
    >
      <ul className="atalhos__lista" ref={lista}>
        {grupos.map((grupo, indice) => {
          const estilo = variaveisSecao(grupo.cores) as CSSProperties;
          return (
            <Fragment key={grupo.chave}>
              {indice > 0 && <li className="atalhos__divisor" aria-hidden="true" />}
              {grupo.rotuloNaBarra && grupo.secao && (
                <li className="atalhos__rotulo" style={estilo}>
                  {grupo.secao.nome}
                </li>
              )}
              {grupo.categorias.map((categoria) => {
                const ehAtiva = categoria.slug === ativa;
                return (
                  <li key={categoria.slug} style={estilo}>
                    <a
                      className="atalhos__link"
                      href={`#cat/${categoria.slug}`}
                      draggable={false}
                      aria-current={ehAtiva ? 'true' : undefined}
                      data-ativo={ehAtiva ? 'true' : undefined}
                      onClick={(e) => aoClicar(e, categoria.slug)}
                      onFocus={aoFocar}
                    >
                      <IconeCategoria
                        icone={categoria.icone}
                        iconeArquivo={categoria.iconeArquivo}
                        tamanho={16}
                      />
                      {categoria.nomeCurto ?? categoria.nome}
                    </a>
                  </li>
                );
              })}
            </Fragment>
          );
        })}
      </ul>
    </nav>
  );
}
