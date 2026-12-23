/**
 * Pré-visualização: junta o conteúdo publicado com o rascunho em edição e calcula os erros que
 * impediriam a publicação (research R4 — cobre o que o painel não valida sozinho, como nome de
 * categoria repetido).
 */
import {
  errosDoZod,
  type Aviso,
  NOMES_ARQUIVO,
  SCHEMAS,
  type ArquivoConteudo,
  type Catalogo,
  type Conteudo,
  type ErroConteudo,
  type Fonte,
  type Site,
  type Tema,
} from '../../content/schema';
import { z } from 'zod';
import { ROTULOS_TEXTOS } from '../rotulosTextos';
import { avisosContrasteSecoes } from '../../content/derive';
import { ICONE_IDS, ICONE_PADRAO, type IconeId } from '../../icons/registry';
import { ETIQUETA_IDS, type EtiquetaId } from '../../icons/tags';
import { validarContrasteTema } from '../../theme/contrast';
import { FONTE_PADRAO_IDS } from '../../theme/fonts';
import {
  CAMPOS_TEXTO,
  LIMITE_ETIQUETA,
  LIMITES_TEXTOS,
  marcadoresFaltando,
  resolverTextos,
  type CampoTexto,
} from '../../content/textosPadrao';

/** Nome do arquivo de cada entrada do CMS (nome do arquivo na coleção) → parte do conteúdo. */
export const ARQUIVO_DA_ENTRADA: Record<string, ArquivoConteudo> = {
  catalogo: 'catalogo',
  'identidade-visual': 'tema',
  'textos-contatos': 'site',
};

type Bruto = Record<string, unknown>;

const ehObjeto = (v: unknown): v is Bruto =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const texto = (v: unknown): string | undefined =>
  typeof v === 'string' && v.trim() !== '' ? v : undefined;
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const hex = (v: unknown, padrao: string) =>
  typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v) ? v : padrao;

const cor = (v: unknown): string | undefined =>
  typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v) ? v : undefined;
const IDS_VALIDOS = /^[a-z0-9]{1,40}$/;
function intensidade(v: unknown): number | undefined {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 100 ? n : undefined;
}

/**
 * Aviso de pagamento do rascunho (feature 007): texto puro (formato antigo da seção) vira
 * `{ texto }`; aviso-padrão ou texto próprio incompletos ficam de fora.
 */
function normalizarAviso(v: unknown): Aviso | undefined {
  const textoPuro = texto(v);
  if (textoPuro) return { texto: textoPuro.trim() };
  if (!ehObjeto(v)) return undefined;
  const padrao = texto(v.padrao);
  if (padrao) return { padrao };
  const conteudo = texto(v.texto)?.trim();
  if (!conteudo) return undefined;
  const titulo = texto(v.titulo)?.trim();
  return { ...(titulo ? { titulo } : {}), texto: conteudo };
}

