import { CATALOGO_VAZIO } from './textos';

export function EmptyState() {
  return (
    <p className="vazio" role="status">
      {CATALOGO_VAZIO}
    </p>
  );
}
