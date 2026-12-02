import type { ReactNode } from 'react';

export interface BarraTopoProps {
  /** Só tem efeito em tela estreita: troca a barra de categorias pelo campo de busca. */
  buscaAberta: boolean;
  children: ReactNode;
}

/**
 * Topo fixo com a busca e a barra de categorias (research R1 da 004). Os modos estreito e largo
 * são decididos só por container query sobre `.pagina`, como o restante do layout.
 */
export function BarraTopo({ buscaAberta, children }: BarraTopoProps) {
  return (
    <div className="barra-topo" data-busca-aberta={buscaAberta ? 'true' : 'false'}>
      <div className="barra-topo__conteudo">{children}</div>
    </div>
  );
}
