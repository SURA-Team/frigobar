import type { CSSProperties } from 'react';
import { temFaixa, variaveisSecao, type GrupoExibido } from '../content/derive';
import { Picture } from '../images/Picture';
import { CategorySection } from './CategorySection';

export interface SecaoGrupoProps {
  grupo: GrupoExibido;
  onAbrir: (slug: string, origem: HTMLElement) => void;
  buscaAtiva: boolean;
  itemAberto: string | null;
}

/**
 * Uma seção da página (feature 005): faixa da marca (fora da busca) e as categorias, com as
 * cores da seção em variáveis CSS (contrato interface-publica.md §3).
 */
export function SecaoGrupo({ grupo, onAbrir, buscaAtiva, itemAberto }: SecaoGrupoProps) {
  const { secao } = grupo;
  const comFaixa = !buscaAtiva && temFaixa(secao);
  const idTitulo = `secao-${grupo.chave}`;
  const comTitulo = comFaixa && !!secao?.titulo;
  return (
    <section
      className="secao"
      data-apresentacao={grupo.apresentacao}
      data-secao={grupo.chave}
      style={variaveisSecao(grupo.cores) as CSSProperties}
      // Sem título na faixa, a seção não vira região: a categoria dentro dela já é uma região com
      // o mesmo nome (o leitor de tela anunciava "Frigobar" duas vezes).
      aria-labelledby={comTitulo ? idTitulo : undefined}
    >
      {comFaixa && secao && (
        <div className="secao__faixa">
          <span className="secao__grafismo" aria-hidden="true" />
          {secao.logo && (
            <Picture src={secao.logo} alt={secao.nome} className="secao__logo" sizes="156px" />
          )}
          {secao.titulo && (
            <h2 id={idTitulo} className="secao__titulo">
              {secao.titulo}
            </h2>
          )}
          {secao.descricao && <p className="secao__descricao">{secao.descricao}</p>}
        </div>
      )}
      {grupo.categorias.map((categoria) => (
        <CategorySection
          key={categoria.slug}
          categoria={categoria}
          grupo={grupo}
          onAbrir={onAbrir}
          semLimite={buscaAtiva}
          itemAberto={itemAberto}
          nivelTitulo={comTitulo ? 3 : 2}
        />
      ))}
    </section>
  );
}
