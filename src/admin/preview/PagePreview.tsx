import type { PreviewTemplateComponentProps } from 'decap-cms-core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { App } from '../../App';
import { avisosContrasteSecoes } from '../../content/derive';
import { conteudoPublicado } from '../../content/load';
import type { Conteudo } from '../../content/schema';
import { manifestoImagens } from '../../images/manifest';
import { aplicarTema } from '../../theme/tokens';
import { aplicarFontesNoPreview } from './fontesPreview';
import {
  ARQUIVO_DA_ENTRADA,
  descreverParaAdmin,
  errosDoRascunho,
  mesclarConteudo,
} from './mesclarConteudo';

type Props = Pick<PreviewTemplateComponentProps, 'entry' | 'getAsset' | 'document'>;

const razao = (valor: number) =>
  `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}:1`;

/** URL para exibir um arquivo do conteúdo no preview (blob se o upload ainda não foi publicado). */
function criarResolvedor(getAsset: Props['getAsset']) {
  return (caminho: string): string | undefined => {
    if (manifestoImagens[caminho]) return undefined; // Picture usa as variantes otimizadas
    try {
      const asset = getAsset(caminho) as unknown as { url?: string; toString(): string } | null;
      const url = asset?.url ?? asset?.toString();
      return url && url !== '[object Object]' ? url : undefined;
    } catch {
      return undefined;
    }
  };
}

function trocarMidias(conteudo: Conteudo, resolver: (c: string) => string | undefined): Conteudo {
  const trocar = (c?: string) => (c ? (resolver(c) ?? c) : c);
  return {
    ...conteudo,
    site: {
      ...conteudo.site,
      logo: trocar(conteudo.site.logo)!,
      fotoCapa: trocar(conteudo.site.fotoCapa),
    },
    catalogo: {
      secoes: conteudo.catalogo.secoes.map((secao) => ({ ...secao, logo: trocar(secao.logo) })),
      // Imagem do selo recém-enviada (ainda não publicada) aparece via blob, como as fotos.
      selos: conteudo.catalogo.selos.map((selo) => ({ ...selo, imagem: trocar(selo.imagem)! })),
      categorias: conteudo.catalogo.categorias.map((categoria) => ({
        ...categoria,
        itens: categoria.itens.map((item) => ({ ...item, foto: trocar(item.foto) })),
      })),
    },
  };
}

/** Largura em que o modo "Computador" renderiza a página antes de reduzi-la para caber. */
export const LARGURA_COMPUTADOR = 1280;

type Modo = 'celular' | 'computador';

/** Fator de `zoom` para a página de 1280px caber na largura do painel de pré-visualização. */
function useEscalaComputador(ativo: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(1);
  useEffect(() => {
    // O preview roda dentro de um iframe: a largura que importa é a da janela dele.
    const janela = ref.current?.ownerDocument.defaultView;
    if (!ativo || !janela) return;
    // clientWidth desconta a barra de rolagem; 16px = padding lateral da área de preview.
    const medir = () => {
      const largura = janela.document.documentElement.clientWidth - 16;
      if (largura > 0) setEscala(Math.min(1, largura / LARGURA_COMPUTADOR));
    };
    medir();
    janela.addEventListener('resize', medir);
    return () => janela.removeEventListener('resize', medir);
  }, [ativo]);
  return { ref, escala };
}

/**
 * Pré-visualização do CMS: renderiza a página do hóspede com os mesmos componentes (FR-020),
 * numa moldura de celular ou de computador, e avisa o que impediria a publicação (research R4).
 */
export function PagePreview({ entry, getAsset, document: docPreview }: Props) {
  const slug = String(entry.get('slug') ?? 'catalogo');
  const arquivo = ARQUIVO_DA_ENTRADA[slug] ?? 'catalogo';
  const dadosImmutable = entry.get('data');
  const dados = useMemo<unknown>(
    () =>
      dadosImmutable && typeof dadosImmutable.toJS === 'function' ? dadosImmutable.toJS() : {},
    [dadosImmutable],
  );

  const resolver = useMemo(() => criarResolvedor(getAsset), [getAsset]);
  const conteudo = useMemo(
    () => trocarMidias(mesclarConteudo(conteudoPublicado, dados, arquivo), resolver),
    [dados, arquivo, resolver],
  );
  const erros = useMemo(() => errosDoRascunho(arquivo, dados), [arquivo, dados]);
  // Texto da seção forçado (branco/preto) abaixo de 4,5:1: avisa, mas não impede publicar.
  const avisos = useMemo(
    () => avisosContrasteSecoes(conteudo.catalogo.secoes, conteudo.tema.cores),
    [conteudo.catalogo.secoes, conteudo.tema.cores],
  );
  const [modo, setModo] = useState<Modo>('celular');
  const { ref, escala } = useEscalaComputador(modo === 'computador');

  useEffect(() => {
    if (docPreview) aplicarTema(conteudo.tema, docPreview.documentElement);
  }, [conteudo.tema, docPreview]);

  useEffect(() => {
    if (docPreview) void aplicarFontesNoPreview(conteudo.tema.fontes, docPreview, resolver);
  }, [conteudo.tema.fontes, docPreview, resolver]);

  return (
    <div className="preview-area" ref={ref}>
      <div className="preview-modos" role="group" aria-label="Ver a página como">
        {(['celular', 'computador'] as const).map((opcao) => (
          <button
            key={opcao}
            type="button"
            aria-pressed={modo === opcao}
            onClick={() => setModo(opcao)}
          >
            {opcao === 'celular' ? 'Celular' : 'Computador'}
          </button>
        ))}
      </div>
      {erros.length > 0 && (
        <div className="preview-erros" role="alert">
          <strong>Este rascunho não pode ser publicado:</strong>
          <ul>
            {erros.map((erro, i) => (
              <li key={i}>{descreverParaAdmin(erro)}</li>
            ))}
          </ul>
        </div>
      )}
      {avisos.length > 0 && (
        <div className="preview-avisos" role="status">
          <strong>Atenção ao contraste:</strong>
          <ul>
            {avisos.map((aviso) => (
              <li key={aviso.indice}>
                Seção “{aviso.nome}”: contraste de {razao(aviso.razao)} do texto sobre a cor e de{' '}
                {razao(aviso.razaoRotulo)} do nome da seção sobre o fundo; o mínimo de leitura é
                4,5:1. Pode ficar difícil de ler para quem enxerga pouco. Para o sistema ajustar as
                cores, use “Automático” em Texto sobre a cor.
              </li>
            ))}
          </ul>
        </div>
      )}
      {modo === 'celular' ? (
        <div className="preview-celular" aria-label="Pré-visualização no celular">
          <App conteudo={conteudo} modoPreview />
        </div>
      ) : (
        <div
          className="preview-computador"
          aria-label="Pré-visualização no computador"
          style={{ width: LARGURA_COMPUTADOR, zoom: escala }}
        >
          <App conteudo={conteudo} modoPreview />
        </div>
      )}
    </div>
  );
}
