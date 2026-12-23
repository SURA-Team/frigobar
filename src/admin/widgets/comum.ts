/**
 * Utilitários compartilhados pelos campos próprios do painel (Sveltia CMS desde a feature 007).
 * Os campos são componentes do nosso React, montados como "ilhas" (`src/admin/ilha.ts`).
 */
import type { CSSProperties } from 'react';

/** O painel pode entregar valores de objeto como Immutable Map; após onChange, objeto comum. */
export function paraObjeto<T extends object>(valor: unknown): Partial<T> {
  if (valor && typeof (valor as { toJS?: unknown }).toJS === 'function') {
    return (valor as { toJS: () => Partial<T> }).toJS();
  }
  return valor && typeof valor === 'object' ? (valor as Partial<T>) : {};
}

/** Resposta de erro no formato que o painel exibe sob o campo (`isValid`). */
export function erroCms(mensagem: string) {
  return { error: { type: 'CUSTOM', message: mensagem } };
}

/** Arquivo escolhido pelo `pickFile` do Sveltia. */
export interface ArquivoEscolhido {
  /** Valor a gravar: caminho público, ou blob temporário trocado pelo caminho ao salvar. */
  value: string;
  file?: Blob;
}

/** Leitura do rascunho (Immutable Map do Sveltia). */
export interface Rascunho {
  getIn?: (caminho: string[]) => unknown;
}

export interface PropsWidget<V = unknown> {
  value?: V;
  onChange: (valor: unknown) => void;
  forID?: string;
  classNameWrapper?: string;
  field?: {
    get: (chave: string, padrao?: unknown) => unknown;
    getIn?: (caminho: string[]) => unknown;
  };
  /**
   * Rascunho aberto (Immutable Map). O Sveltia atualiza a prop a cada mudança em qualquer campo,
   * então listas cadastradas mais acima (selos, seções, avisos) aparecem sem salvar.
   */
  entry?: Rascunho;
  /** Arquivo de mídia (upload ainda não publicado vira blob). */
  getAsset?: (caminho: string) => unknown;
  /** Abre a escolha de arquivo do painel (envio ou arquivo já existente). */
  pickFile?: (opcoes?: {
    kind?: 'file' | 'image';
    accept?: string;
    multiple?: boolean;
    allowURL?: boolean;
  }) => Promise<ArquivoEscolhido | ArquivoEscolhido[] | null>;
}

/** Lê um caminho do rascunho (prop `entry`) como objeto/array comum. */
export function lerDoRascunho(entry: Rascunho | undefined, caminho: string[]): unknown {
  const valor = entry?.getIn?.(caminho);
  if (valor && typeof (valor as { toJS?: unknown }).toJS === 'function') {
    return (valor as { toJS: () => unknown }).toJS();
  }
  return valor;
}

export const estilos = {
  caixa: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    padding: 12,
    border: '2px solid #dfdfe3',
    borderRadius: 5,
    background: '#fff',
  } satisfies CSSProperties,
  linha: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  } satisfies CSSProperties,
  rotulo: {
    minWidth: 110,
    fontSize: 13,
    fontWeight: 600,
    color: '#313d3e',
  } satisfies CSSProperties,
  input: {
    padding: '6px 8px',
    border: '1px solid #c8ccd0',
    borderRadius: 4,
    font: 'inherit',
    fontSize: 14,
  } satisfies CSSProperties,
  dica: { fontSize: 12, color: '#5b6770', margin: 0 } satisfies CSSProperties,
} as const;
