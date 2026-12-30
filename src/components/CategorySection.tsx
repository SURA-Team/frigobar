import { ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ehAlcoolico,
  ITENS_INICIAIS_GRADE,
  temAlcoolico,
  type CategoriaComSlug,
  type GrupoExibido,
} from '../content/derive';
import { AlcoholNotice } from './AlcoholNotice';
import { IconeCategoria } from './IconeCategoria';
import { ItemCard } from './ItemCard';
import { idCategoria } from './rolagem';
import { textoQuantidade, textoVerTodos, textoVerTodosDe } from '../content/textos';
import { useTextos } from './TextosContext';

export interface CategorySectionProps {
  categoria: CategoriaComSlug;
  grupo: Pick<GrupoExibido, 'apresentacao' | 'secao'>;
  onAbrir: (slug: string, origem: HTMLElement) => void;
  /** Busca ativa: todos os itens encontrados aparecem (FR-008). */
  semLimite?: boolean;
  /** Item aberto no detalhe: se estiver além do limite, a categoria se expande (FR-009). */
  itemAberto?: string | null;
  /** `h2`, ou `h3` quando a seção tem faixa com título. */
  nivelTitulo?: 2 | 3;
}

/**
 * Categoria em lista (bloco areia com pílula da seção, feature 005) ou em grade (contagem,
 * limite de 6 itens e "Ver os N itens").
 */
export function CategorySection({
  categoria,
  grupo,
  onAbrir,
  semLimite = false,
  itemAberto = null,
  nivelTitulo = 2,
}: CategorySectionProps) {
  const textos = useTextos();
  const idTitulo = `titulo-${categoria.slug}`;
  const lista = grupo.apresentacao === 'lista';
  const [expandida, setExpandida] = useState(false);
  const primeiroRevelado = useRef<HTMLButtonElement>(null);
  const focarRevelado = useRef(false);

  const total = categoria.itens.length;
  const posicaoAberto = itemAberto ? categoria.itens.findIndex((i) => i.slug === itemAberto) : -1;
  // Item aberto além do limite (link direto): expande de vez, para o foco voltar ao card dele.
  const abertoEscondido = posicaoAberto >= ITENS_INICIAIS_GRADE;
  const limitada =
    !lista && !semLimite && !expandida && !abertoEscondido && total > ITENS_INICIAIS_GRADE;

  useEffect(() => {
    if (abertoEscondido) setExpandida(true);
  }, [abertoEscondido]);
  const itens = limitada ? categoria.itens.slice(0, ITENS_INICIAIS_GRADE) : categoria.itens;

  // O botão some ao expandir: o foco vai para o primeiro item revelado (R6).
  useEffect(() => {
    if (expandida && focarRevelado.current) {
      focarRevelado.current = false;
      primeiroRevelado.current?.focus();
    }
  }, [expandida]);

  const Titulo = nivelTitulo === 3 ? 'h3' : 'h2';

  return (
    // id com "/" segue o contrato public-urls.md; localize com getElementById.
    <section
      id={idCategoria(categoria.slug)}
      className={`categoria categoria--${grupo.apresentacao}`}
      aria-labelledby={idTitulo}
    >
      <div className="categoria__cabeca">
        <Titulo id={idTitulo} className="categoria__titulo">
          <IconeCategoria
            icone={categoria.icone}
            iconeArquivo={categoria.iconeArquivo}
            tamanho={22}
          />
          {categoria.nome}
        </Titulo>
        {lista ? (
          grupo.secao?.destaque && <span className="pilula">{grupo.secao.destaque}</span>
        ) : (
          <span className="categoria__quantidade">{textoQuantidade(textos, total)}</span>
        )}
      </div>
      {categoria.descricao && <p className="categoria__descricao">{categoria.descricao}</p>}
      {temAlcoolico(categoria) && <AlcoholNotice parcial={!categoria.itens.every(ehAlcoolico)} />}
      <ul className="categoria__itens">
        {itens.map((item, indice) => (
          <li key={item.slug}>
            <ItemCard
              item={item}
              iconeCategoria={categoria.icone}
              iconeArquivo={categoria.iconeArquivo}
              onAbrir={onAbrir}
              variante={lista ? 'linha' : 'grade'}
              refBotao={indice === ITENS_INICIAIS_GRADE ? primeiroRevelado : undefined}
            />
          </li>
        ))}
      </ul>
      {limitada && (
        <button
          type="button"
          className="categoria__ver-todos"
          aria-label={textoVerTodosDe(textos, total, categoria.nome)}
          onClick={() => {
            focarRevelado.current = true;
            setExpandida(true);
          }}
        >
          {textoVerTodos(textos, total)}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
