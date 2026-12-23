import { ChevronRight } from 'lucide-react';
import type { Ref } from 'react';
import type { IconeArquivo, ItemComSlug } from '../content/derive';
import { formatarPreco } from '../content/format';
import { useTextos } from './TextosContext';
import type { IconeId } from '../icons/registry';
import { Picture } from '../images/Picture';
import { IconeCategoria } from './IconeCategoria';
import { TagList } from './TagBadge';

export type VarianteCard = 'linha' | 'grade';

export interface ItemCardProps {
  item: ItemComSlug;
  iconeCategoria: IconeId;
  /** Ícone próprio da categoria (feature 007), no lugar da foto que falta. */
  iconeArquivo?: IconeArquivo;
  onAbrir: (slug: string, origem: HTMLElement) => void;
  /** `linha`: seção em lista (Frigobar); `grade`: seção em grade (feature 005). */
  variante?: VarianteCard;
  refBotao?: Ref<HTMLButtonElement>;
}

/**
 * Card do item. Em linha: foto pequena, nome, descrição em até 2 linhas, preço e seta. Em grade:
 * foto grande, nome, preço e etiquetas. O selo nunca aparece no card (feature 005, R9).
 */
export function ItemCard({
  item,
  iconeCategoria,
  iconeArquivo,
  onAbrir,
  variante = 'grade',
  refBotao,
}: ItemCardProps) {
  const { precoCortesia } = useTextos();
  const idDescricao = `desc-${item.slug}`;
  const linha = variante === 'linha';
  const comDescricao = linha && !!item.descricao;
  return (
    <button
      ref={refBotao}
      type="button"
      className={`card card--${variante}`}
      data-slug={item.slug}
      aria-haspopup="dialog"
      aria-describedby={comDescricao ? idDescricao : undefined}
      onClick={(e) => onAbrir(item.slug, e.currentTarget)}
    >
      {item.foto ? (
        // O nome já está no card: a foto é decorativa para leitores de tela.
        <Picture
          src={item.foto}
          alt=""
          className="card__foto"
          sizes={linha ? '72px' : '(min-width: 720px) 240px, 50vw'}
        />
      ) : (
        <span className="card__sem-foto" data-testid="sem-foto">
          <IconeCategoria
            icone={iconeCategoria}
            iconeArquivo={iconeArquivo}
            tamanho={linha ? 24 : 36}
          />
        </span>
      )}
      <span className="card__corpo">
        <span className="card__nome">{item.nome}</span>
        {comDescricao && (
          <span id={idDescricao} className="card__descricao">
            {item.descricao}
          </span>
        )}
        {!linha && item.preco !== undefined && (
          <span className="preco">{formatarPreco(item.preco, precoCortesia)}</span>
        )}
        {!linha && <TagList etiquetas={item.etiquetas} inline />}
      </span>
      {linha && item.preco !== undefined && (
        <span className="preco">{formatarPreco(item.preco, precoCortesia)}</span>
      )}
      {linha && <ChevronRight className="card__seta" size={16} aria-hidden="true" />}
    </button>
  );
}