function normalizarCatalogo(dados: Bruto): Catalogo {
  // Nome repetido gera erro à parte; na pré-visualização a seção aparece mesmo assim.
  const secoes: Catalogo['secoes'] = lista(dados.secoes)
    .filter(ehObjeto)
    .flatMap((secao) => {
      const id = texto(secao.id);
      const nome = texto(secao.nome);
      if (!id || !IDS_VALIDOS.test(id) || !nome) return [];
      return [
        {
          id,
          nome: nome.trim(),
          apresentacao: secao.apresentacao === 'lista' ? 'lista' : 'grade',
          logo: texto(secao.logo),
          cor: cor(secao.cor),
          corApoio: cor(secao.corApoio),
          textoSobreCor:
            secao.textoSobreCor === 'branco' || secao.textoSobreCor === 'preto'
              ? secao.textoSobreCor
              : 'auto',
          aviso: normalizarAviso(secao.aviso),
          selo: texto(secao.selo),
        } satisfies Catalogo['secoes'][number],
      ];
    });
  return {
    secoes,
    // Selo ainda incompleto (sem id, nome ou imagem) não aparece; o erro é mostrado à parte.
    selos: lista(dados.selos)
      .filter(ehObjeto)
      .flatMap((selo) => {
        const id = texto(selo.id);
        const nome = texto(selo.nome);
        const imagem = texto(selo.imagem);
        return id && nome && imagem ? [{ id, nome: nome.trim(), imagem }] : [];
      }),
    // Aviso-padrão ainda sem id, nome ou texto não aparece na lista (o erro é mostrado à parte).
    avisos: lista(dados.avisos)
      .filter(ehObjeto)
      .flatMap((aviso) => {
        const id = texto(aviso.id);
        const nome = texto(aviso.nome)?.trim();
        const conteudo = texto(aviso.texto)?.trim();
        const titulo = texto(aviso.titulo)?.trim();
        return id && nome && conteudo
          ? [{ id, nome, ...(titulo ? { titulo } : {}), texto: conteudo }]
          : [];
      }),
    categorias: lista(dados.categorias)
      .filter(ehObjeto)
      .map((categoria) => ({
        nome: texto(categoria.nome) ?? '',
        nomeCurto: texto(categoria.nomeCurto)?.trim(),
        descricao: texto(categoria.descricao)?.trim(),
        secao: texto(categoria.secao),
        iconeArquivo: texto(categoria.iconeArquivo),
        icone: ICONE_IDS.includes(categoria.icone as IconeId)
          ? (categoria.icone as IconeId)
          : ICONE_PADRAO,
        visivel: categoria.visivel !== false,
        itens: lista(categoria.itens)
          .filter(ehObjeto)
          .map((item) => {
            // Preço em branco ou ainda inválido não aparece (o erro é mostrado à parte).
            const preco =
              typeof item.preco === 'number' && item.preco >= 0 ? item.preco : undefined;
            return {
              nome: texto(item.nome) ?? '',
              descricao: texto(item.descricao),
              preco,
              foto: texto(item.foto),
              etiquetas: [
                ...new Set(
                  lista(item.etiquetas).filter((e): e is EtiquetaId =>
                    ETIQUETA_IDS.includes(e as EtiquetaId),
                  ),
                ),
              ],
              selo: texto(item.selo),
              disponibilidade: texto(item.disponibilidade)?.trim(),
              aviso: normalizarAviso(item.aviso),
              visivel: item.visivel !== false,
            };
          }),
      })),
  };
}

function normalizarFonte(dados: unknown, publicada: Fonte): Fonte {
  if (!ehObjeto(dados)) return publicada;
  if (dados.origem === 'padrao' && FONTE_PADRAO_IDS.includes(dados.padrao as never)) {
    return {
      origem: 'padrao',
      padrao: dados.padrao as Extract<Fonte, { origem: 'padrao' }>['padrao'],
    };
  }
  if (dados.origem === 'propria' && texto(dados.nome) && texto(dados.arquivo)) {
    return { origem: 'propria', nome: String(dados.nome), arquivo: String(dados.arquivo) };
  }
  return publicada;
}

function normalizarTema(dados: Bruto, publicado: Tema): Tema {
  const cores = ehObjeto(dados.cores) ? dados.cores : {};
  const fontes = ehObjeto(dados.fontes) ? dados.fontes : {};
  return {
    cores: {
      principal: hex(cores.principal, publicado.cores.principal),
      secundaria: hex(cores.secundaria, publicado.cores.secundaria),
      fundo: hex(cores.fundo, publicado.cores.fundo),
      texto: hex(cores.texto, publicado.cores.texto),
      destaque: hex(cores.destaque, publicado.cores.destaque),
      // Feature 006: vazio ou inválido = padrão (cor de antes / texto automático).
      botao: cor(cores.botao),
      textoBotao: cor(cores.textoBotao),
      etiqueta: cor(cores.etiqueta),
      textoEtiqueta: cor(cores.textoEtiqueta),
      etiquetaEspecial: cor(cores.etiquetaEspecial),
      textoEtiquetaEspecial: cor(cores.textoEtiquetaEspecial),
      veu: cor(cores.veu),
      intensidadeVeu: intensidade(cores.intensidadeVeu),
      textoCabecalho: cor(cores.textoCabecalho),
    },
    fontes: {
      titulos: normalizarFonte(fontes.titulos, publicado.fontes.titulos),
      textos: normalizarFonte(fontes.textos, publicado.fontes.textos),
    },
  };
}

/**
 * Textos da página do rascunho (feature 007): campo vazio, longo demais ou sem o marcador
 * obrigatório usa o padrão na pré-visualização (o erro é mostrado à parte).
 */
