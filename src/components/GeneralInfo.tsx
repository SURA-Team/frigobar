import { TextoComNegrito } from './TextoComNegrito';
import { useTextos } from './TextosContext';

export function GeneralInfo({ texto }: { texto?: string }) {
  const textos = useTextos();
  if (!texto?.trim()) return null;
  return (
    <section className="info" aria-labelledby="info-titulo">
      <h2 id="info-titulo" className="info__titulo">
        {textos.tituloInformacoes}
      </h2>
      <p className="info__texto">
        <TextoComNegrito texto={texto} />
      </p>
    </section>
  );
}
