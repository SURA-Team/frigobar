import { partesComNegrito } from '../content/negrito';

/** Texto com trechos `**negrito**` (feature 005). Nunca interpreta HTML. */
export function TextoComNegrito({ texto }: { texto: string }) {
  return (
    <>
      {partesComNegrito(texto).map((parte, i) =>
        parte.negrito ? <strong key={i}>{parte.texto}</strong> : parte.texto,
      )}
    </>
  );
}