function normalizarTextos(dados: unknown): Site['textos'] {
  const bruto = ehObjeto(dados) ? dados : {};
  const preenchidos: Partial<Record<CampoTexto, string>> = {};
  for (const campo of CAMPOS_TEXTO) {
    const valor = texto(bruto[campo])?.trim();
    if (
      valor &&
      valor.length <= LIMITES_TEXTOS[campo] &&
      marcadoresFaltando(campo, valor).length === 0
    ) {
      preenchidos[campo] = valor;
    }
  }
  const etiquetasBrutas = ehObjeto(bruto.etiquetas) ? bruto.etiquetas : {};
  const etiquetas: Partial<Record<EtiquetaId, string>> = {};
  for (const id of ETIQUETA_IDS) {
    const valor = texto(etiquetasBrutas[id])?.trim();
    if (valor && valor.length <= LIMITE_ETIQUETA) etiquetas[id] = valor;
  }
  return resolverTextos({ ...preenchidos, etiquetas });
}

/** Textos das faixas do rascunho: sem seção escolhida, a entrada é ignorada. */
function normalizarTextosSecoes(dados: unknown): Site['textosSecoes'] {
  const vistas = new Set<string>();
  return lista(dados)
    .filter(ehObjeto)
    .flatMap((item) => {
      const secao = texto(item.secao)?.trim();
      if (!secao || vistas.has(secao)) return [];
      vistas.add(secao);
      return [
        {
          secao,
          titulo: texto(item.titulo)?.trim(),
          descricao: texto(item.descricao)?.trim(),
          destaque: texto(item.destaque)?.trim(),
        },
      ];
    });
}

function normalizarSite(dados: Bruto, publicado: Site): Site {
  const contatos = ehObjeto(dados.contatos) ? dados.contatos : {};
  return {
    nomeHotel: texto(dados.nomeHotel) ?? '',
    tituloPagina: texto(dados.tituloPagina),
    boasVindas: texto(dados.boasVindas),
    logo: texto(dados.logo) ?? publicado.logo,
    iconePagina: texto(dados.iconePagina),
    fotoCapa: texto(dados.fotoCapa),
    informacoesGerais: texto(dados.informacoesGerais),
    rodape: texto(dados.rodape),
    contatos: {
      telefone: texto(contatos.telefone),
      whatsapp: texto(contatos.whatsapp),
      email: texto(contatos.email),
      ramal: texto(contatos.ramal),
    },
    urlPublica: texto(dados.urlPublica) ?? publicado.urlPublica,
    enderecoDefinitivo: dados.enderecoDefinitivo === true,
    textos: normalizarTextos(dados.textos),
    textosSecoes: normalizarTextosSecoes(dados.textosSecoes),
  };
}

/**
 * Conteúdo para a pré-visualização: o arquivo em edição vem do rascunho (com valores seguros
 * para campos ainda incompletos); os demais, do conteúdo publicado.
 */
export function mesclarConteudo(
  publicado: Conteudo,
  dadosDaEntrada: unknown,
  arquivo: ArquivoConteudo,
): Conteudo {
  const dados = ehObjeto(dadosDaEntrada) ? dadosDaEntrada : {};
  switch (arquivo) {
    case 'catalogo':
      return { ...publicado, catalogo: normalizarCatalogo(dados) };
    case 'tema':
      return { ...publicado, tema: normalizarTema(dados, publicado.tema) };
    case 'site':
      return { ...publicado, site: normalizarSite(dados, publicado.site) };
  }
}

const ROTULOS_CAMPO: Record<string, string> = {
  secoes: 'Seção',
  apresentacao: 'apresentação',
  destaque: 'pílula de destaque',
  titulo: 'título da faixa',
  cor: 'cor',
  corApoio: 'cor de apoio',
  textoSobreCor: 'texto sobre a cor',
  aviso: 'aviso de pagamento',
  avisos: 'Aviso-padrão',
  padrao: 'aviso-padrão',
  iconeArquivo: 'ícone próprio',
  textosSecoes: 'Textos das seções',
  secao: 'seção',
  nomeCurto: 'nome curto',
  disponibilidade: 'disponibilidade',
  selos: 'Selo',
  id: 'identificador',
  imagem: 'imagem',
  selo: 'selo',
  categorias: 'Categoria',
  itens: 'item',
  nome: 'nome',
  icone: 'ícone',
  visivel: 'visibilidade',
  descricao: 'descrição',
  preco: 'preço',
  foto: 'foto',
  etiquetas: 'etiquetas',
  nomeHotel: 'Nome do hotel',
  tituloPagina: 'Título da página',
  boasVindas: 'Boas-vindas',
  logo: 'Logotipo',
  iconePagina: 'Ícone da página',
  fotoCapa: 'Foto de capa',
  informacoesGerais: 'Informações gerais',
  rodape: 'Rodapé',
  contatos: 'Contatos',
  telefone: 'telefone',
  whatsapp: 'WhatsApp',
  email: 'e-mail',
  ramal: 'ramal',
  urlPublica: 'Endereço da página',
  cores: 'Cores',
  fontes: 'Fontes',
  titulos: 'títulos',
  textos: 'textos',
  arquivo: 'arquivo',
};

