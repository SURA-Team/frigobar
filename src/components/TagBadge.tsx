import { ETIQUETAS, type EtiquetaId } from '../icons/tags';
import { useTextos } from './TextosContext';

/** Ícone e cor vêm do registro; o nome, de Textos → Etiquetas (feature 007). */
export function TagBadge({ etiqueta, inline = false }: { etiqueta: EtiquetaId; inline?: boolean }) {
  const { icone: Icone, cor } = ETIQUETAS[etiqueta];
  const rotulo = useTextos().etiquetas[etiqueta];
  const Tag = inline ? 'span' : 'li';
  return (
    <Tag className={cor === 'principal' ? 'etiqueta etiqueta--principal' : 'etiqueta'}>
      <Icone size={14} aria-hidden="true" focusable="false" />
      {rotulo}
    </Tag>
  );
}

/**
 * Etiquetas do item. `inline` usa apenas <span> (dentro do card, que é um <button> e só
 * aceita conteúdo inline); fora dele, usa lista.
 */
export function TagList({
  etiquetas,
  inline = false,
}: {
  etiquetas: EtiquetaId[];
  inline?: boolean;
}) {
  const textos = useTextos();
  if (etiquetas.length === 0) return null;
  const badges = etiquetas.map((etiqueta) => (
    <TagBadge key={etiqueta} etiqueta={etiqueta} inline={inline} />
  ));
  return inline ? (
    <span className="etiquetas">{badges}</span>
  ) : (
    <ul className="etiquetas" aria-label={textos.rotuloEtiquetas}>
      {badges}
    </ul>
  );
}
