import type { ReactNode } from 'react';

/**
 * Topo fixo com a busca e a barra de categorias (research R1 da 004). Em tela estreita, campo e
 * chips ficam em duas linhas; em tela larga, lado a lado (container query sobre `.pagina`).
 */
export function BarraTopo({ children }: { children: ReactNode }) {
  return (
    <div className="barra-topo">
      <div className="barra-topo__conteudo">{children}</div>
    </div>
  );
}