/** `categorias[1].itens[0].preco` → `Categoria 2 › item 1 › preço` (para o administrador). */
export function campoAmigavel(campo: string): string {
  // Textos da página: o rótulo do painel, com o grupo (ex.: "Busca · Resultado com 1 item").
  const texto = /^textos\.([A-Za-z]+)$/.exec(campo)?.[1];
  if (texto && texto in ROTULOS_TEXTOS) {
    return `Textos da página › ${ROTULOS_TEXTOS[texto as CampoTexto].join(' · ')}`;
  }
  return campo
    .split('.')
    .map((parte) => {
      const m = /^([^[]+)(?:\[(\d+)\])?$/.exec(parte);
      if (!m) return parte;
      const rotulo = ROTULOS_CAMPO[m[1]!] ?? m[1]!;
      return m[2] !== undefined ? `${rotulo} ${Number(m[2]) + 1}` : rotulo;
    })
    .join(' › ');
}

export function descreverParaAdmin(erro: ErroConteudo): string {
  return erro.campo ? `${campoAmigavel(erro.campo)}: ${erro.mensagem}` : erro.mensagem;
}

/**
 * Erros que impediriam publicar o rascunho (schema completo), em português. Contraste não entra:
 * desde a feature 006 é só aviso (`avisosDoRascunho`).
 */
export function errosDoRascunho(arquivo: ArquivoConteudo, dadosDaEntrada: unknown): ErroConteudo[] {
  const nome = NOMES_ARQUIVO[arquivo];
  const resultado = SCHEMAS[arquivo].safeParse(dadosDaEntrada);
  if (resultado.success) return [];
  // Arquivo recém-enviado fica no rascunho como `blob:` até salvar, quando o painel troca pelo
  // caminho em uploads/: não é erro.
  const problemas = resultado.error.issues.filter(
    (issue) => !ehArquivoNaoSalvo(valorNoCaminho(dadosDaEntrada, issue.path)),
  );
  return problemas.length === 0 ? [] : errosDoZod(new z.ZodError(problemas), nome);
}

/** Valor de um caminho do Zod (ex.: `['categorias', 0, 'itens', 2, 'foto']`) nos dados brutos. */
function valorNoCaminho(dados: unknown, caminho: readonly PropertyKey[]): unknown {
  let atual = dados;
  for (const chave of caminho) {
    if (atual === null || typeof atual !== 'object') return undefined;
    atual = (atual as Record<PropertyKey, unknown>)[chave];
  }
  return atual;
}

/** Arquivo enviado no painel e ainda não salvo (endereço temporário do navegador). */
export function ehArquivoNaoSalvo(valor: unknown): boolean {
  if (typeof valor === 'string') return valor.startsWith('blob:');
  // Fonte própria: o erro aponta o objeto quando o arquivo é o problema.
  return ehObjeto(valor) && typeof valor.arquivo === 'string' && valor.arquivo.startsWith('blob:');
}

const formatarRazao = (valor: number) =>
  `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}:1`;

/**
 * Avisos de contraste do conteúdo que a pré-visualização mostra (tema e seções), sem impedir
 * publicar (constituição v2.0.0, feature 006).
 */
export function avisosDoRascunho(conteudo: Conteudo, arquivo: ArquivoConteudo): string[] {
  // Textos e contatos não mexem em cor; no catálogo, só as seções interessam.
  if (arquivo === 'site') return [];
  const doTema =
    arquivo === 'tema'
      ? validarContrasteTema(conteudo.tema.cores).map((v) => v.mensagem ?? '')
      : [];
  const dasSecoes = avisosContrasteSecoes(conteudo.catalogo.secoes, conteudo.tema.cores).map(
    (a) =>
      `Seção “${a.nome}”: contraste de ${formatarRazao(a.razao)} do texto sobre a cor e de ${formatarRazao(a.razaoRotulo)} do nome da seção sobre o fundo, abaixo do mínimo de 4,50:1. Para o sistema ajustar, use “Automático” em Texto sobre a cor.`,
  );
  return [...doTema, ...dasSecoes];
}
