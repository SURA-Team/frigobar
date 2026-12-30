/**
 * Textos da página (feature 007): vêm do `site.json` (Textos), já completados com os padrões
 * no schema. O `App` fornece; os componentes leem com `useTextos()`. Sem provedor (ex.: um
 * componente renderizado sozinho num teste), valem os textos padrão.
 */
import { createContext, useContext, type ReactNode } from 'react';
import { TEXTOS_PAGINA_PADRAO, type TextosPagina } from '../content/textosPadrao';

const TextosContext = createContext<TextosPagina>(TEXTOS_PAGINA_PADRAO);

export function TextosProvider({
  textos,
  children,
}: {
  textos: TextosPagina;
  children: ReactNode;
}) {
  return <TextosContext.Provider value={textos}>{children}</TextosContext.Provider>;
}

export function useTextos(): TextosPagina {
  return useContext(TextosContext);
}
