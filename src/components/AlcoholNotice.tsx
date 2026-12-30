import { TriangleAlert } from 'lucide-react';
import { ALGUNS_ALCOOLICOS, AVISO_ALCOOL } from '../icons/tags';

/** `parcial`: só parte dos itens da categoria é alcoólica, e o aviso começa dizendo isso. */
export function AlcoholNotice({ parcial = false }: { parcial?: boolean }) {
  return (
    <p className="aviso-alcool" role="note">
      <TriangleAlert size={16} aria-hidden="true" focusable="false" />
      <span>{parcial ? `${ALGUNS_ALCOOLICOS} ${AVISO_ALCOOL}` : AVISO_ALCOOL}</span>
    </p>
  );
}
