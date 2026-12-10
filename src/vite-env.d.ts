/// <reference types="vite/client" />

declare module 'virtual:conteudo' {
  import type { Conteudo } from './content/schema';
  const conteudo: Conteudo;
  export default conteudo;
}

interface ImportMetaEnv {
  /** URL do Worker OAuth do CMS (variável de repositório CMS_AUTH_URL). */
  readonly VITE_CMS_AUTH_URL?: string;
  /** Porta do decap-server no `npm run cms:local`, quando não for a 8081. */
  readonly VITE_CMS_PORTA_LOCAL?: string;
}

declare module 'decap-cms-locales' {
  export const pt: Record<string, unknown>;
}
