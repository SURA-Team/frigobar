/**
 * Padrões dos textos da página (feature 007, data-model "textos"). Todo texto de interface é
 * editável em Textos (`site.json` → `textos`); aqui ficam só os valores usados quando o campo
 * está vazio, iguais aos textos de antes da feature. Substitui o antigo `src/components/textos.ts`.
 * O aviso legal de álcool continua fixo em `src/icons/tags.ts` (esclarecimento da spec).
 */
import { ETIQUETA_IDS, ETIQUETAS, type EtiquetaId } from '../icons/tags';

/** Textos simples (cada um é um campo em Textos). */
export const TEXTOS_PADRAO = {
  rotuloBusca: 'Buscar itens',
  dicaBusca: 'Buscar itens ou categorias',
  limparBusca: 'Limpar busca',
  verTodas: 'Ver todas as categorias',
  contagemUm: '1 item encontrado',
  contagemVarios: '{n} itens encontrados',
  semResultado:
    'Nenhum item encontrado para “{termo}”. Confira a grafia ou veja todas as categorias.',
  rotuloCategorias: 'Categorias',
  catalogoVazio: 'No momento não há itens disponíveis. Fale com a recepção.',
  quantidadeUm: '1 item',
  quantidadeVarios: '{n} itens',
  verTodos: 'Ver os {n} itens',
  /** Vazio = o texto do botão + " de {categoria}" (o nome acessível acompanha o visível). */
  verTodosAcessivel: '',
  precoCortesia: 'Cortesia',
  rotuloEtiquetas: 'Etiquetas',
  rotuloDisponibilidade: 'Disponibilidade',
  /** Vazio: o aviso de pagamento fica sem título, como antes da feature. */
  tituloAviso: '',
  fechar: 'Fechar',
  tituloInformacoes: 'Informações',
  tituloContatos: 'Fale com a recepção',
  botaoWhatsapp: 'Conversar no WhatsApp',
  botaoTelefone: 'Ligar para a recepção',
  botaoEmail: 'Enviar e-mail',
  textoRamal: 'Do telefone do quarto, disque o ramal {ramal}',
} as const satisfies Record<string, string>;

export type CampoTexto = keyof typeof TEXTOS_PADRAO;
export const CAMPOS_TEXTO = Object.keys(TEXTOS_PADRAO) as CampoTexto[];

/** Tamanho máximo de cada texto (coluna "Máx." da data-model). */
export const LIMITES_TEXTOS: Record<CampoTexto, number> = {
  rotuloBusca: 40,
  dicaBusca: 60,
  limparBusca: 30,
  verTodas: 40,
  contagemUm: 40,
  contagemVarios: 40,
  semResultado: 160,
  rotuloCategorias: 30,
  catalogoVazio: 160,
  quantidadeUm: 20,
  quantidadeVarios: 20,
  verTodos: 30,
  verTodosAcessivel: 60,
  precoCortesia: 20,
  rotuloEtiquetas: 30,
  rotuloDisponibilidade: 30,
  tituloAviso: 40,
  fechar: 20,
  tituloInformacoes: 40,
  tituloContatos: 40,
  botaoWhatsapp: 40,
  botaoTelefone: 40,
  botaoEmail: 40,
  textoRamal: 80,
};

/** Nome de uma etiqueta: até 24 caracteres. */
export const LIMITE_ETIQUETA = 24;

export type Marcador = 'n' | 'termo' | 'categoria' | 'ramal';

/** Marcadores que o texto precisa conter (FR-014). */
export const MARCADORES_OBRIGATORIOS: Partial<Record<CampoTexto, readonly Marcador[]>> = {
  contagemVarios: ['n'],
  semResultado: ['termo'],
  quantidadeVarios: ['n'],
  verTodos: ['n'],
  verTodosAcessivel: ['n', 'categoria'],
  textoRamal: ['ramal'],
};

/** O que cada marcador representa, para as mensagens e dicas do painel. */
export const SIGNIFICADO_MARCADOR: Record<Marcador, string> = {
  n: 'o número',
  termo: 'o termo buscado',
  categoria: 'o nome da categoria',
  ramal: 'o número do ramal',
};

/** Exemplo mostrado na mensagem de marcador faltando (o padrão, ou um exemplo próprio). */
function exemploDoCampo(campo: CampoTexto): string {
  return campo === 'verTodosAcessivel' ? 'Ver os {n} itens de {categoria}' : TEXTOS_PADRAO[campo];
}

