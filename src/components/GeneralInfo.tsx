import { TextoComNegrito } from './TextoComNegrito';
import { TITULO_INFORMACOES } from './textos';

export function GeneralInfo({ texto }: { texto?: string }) {
  if (!texto?.trim()) return null;
  return (
    <section className="info" aria-labelledby="info-titulo">
      <h2 id="info-titulo" className="info__titulo">
        {TITULO_INFORMACOES}
      </h2>
      <p className="info__texto">
        <TextoComNegrito texto={texto} />
      </p>
    </section>
  );
}
