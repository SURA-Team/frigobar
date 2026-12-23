import { ConciergeBell, MapPin, X } from 'lucide-react';
import { useEffect, useRef, type CSSProperties } from 'react';
import {
  ehAlcoolico,
  variaveisSecao,
  type AvisoExibido,
  type CategoriaComSlug,
  type GrupoExibido,
  type ItemComSlug,
} from '../content/derive';
import { formatarPreco } from '../content/format';
import { Picture } from '../images/Picture';
import { AlcoholNotice } from './AlcoholNotice';
import { IconeCategoria } from './IconeCategoria';
import { SeloItem } from './SeloItem';
import { TagList } from './TagBadge';
import { useTextos } from './TextosContext';

export interface ItemAberto {
  item: ItemComSlug;
  categoria: CategoriaComSlug;
  grupo: Pick<GrupoExibido, 'secao' | 'cores'>;
}

export interface ItemDetailProps {
  /** Item aberto; `null` fecha o diálogo. */
  aberto: ItemAberto | null;
  /** Pedido de fechamento (botão, fundo, Esc). Quem controla o histórico decide como fechar. */
  onFechar: () => void;
}

/**
 * Caixa do aviso de pagamento (feature 007, FR-018 a FR-021). O título é o do aviso em uso,
 * senão o texto "Título do aviso" (vazio por padrão: só o texto, como antes da 007).
 */
function AvisoPagamento({ aviso, tituloPadrao }: { aviso: AvisoExibido; tituloPadrao: string }) {
  const titulo = aviso.titulo || tituloPadrao;
  return (
    <div className="detalhe__caixa detalhe__aviso-secao">
      <ConciergeBell size={20} aria-hidden="true" focusable="false" />
      {titulo ? (
        <p>
          <span className="detalhe__rotulo">{titulo}</span>
          <span>{aviso.texto}</span>
        </p>
      ) : (
        <p>{aviso.texto}</p>
      )}
    </div>
  );
}

/**
 * Detalhe do item em <dialog> nativo (FR-004b da 001): painel que sobe da base no celular e
 * janela centralizada em tela larga (feature 005, R5). O histórico é controlado por
 * `useItemAberto`.
 */
export function ItemDetail({ aberto, onFechar }: ItemDetailProps) {
  const textos = useTextos();
  const ref = useRef<HTMLDialogElement>(null);
  const item = aberto?.item ?? null;

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (item && !dialogo.open) {
      // jsdom não implementa showModal; o atributo `open` mantém os testes de componente.
      if (typeof dialogo.showModal === 'function') dialogo.showModal();
      else dialogo.setAttribute('open', '');
    } else if (!item && dialogo.open) {
      if (typeof dialogo.close === 'function') dialogo.close();
      else dialogo.removeAttribute('open');
    }
  }, [item]);

  const idTitulo = 'detalhe-titulo';
  const secao = aberto?.grupo.secao;
  return (
    <dialog
      ref={ref}
      className="detalhe"
      aria-labelledby={item ? idTitulo : undefined}
      style={aberto ? (variaveisSecao(aberto.grupo.cores) as CSSProperties) : undefined}
      onCancel={(e) => {
        // Esc: em vez de fechar direto, segue o mesmo caminho do botão (volta no histórico).
        e.preventDefault();
        onFechar();
      }}
      onClose={() => {
        // O navegador pode fechar mesmo com preventDefault (Esc repetido); sincroniza o estado.
        if (item) onFechar();
      }}
      onClick={(e) => {
        // O conteúdo fica em `.detalhe__painel`: clique no próprio <dialog> é no fundo (R5).
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      {aberto && item && (
        <div className="detalhe__painel">
          <span className="detalhe__puxador" aria-hidden="true" />
          <div className="detalhe__topo">
            <p className="detalhe__origem">
              {secao && <span className="pilula pilula--secao">{secao.nome}</span>}
              <span className="detalhe__categoria">{aberto.categoria.nome}</span>
            </p>
            <button
              type="button"
              className="detalhe__fechar"
              aria-label={textos.fechar}
              onClick={onFechar}
              autoFocus
            >
              <X size={18} aria-hidden="true" focusable="false" />
            </button>
          </div>
          {item.foto ? (
            <Picture
              src={item.foto}
              alt={item.nome}
              className="detalhe__foto"
              sizes="(max-width: 560px) 100vw, 560px"
              prioridade
            />
          ) : (
            <div className="detalhe__sem-foto" aria-hidden="true">
              <IconeCategoria
                icone={aberto.categoria.icone}
                iconeArquivo={aberto.categoria.iconeArquivo}
                tamanho={64}
              />
            </div>
          )}
          <h2 id={idTitulo} className="detalhe__nome">
            {item.nome}
          </h2>
          {item.preco !== undefined && (
            <span className="preco detalhe__preco">
              {formatarPreco(item.preco, textos.precoCortesia)}
            </span>
          )}
          {(item.etiquetas.length > 0 || item.seloExibido) && (
            // Etiquetas à esquerda e selo à direita (FR-006 da 002); o selo só quando não é o
            // da marca da seção (R9 da 005).
            <div className="detalhe__marcas">
              <TagList etiquetas={item.etiquetas} />
              {item.seloExibido && <SeloItem selo={item.seloExibido} />}
            </div>
          )}
          {item.disponibilidade && (
            <div className="detalhe__caixa detalhe__disponibilidade">
              <MapPin size={20} aria-hidden="true" focusable="false" />
              <p>
                <span className="detalhe__rotulo">{textos.rotuloDisponibilidade}</span>
                <span className="detalhe__valor">{item.disponibilidade}</span>
              </p>
            </div>
          )}
          {item.descricao && <p className="detalhe__descricao">{item.descricao}</p>}
          {ehAlcoolico(item) && <AlcoholNotice />}
          {item.avisoExibido && (
            <AvisoPagamento aviso={item.avisoExibido} tituloPadrao={textos.tituloAviso} />
          )}
        </div>
      )}
    </dialog>
  );
}