/** Mensagem em português para um marcador obrigatório que falta no texto. */
export function mensagemMarcadorFaltando(campo: CampoTexto, marcador: Marcador): string {
  return `Inclua {${marcador}} onde entra ${SIGNIFICADO_MARCADOR[marcador]}, ex.: ${exemploDoCampo(campo)}`;
}

/**
 * Mensagem do painel quando falta marcador: a do schema se o campo exige um só; com dois, os
 * dois juntos (o painel não diz qual falta).
 */
export function mensagemMarcadores(campo: CampoTexto): string | undefined {
  const marcadores = MARCADORES_OBRIGATORIOS[campo];
  if (!marcadores?.length) return undefined;
  if (marcadores.length === 1) return mensagemMarcadorFaltando(campo, marcadores[0]!);
  const usos = marcadores.map((m) => `{${m}} onde entra ${SIGNIFICADO_MARCADOR[m]}`).join(' e ');
  return `Inclua ${usos}, ex.: ${exemploDoCampo(campo)}`;
}

/** Marcadores obrigatórios que faltam no texto. */
export function marcadoresFaltando(campo: CampoTexto, texto: string): Marcador[] {
  return (MARCADORES_OBRIGATORIOS[campo] ?? []).filter((m) => !texto.includes(`{${m}}`));
}

/**
 * Expressão regular (texto) para o `pattern` do painel: aceita vazio ou um texto com todos os
 * marcadores obrigatórios do campo. Gerada daqui para a regra não ser duplicada.
 */
export function padraoMarcadores(campo: CampoTexto): string | undefined {
  const marcadores = MARCADORES_OBRIGATORIOS[campo];
  if (!marcadores?.length) return undefined;
  const exigencias = marcadores.map((m) => `(?=[\\s\\S]*\\{${m}\\})`).join('');
  return `^$|^${exigencias}[\\s\\S]*$`;
}

/** Dica do campo no painel: o padrão e os marcadores aceitos. */
export function dicaDoCampo(campo: CampoTexto): string {
  const padrao =
    campo === 'verTodosAcessivel'
      ? 'Vazio = o texto do botão "Ver os itens" seguido de "de {categoria}".'
      : campo === 'tituloAviso'
        ? 'Vazio = aviso sem título, como hoje.'
        : `Vazio = ${TEXTOS_PADRAO[campo]}`;
  const marcadores = MARCADORES_OBRIGATORIOS[campo];
  if (!marcadores?.length) return padrao;
  const usos = marcadores.map((m) => `{${m}} onde entra ${SIGNIFICADO_MARCADOR[m]}`).join('; ');
  return `${padrao} Use ${usos}.`;
}

/** Nomes padrão das etiquetas (o ícone, a cor e o id continuam em `src/icons/tags.ts`). */
export const ETIQUETAS_PADRAO = Object.fromEntries(
  ETIQUETA_IDS.map((id) => [id, ETIQUETAS[id].rotulo]),
) as Record<EtiquetaId, string>;

/** Textos da página como os componentes recebem: tudo resolvido, nenhum campo vazio. */
export type TextosPagina = Record<CampoTexto, string> & { etiquetas: Record<EtiquetaId, string> };

/**
 * Completa os textos preenchidos no painel com os padrões. Campos vazios (ou só espaços) usam o
 * padrão; `verTodosAcessivel` vazio segue o texto do botão.
 */
export function resolverTextos(
  preenchidos: Partial<Record<CampoTexto, string | undefined>> & {
    etiquetas?: Partial<Record<EtiquetaId, string | undefined>>;
  } = {},
): TextosPagina {
  const valor = (texto: string | undefined) => (texto?.trim() ? texto.trim() : undefined);
  const resolvidos = Object.fromEntries(
    CAMPOS_TEXTO.map((campo) => [campo, valor(preenchidos[campo]) ?? TEXTOS_PADRAO[campo]]),
  ) as Record<CampoTexto, string>;
  if (!valor(preenchidos.verTodosAcessivel)) {
    resolvidos.verTodosAcessivel = `${resolvidos.verTodos} de {categoria}`;
  }
  const etiquetas = Object.fromEntries(
    ETIQUETA_IDS.map((id) => [id, valor(preenchidos.etiquetas?.[id]) ?? ETIQUETAS_PADRAO[id]]),
  ) as Record<EtiquetaId, string>;
  return { ...resolvidos, etiquetas };
}

/** Textos padrão já resolvidos (página sem `textos` no `site.json`). */
export const TEXTOS_PAGINA_PADRAO: TextosPagina = resolverTextos();
