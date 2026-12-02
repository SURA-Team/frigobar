/** Id da seção de uma categoria (contrato public-urls.md). Contém "/": use getElementById. */
export function idCategoria(slug: string): string {
  return `cat/${slug}`;
}

/** Preferência do sistema "reduzir movimento" (falso onde `matchMedia` não existe). */
export function preferirMovimentoReduzido(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function rolarParaCategoria(slug: string): boolean {
  const alvo = document.getElementById(idCategoria(slug));
  if (!alvo) return false;
  alvo.scrollIntoView({
    behavior: preferirMovimentoReduzido() ? 'auto' : 'smooth',
    block: 'start',
  });
  return true;
}
