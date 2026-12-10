import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Sem `globals: true` no Vitest, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(() => {
  cleanup();
});

// APIs de rolagem e de captura de ponteiro que o jsdom não implementa (feature 004, análise U2; `scrollTo` desde a 005).
// Só são simuladas quando ausentes; os testes podem espiá-las ou trocá-las por `vi.fn()` próprios.
if (typeof Element !== 'undefined') {
  const prototipo = Element.prototype as unknown as Record<string, unknown>;
  for (const nome of [
    'scrollIntoView',
    'scrollBy',
    'scrollTo',
    'setPointerCapture',
    'releasePointerCapture',
    'hasPointerCapture',
  ]) {
    if (!(nome in prototipo)) prototipo[nome] = vi.fn();
  }
}
