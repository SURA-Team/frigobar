import { useTextos } from './TextosContext';

export function EmptyState() {
  const textos = useTextos();
  return (
    <p className="vazio" role="status">
      {textos.catalogoVazio}
    </p>
  );
}
