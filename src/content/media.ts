/** Lista os arquivos de mídia referenciados pelo conteúdo (usado pela validação e pelas imagens). */
import type { Catalogo, Site, Tema } from './schema';

/** `iconeCategoria`: ícone próprio da categoria (feature 007); ausente ou grande só gera aviso. */
export type TipoMidia = 'imagem' | 'logo' | 'capa' | 'fonte' | 'selo' | 'icone' | 'iconeCategoria';

export interface ReferenciaMidia {
  /** Arquivo de conteúdo onde a referência está (ex.: `catalog.json`). */
  arquivo: string;
  /** Caminho do campo (ex.: `categorias[0].itens[1].foto`). */
  campo: string;
  /** Caminho como está no conteúdo (ex.: `uploads/agua.jpg`). */
  caminho: string;
  tipo: TipoMidia;
}

export function listarMidias(partes: {
  site?: Site;
  tema?: Tema;
  catalogo?: Catalogo;
}): ReferenciaMidia[] {
  const refs: ReferenciaMidia[] = [];
  const { site, tema, catalogo } = partes;

  if (site) {
    refs.push({ arquivo: 'site.json', campo: 'logo', caminho: site.logo, tipo: 'logo' });
    if (site.iconePagina) {
      refs.push({
        arquivo: 'site.json',
        campo: 'iconePagina',
        caminho: site.iconePagina,
        tipo: 'icone',
      });
    }
    if (site.fotoCapa) {
      refs.push({ arquivo: 'site.json', campo: 'fotoCapa', caminho: site.fotoCapa, tipo: 'capa' });
    }
  }

  if (tema) {
    for (const papel of ['titulos', 'textos'] as const) {
      const fonte = tema.fontes[papel];
      if (fonte.origem === 'propria') {
        refs.push({
          arquivo: 'theme.json',
          campo: `fontes.${papel}.arquivo`,
          caminho: fonte.arquivo,
          tipo: 'fonte',
        });
      }
    }
  }

  // Logotipo da faixa da seção (feature 005): mesmas variantes do logotipo do hotel.
  catalogo?.secoes.forEach((secao, i) => {
    if (secao.logo) {
      refs.push({
        arquivo: 'catalog.json',
        campo: `secoes[${i}].logo`,
        caminho: secao.logo,
        tipo: 'logo',
      });
    }
  });

  // Todo selo cadastrado entra, mesmo sem item que o use: o erro aparece ao cadastrar.
  catalogo?.selos.forEach((selo, i) => {
    refs.push({
      arquivo: 'catalog.json',
      campo: `selos[${i}].imagem`,
      caminho: selo.imagem,
      tipo: 'selo',
    });
  });

  catalogo?.categorias.forEach((categoria, i) => {
    if (categoria.iconeArquivo) {
      refs.push({
        arquivo: 'catalog.json',
        campo: `categorias[${i}].iconeArquivo`,
        caminho: categoria.iconeArquivo,
        tipo: 'iconeCategoria',
      });
    }
    categoria.itens.forEach((item, j) => {
      if (item.foto) {
        refs.push({
          arquivo: 'catalog.json',
          campo: `categorias[${i}].itens[${j}].foto`,
          caminho: item.foto,
          tipo: 'imagem',
        });
      }
    });
  });

  return refs;
}
