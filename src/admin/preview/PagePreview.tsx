import { useEffect, useMemo, useRef, useState } from 'react';
import { App } from '../../App';
import { conteudoPublicado } from '../../content/load';
import { PREFIXO_UPLOADS, type Conteudo } from '../../content/schema';
import { manifestoImagens } from '../../images/manifest';
import { aplicarTema } from '../../theme/tokens';
import { aplicarFontesNoPreview } from './fontesPreview';
import {
  ARQUIVO_DA_ENTRADA,
  avisosDoRascunho,
  descreverParaAdmin,
  errosDoRascunho,
  mesclarConteudo,
} from './mesclarConteudo';

/** Rascunho aberto no painel (Immutable Map do Sveltia). */
interface EntradaPainel {
  get(chave: string): unknown;
}

/**
 * Props da pré-visualização do Sveltia que a página usa. O componente roda no nosso React,
 * montado como ilha (`comoIlhaPreview`) dentro do iframe; `document` é o do iframe.
 */
export interface PropsPreview {
  entry: EntradaPainel;
  getAsset: (caminho: string) => { url?: string; toString(): string } | null | undefined;
  document?: Document;
}

/** Sufixo que conserva a extensão de um SVG enviado e ainda não salvo (blob não tem extensão). */
export const MARCA_SVG = '#.svg';

/** URL para exibir um arquivo do conteúdo no preview (blob se o upload ainda não foi publicado). */
function criarResolvedor(getAsset: PropsPreview['getAsset']) {
  return (caminho: string): string | undefined => {
    // Arquivo recém-enviado: o Sveltia guarda no rascunho o próprio endereço temporário.
    if (caminho.startsWith('blob:')) return caminho;
    if (manifestoImagens[caminho]) return undefined; // Picture usa as variantes otimizadas
    try {
      const asset = getAsset(caminho);
      const url = asset?.url ?? asset?.toString();
      return url && url !== '[object Object]' ? url : undefined;
    } catch {
      return undefined;
    }
  };
}

/** O Sveltia grava `/uploads/...`; a página (e o manifesto de imagens) usam `uploads/...`. */
function semBarraInicial(caminho: string): string {
  return caminho.startsWith(`/${PREFIXO_UPLOADS}`) ? caminho.slice(1) : caminho;
}

/**
 * Ícones próprios enviados e ainda não salvos (`blob:` sem extensão) que são SVG. O tipo vem do
 * próprio arquivo, lido uma vez por endereço.
 */
function useSvgsNaoSalvos(conteudo: Conteudo): ReadonlySet<string> {
  const [svgs, setSvgs] = useState<ReadonlySet<string>>(() => new Set());
  const vistos = useRef(new Set<string>());
  const blobs = conteudo.catalogo.categorias
    .map((c) => c.iconeArquivo)
    .filter((c): c is string => !!c?.startsWith('blob:'));
  const chave = blobs.join(' ');
  useEffect(() => {
    let ativo = true;
    for (const url of chave ? chave.split(' ') : []) {
      if (vistos.current.has(url)) continue;
      vistos.current.add(url);
      fetch(url)
        .then((r) => r.blob())
        .then((arquivo) => {
          if (ativo && arquivo.type.includes('svg')) setSvgs((atual) => new Set(atual).add(url));
        })
        .catch(() => {
          // Sem o arquivo: fica como imagem comum.
        });
    }
    return () => {
      ativo = false;
    };
  }, [chave]);
  return svgs;
}

function trocarMidias(
  conteudo: Conteudo,
  resolver: (c: string) => string | undefined,
  svgsNaoSalvos: ReadonlySet<string> = new Set(),
): Conteudo {
  const trocar = (c?: string) => {
    if (!c) return c;
    const caminho = semBarraInicial(c);
    return resolver(caminho) ?? caminho;
  };
  return {
    ...conteudo,
    site: {
      ...conteudo.site,
      logo: trocar(conteudo.site.logo)!,
      fotoCapa: trocar(conteudo.site.fotoCapa),
    },
    catalogo: {
      ...conteudo.catalogo,
      secoes: conteudo.catalogo.secoes.map((secao) => ({ ...secao, logo: trocar(secao.logo) })),
      // Imagem do selo recém-enviada (ainda não publicada) aparece via blob, como as fotos.
      selos: conteudo.catalogo.selos.map((selo) => ({ ...selo, imagem: trocar(selo.imagem)! })),
      categorias: conteudo.catalogo.categorias.map((categoria) => ({
        ...categoria,
        // Ícone próprio recém-enviado (feature 007) aparece via blob, como as fotos.
        // O `#.svg` guarda o tipo, que a página lê pela extensão do caminho.
        iconeArquivo:
          categoria.iconeArquivo &&
          (/\.svg$/i.test(categoria.iconeArquivo) || svgsNaoSalvos.has(categoria.iconeArquivo))
            ? marcarSvg(trocar(categoria.iconeArquivo)!)
            : trocar(categoria.iconeArquivo),
        itens: categoria.itens.map((item) => ({ ...item, foto: trocar(item.foto) })),
      })),
    },
  };
}

function marcarSvg(url: string): string {
  return url.startsWith('blob:') && !url.endsWith(MARCA_SVG) ? url + MARCA_SVG : url;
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
export function PagePreview({ entry, getAsset, document: docPreview }: PropsPreview) {
  // Arquivo da coleção: o slug da entrada é o nome do arquivo; a coleção tem o mesmo nome.
  const slug = String(entry.get('slug') || entry.get('collection') || 'catalogo');
  const arquivo = ARQUIVO_DA_ENTRADA[slug] ?? 'catalogo';
  const dadosImmutable = entry.get('data') as { toJS?: () => unknown } | undefined;
  const dados = useMemo<unknown>(
    () => (typeof dadosImmutable?.toJS === 'function' ? dadosImmutable.toJS() : {}),
    [dadosImmutable],
  );

  const resolver = useMemo(() => criarResolvedor(getAsset), [getAsset]);
  const mesclado = useMemo(
    () => mesclarConteudo(conteudoPublicado, dados, arquivo),
    [dados, arquivo],
  );
  // Ícone SVG recém-enviado: o blob não tem extensão, e o tipo decide máscara ou imagem.
  const svgsNaoSalvos = useSvgsNaoSalvos(mesclado);
  const conteudo = useMemo(
    () => trocarMidias(mesclado, resolver, svgsNaoSalvos),
    [mesclado, resolver, svgsNaoSalvos],
  );
  const erros = useMemo(() => errosDoRascunho(arquivo, dados), [arquivo, dados]);
  // Contraste abaixo do mínimo (tema e seções): avisa, mas não impede publicar (feature 006).
  const avisos = useMemo(() => avisosDoRascunho(conteudo, arquivo), [conteudo, arquivo]);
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
          <strong>Atenção ao contraste (pode publicar assim):</strong>
          <ul>
            {avisos.map((aviso) => (
              <li key={aviso}>{aviso}</li>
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
