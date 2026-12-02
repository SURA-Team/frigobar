import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BarraTopo } from './components/BarraTopo';
import { Busca } from './components/Busca';
import { CategoryNav } from './components/CategoryNav';
import { CategorySection } from './components/CategorySection';
import { ContactBlock } from './components/ContactBlock';
import { EmptyState } from './components/EmptyState';
import { Footer } from './components/Footer';
import { GeneralInfo } from './components/GeneralInfo';
import { Header } from './components/Header';
import { ItemDetail } from './components/ItemDetail';
import { ContagemBusca, SemResultados } from './components/ResultadoBusca';
import { rolarParaCategoria } from './components/rolagem';
import { useItemAberto } from './components/useItemAberto';
import { criarIndiceBusca, filtrarCatalogo, termosDaBusca } from './content/busca';
import { atribuirSlugs, categoriasExibidas } from './content/derive';
import type { Conteudo } from './content/schema';

export interface AppProps {
  /** Conteúdo por props: a página pública passa o publicado; o preview do CMS, o rascunho. */
  conteudo: Conteudo;
  /** Na pré-visualização do CMS o detalhe abre/fecha sem mexer no histórico. */
  modoPreview?: boolean;
}

/** Elemento sendo exibido (a lupa fica com display: none em tela larga). */
const visivel = (el: HTMLElement | null): el is HTMLElement =>
  !!el && el.getClientRects().length > 0;

export function App({ conteudo, modoPreview = false }: AppProps) {
  const { site, catalogo } = conteudo;
  const categorias = useMemo(() => categoriasExibidas(atribuirSlugs(catalogo)), [catalogo]);

  const itensPorSlug = useMemo(() => {
    const mapa = new Map<
      string,
      {
        item: (typeof categorias)[number]['itens'][number];
        icone: (typeof categorias)[number]['icone'];
      }
    >();
    for (const categoria of categorias) {
      for (const item of categoria.itens) mapa.set(item.slug, { item, icone: categoria.icone });
    }
    return mapa;
  }, [categorias]);

  const slugs = useMemo(() => new Set(itensPorSlug.keys()), [itensPorSlug]);
  const { aberto, abrir, fechar } = useItemAberto(slugs, !modoPreview);
  const selecionado = aberto ? itensPorSlug.get(aberto) : undefined;

  // Busca (feature 004). O termo vive só aqui: nunca vai para a URL nem para o histórico.
  const [consulta, setConsulta] = useState('');
  const [buscaAberta, setBuscaAberta] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const lupa = useRef<HTMLButtonElement>(null);
  const principal = useRef<HTMLElement>(null);
  const indice = useMemo(() => criarIndiceBusca(categorias), [categorias]);
  const termos = useMemo(() => termosDaBusca(consulta), [consulta]);
  const resultado = useMemo(
    () => filtrarCatalogo(categorias, indice, termos),
    [categorias, indice, termos],
  );
  const buscaAtiva = termos.length > 0;

  // Link direto para uma categoria (#cat/<slug>).
  useEffect(() => {
    if (modoPreview) return;
    const correspondencia = /^#cat\/(.+)$/.exec(location.hash);
    if (correspondencia?.[1]) rolarParaCategoria(decodeURIComponent(correspondencia[1]));
  }, [modoPreview]);

  // Com a página rolada além do início do catálogo, os resultados encolhidos deixariam o
  // hóspede olhando o rodapé: leva o catálogo para logo abaixo do topo fixo (research R9).
  useEffect(() => {
    const main = principal.current;
    if (!buscaAtiva || !main) return;
    const topo = main.parentElement?.querySelector<HTMLElement>('.barra-topo');
    const alturaTopo = topo?.getBoundingClientRect().height ?? 0;
    const distancia = main.getBoundingClientRect().top - alturaTopo;
    // 'instant': o `html` tem scroll-behavior: smooth, e 'auto' herdaria a animação.
    if (distancia < 0) window.scrollBy({ top: distancia, behavior: 'instant' });
  }, [consulta, buscaAtiva]);

  function abrirBusca() {
    // Síncrono dentro do toque: o Safari do iOS só abre o teclado assim (research R10).
    flushSync(() => setBuscaAberta(true));
    campo.current?.focus();
  }

  function fecharBusca() {
    flushSync(() => {
      setConsulta('');
      setBuscaAberta(false);
    });
    // Em tela larga a lupa não aparece: o foco fica no campo.
    if (visivel(lupa.current)) lupa.current.focus();
  }

  function limparBusca() {
    setConsulta('');
    campo.current?.focus();
  }

  return (
    // `.pagina` é o contêiner das container queries de telas largas (research R15).
    <div className="pagina">
      <Header site={site} />
      {categorias.length > 0 && (
        <BarraTopo buscaAberta={buscaAberta}>
          <Busca
            consulta={consulta}
            onConsulta={setConsulta}
            onAbrir={abrirBusca}
            onFechar={fecharBusca}
            refCampo={campo}
            refLupa={lupa}
          />
          {/* Presença decidida pelo catálogo completo, para não sumir enquanto se digita (R11). */}
          {categorias.length > 1 && <CategoryNav categorias={resultado.categorias} />}
        </BarraTopo>
      )}
      <main className="container catalogo" id="conteudo" ref={principal}>
        {categorias.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <ContagemBusca consulta={consulta} buscaAtiva={buscaAtiva} total={resultado.total} />
            {buscaAtiva && resultado.total === 0 ? (
              <SemResultados consulta={consulta} onLimpar={limparBusca} />
            ) : (
              resultado.categorias.map((categoria) => (
                <CategorySection key={categoria.slug} categoria={categoria} onAbrir={abrir} />
              ))
            )}
          </>
        )}
      </main>
      <div className="extras">
        <GeneralInfo texto={site.informacoesGerais} />
        <ContactBlock contatos={site.contatos} />
      </div>
      <Footer texto={site.rodape} />
      <ItemDetail
        item={selecionado?.item ?? null}
        iconeCategoria={selecionado?.icone ?? 'package'}
        onFechar={fechar}
      />
    </div>
  );
}
