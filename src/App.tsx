import { useEffect, useMemo, useRef, useState } from 'react';
import { BarraTopo } from './components/BarraTopo';
import { Busca } from './components/Busca';
import { CategoryNav } from './components/CategoryNav';
import { EmptyState } from './components/EmptyState';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ItemDetail, type ItemAberto } from './components/ItemDetail';
import { ContagemBusca, SemResultados } from './components/ResultadoBusca';
import { rolarParaCategoria } from './components/rolagem';
import { SecaoGrupo } from './components/SecaoGrupo';
import { TextosProvider } from './components/TextosContext';
import { useCategoriaAtiva } from './components/useCategoriaAtiva';
import { useItemAberto } from './components/useItemAberto';
import { criarIndiceBusca, filtrarCatalogo, termosDaBusca } from './content/busca';
import { agruparPorSecao, atribuirSlugs, categoriasExibidas } from './content/derive';
import type { Conteudo } from './content/schema';
import { aplicarTextosSecoes } from './content/textos';

export interface AppProps {
  /** Conteúdo por props: a página pública passa o publicado; o preview do CMS, o rascunho. */
  conteudo: Conteudo;
  /** Na pré-visualização do CMS o detalhe abre/fecha sem mexer no histórico. */
  modoPreview?: boolean;
}

export function App({ conteudo, modoPreview = false }: AppProps) {
  const { site, catalogo, tema } = conteudo;
  const categorias = useMemo(() => categoriasExibidas(atribuirSlugs(catalogo)), [catalogo]);
  // Título, descrição e pílula das faixas ficam em Textos (feature 007).
  const secoes = useMemo(
    () => aplicarTextosSecoes(catalogo.secoes, site.textosSecoes),
    [catalogo.secoes, site.textosSecoes],
  );
  const grupos = useMemo(
    () => agruparPorSecao(categorias, secoes, tema.cores),
    [categorias, secoes, tema.cores],
  );

  // Item → categoria e grupo, para o detalhe (pílula da seção, aviso, cores).
  const itensPorSlug = useMemo(() => {
    const mapa = new Map<string, ItemAberto>();
    for (const grupo of grupos) {
      for (const categoria of grupo.categorias) {
        for (const item of categoria.itens) mapa.set(item.slug, { item, categoria, grupo });
      }
    }
    return mapa;
  }, [grupos]);

  const slugs = useMemo(() => new Set(itensPorSlug.keys()), [itensPorSlug]);
  const { aberto, abrir, fechar } = useItemAberto(slugs, !modoPreview);
  const selecionado = aberto ? (itensPorSlug.get(aberto) ?? null) : null;

  // Busca (feature 004). O termo vive só aqui: nunca vai para a URL nem para o histórico.
  const [consulta, setConsulta] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const principal = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const nomeDaSecao = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const grupo of grupos) {
      if (!grupo.secao) continue;
      for (const categoria of grupo.categorias) mapa.set(categoria.slug, grupo.secao.nome);
    }
    return mapa;
  }, [grupos]);
  // Etiqueta renomeada em Textos é encontrada pelo nome novo (feature 007).
  const indice = useMemo(
    () => criarIndiceBusca(categorias, nomeDaSecao, site.textos.etiquetas),
    [categorias, nomeDaSecao, site.textos.etiquetas],
  );
  const termos = useMemo(() => termosDaBusca(consulta), [consulta]);
  const resultado = useMemo(
    () => filtrarCatalogo(categorias, indice, termos),
    [categorias, indice, termos],
  );
  const buscaAtiva = termos.length > 0;
  const gruposExibidos = useMemo(
    () => (buscaAtiva ? agruparPorSecao(resultado.categorias, secoes, tema.cores) : grupos),
    [buscaAtiva, resultado.categorias, secoes, tema.cores, grupos],
  );

  const slugsNaBarra = useMemo(
    () => gruposExibidos.flatMap((g) => g.categorias.map((c) => c.slug)),
    [gruposExibidos],
  );
  const ativa = useCategoriaAtiva(slugsNaBarra, nav);

  // Link direto para uma categoria (#cat/<slug>).
  useEffect(() => {
    if (modoPreview) return;
    const correspondencia = /^#cat\/(.+)$/.exec(location.hash);
    if (correspondencia?.[1]) rolarParaCategoria(decodeURIComponent(correspondencia[1]));
  }, [modoPreview]);

  // Com a página rolada além do início do catálogo, os resultados encolhidos deixariam o
  // hóspede olhando o rodapé: leva o catálogo para logo abaixo do topo fixo (research R9 da 004).
  useEffect(() => {
    const main = principal.current;
    if (!buscaAtiva || !main) return;
    const topo = main.parentElement?.querySelector<HTMLElement>('.barra-topo');
    const alturaTopo = topo?.getBoundingClientRect().height ?? 0;
    const distancia = main.getBoundingClientRect().top - alturaTopo;
    // 'instant': o `html` tem scroll-behavior: smooth, e 'auto' herdaria a animação.
    if (distancia < 0) window.scrollBy({ top: distancia, behavior: 'instant' });
  }, [consulta, buscaAtiva]);

  function limparBusca() {
    setConsulta('');
    campo.current?.focus();
  }

  return (
    // `.pagina` é o contêiner das container queries de telas largas (research R15).
    <TextosProvider textos={site.textos}>
      <div className="pagina">
        <Header site={site} />
        {categorias.length > 0 && (
          <BarraTopo>
            <Busca consulta={consulta} onConsulta={setConsulta} refCampo={campo} />
            {/* Presença decidida pelo catálogo completo, para não sumir enquanto se digita (R11). */}
            {categorias.length > 1 && (
              <CategoryNav grupos={gruposExibidos} ativa={ativa} refNav={nav} />
            )}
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
                gruposExibidos.map((grupo) => (
                  <SecaoGrupo
                    key={grupo.chave}
                    grupo={grupo}
                    onAbrir={abrir}
                    buscaAtiva={buscaAtiva}
                    itemAberto={aberto}
                  />
                ))
              )}
            </>
          )}
        </main>
        <Footer site={site} />
        <ItemDetail aberto={selecionado} onFechar={fechar} />
      </div>
    </TextosProvider>
  );
}
