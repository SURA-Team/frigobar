/**
 * Schema do conteúdo (contrato entre CMS e site). Qualquer mudança exige atualizar juntos:
 * este arquivo, `src/admin/config.ts` e `specs/001-pagina-publica-frigobar/contracts/content-files.md`.
 */
import { z } from 'zod';
import { ETIQUETA_IDS } from '../icons/tags';
import { ICONE_IDS } from '../icons/registry';
import { FONTE_PADRAO_IDS } from '../theme/fonts';

z.config(z.locales.ptBR());

/**
 * Padrões de validação compartilhados com a configuração do CMS (`src/admin/config.ts`),
 * para que painel, pré-visualização e build apliquem exatamente as mesmas regras.
 */
export const PADROES = {
  imagem: /\.(jpe?g|png|webp)$/i,
  logo: /\.(jpe?g|png|webp|svg)$/i,
  fonte: /\.(woff2?|ttf|otf)$/i,
  /** 10 ou 11 dígitos (DDD + número), aceitando máscara com espaço, parênteses, hífen, ponto e "+". */
  telefone: /^(?:[\s()+.-]*\d){10,11}[\s()+.-]*$/,
  /** Verificação simples para o painel; o schema usa a validação completa de e-mail do Zod. */
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  ramal: /^\d{1,6}$/,
  urlHttps: /^https:\/\/\S+$/,
  corHex: /^#[0-9A-Fa-f]{6}$/,
  /** Identificador do selo ou da seção, gerado pelo painel (widget `identificador`). */
  idSelo: /^[a-z0-9]{1,40}$/,
} as const;

export const MENSAGENS = {
  imagem: 'Use imagem JPEG, PNG ou WebP (fotos do iPhone são convertidas automaticamente).',
  logo: 'Use logotipo JPEG, PNG, WebP ou SVG.',
  icone: 'Use ícone JPEG, PNG, WebP ou SVG.',
  tituloTamanho: 'O título da página deve ter até 60 caracteres.',
  tituloLinha: 'O título da página deve ter uma linha só.',
  fonte: 'Use arquivo de fonte WOFF2, WOFF, TTF ou OTF.',
  telefone: 'Informe DDD + número (10 ou 11 dígitos), ex.: (51) 99999-8888.',
  email: 'Informe um e-mail válido, ex.: recepcao@hotel.com.br.',
  ramal: 'O ramal deve ter de 1 a 6 dígitos.',
  urlHttps: 'Informe o endereço completo da página, começando com https://.',
  corHex: 'Use uma cor no formato #RRGGBB, ex.: #1F3A5F.',
  idSelo:
    'Identificador do selo inválido (use de 1 a 40 letras minúsculas ou números). Remova o selo e cadastre de novo.',
  idSecao:
    'Identificador da seção inválido (use de 1 a 40 letras minúsculas ou números). Remova a seção e cadastre de novo.',
} as const;

/** Todo caminho de mídia no conteúdo é relativo e começa com esta pasta (`public_folder` do CMS). */
export const PREFIXO_UPLOADS = 'uploads/';

export const LIMITES = {
  imagemBytes: 10 * 1024 * 1024,
  fonteBytes: 2 * 1024 * 1024,
} as const;

/** Campos opcionais vazios (`""`) significam "não preenchido". */
function opcional<T extends z.ZodType>(schema: T) {
  return z.preprocess(
    (valor) => (valor === '' || valor === null ? undefined : valor),
    schema.optional(),
  );
}

/**
 * Texto opcional sem espaços nas pontas: vazio, só espaços ou `null` significam "não
 * preenchido" (o `opcional` só trata `""` e `null`).
 */
function textoOpcional<T extends z.ZodType>(schema: T) {
  return z.preprocess((valor) => {
    if (valor === null) return undefined;
    if (typeof valor !== 'string') return valor;
    const limpo = valor.trim();
    return limpo === '' ? undefined : limpo;
  }, schema.optional());
}

function caminhoMidia(padrao: RegExp, mensagem: string) {
  return z
    .string('Envie um arquivo.') // campo ainda vazio no painel chega como `undefined`
    .min(1, 'Envie um arquivo.')
    .refine((v) => v.startsWith(PREFIXO_UPLOADS) && !v.includes('..') && !v.includes('\\'), {
      message: 'O arquivo deve estar na pasta uploads/ (envie pelo painel), ex.: uploads/foto.jpg.',
    })
    .refine((v) => padrao.test(v), { message: mensagem });
}

const telefone = z.string().regex(PADROES.telefone, MENSAGENS.telefone);

// ---------------------------------------------------------------------------
// Site
// ---------------------------------------------------------------------------

export const contatosSchema = z.strictObject({
  telefone: opcional(telefone),
  whatsapp: opcional(telefone),
  email: opcional(z.email(MENSAGENS.email)),
  ramal: opcional(z.string().regex(PADROES.ramal, MENSAGENS.ramal)),
});

export const siteSchema = z.strictObject({
  nomeHotel: z
    .string()
    .trim()
    .min(1, 'Informe o nome do hotel.')
    .max(80, 'O nome do hotel deve ter até 80 caracteres.'),
  /** Título da aba (feature 003). Ausente: "Frigobar · {nomeHotel}". */
  tituloPagina: textoOpcional(
    z
      .string()
      .max(60, MENSAGENS.tituloTamanho)
      .refine((v) => !/[\r\n]/.test(v), { message: MENSAGENS.tituloLinha }),
  ),
  boasVindas: opcional(
    z.string().max(300, 'A mensagem de boas-vindas deve ter até 300 caracteres.'),
  ),
  logo: caminhoMidia(PADROES.logo, MENSAGENS.logo),
  /** Ícone da página (favicon), feature 003: vira 3 PNG no build. Mesmos formatos do logotipo. */
  iconePagina: opcional(caminhoMidia(PADROES.logo, MENSAGENS.icone)),
  fotoCapa: opcional(caminhoMidia(PADROES.imagem, MENSAGENS.imagem)),
  informacoesGerais: opcional(
    z.string().max(2000, 'As informações gerais devem ter até 2.000 caracteres.'),
  ),
  rodape: opcional(z.string().max(200, 'O rodapé deve ter até 200 caracteres.')),
  contatos: z.preprocess((v) => v ?? {}, contatosSchema),
  urlPublica: z
    .url('Informe o endereço completo da página, começando com https://.')
    .refine((v) => v.startsWith('https://'), {
      message: 'O endereço da página deve começar com https://.',
    }),
  enderecoDefinitivo: z.boolean(),
});

// ---------------------------------------------------------------------------
// Tema
// ---------------------------------------------------------------------------

const cor = z.string().regex(PADROES.corHex, MENSAGENS.corHex);

export const fonteSchema = z.discriminatedUnion('origem', [
  z.strictObject({
    origem: z.literal('padrao'),
    padrao: z.enum(FONTE_PADRAO_IDS, 'Escolha uma fonte da lista.'),
  }),
  z.strictObject({
    origem: z.literal('propria'),
    nome: z
      .string()
      .trim()
      .min(1, 'Informe o nome da fonte.')
      .max(60, 'O nome da fonte deve ter até 60 caracteres.'),
    arquivo: caminhoMidia(PADROES.fonte, MENSAGENS.fonte),
  }),
]);

export const temaSchema = z.strictObject({
  cores: z.strictObject({
    principal: cor,
    secundaria: cor,
    fundo: cor,
    texto: cor,
    destaque: cor,
    // Feature 006: botões, etiquetas e cabeçalho. Vazios = cores de antes; textos vazios =
    // "Automático" (preto ou branco, o mais legível). Contraste baixo só gera aviso.
    botao: opcional(cor),
    textoBotao: opcional(cor),
    etiqueta: opcional(cor),
    textoEtiqueta: opcional(cor),
    etiquetaEspecial: opcional(cor),
    textoEtiquetaEspecial: opcional(cor),
    veu: opcional(cor),
    intensidadeVeu: opcional(
      z.coerce
        .number('A intensidade do véu deve ser um número de 0 a 100.')
        .int('A intensidade do véu deve ser um número inteiro de 0 a 100.')
        .min(0, 'A intensidade do véu deve ser de 0 a 100.')
        .max(100, 'A intensidade do véu deve ser de 0 a 100.'),
    ),
    textoCabecalho: opcional(cor),
  }),
  fontes: z.strictObject({
    titulos: fonteSchema,
    textos: fonteSchema,
  }),
});

// ---------------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------------

const preco = z
  .number('Informe o preço em reais, ex.: 12.50.')
  .min(0, 'O preço não pode ser negativo.')
  .max(9999.99, 'O preço deve ser no máximo R$ 9.999,99.')
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, {
    message: 'O preço deve ter no máximo 2 casas decimais.',
  });

/** Selo personalizado (ex.: logotipo de um parceiro), aplicado a itens pelo `id` (feature 002). */
export const seloSchema = z.strictObject({
  id: z
    .string(MENSAGENS.idSelo)
    .regex(PADROES.idSelo, MENSAGENS.idSelo),
  nome: z
    .string('Informe o nome do selo.')
    .trim()
    .min(1, 'Informe o nome do selo.')
    .max(40, 'O nome do selo deve ter até 40 caracteres.'),
  imagem: caminhoMidia(PADROES.logo, MENSAGENS.logo),
});

/** Apresentações possíveis de uma seção (feature 005). */
export const APRESENTACOES = ['lista', 'grade'] as const;
/** Cor do texto sobre a cor da seção: automática (contraste) ou escolhida no painel. */
export const TEXTOS_SOBRE_COR = ['auto', 'branco', 'preto'] as const;

/**
 * Seção da página (feature 005): agrupa categorias com identidade visual própria (ex.: Frigobar,
 * MIX 24). As categorias apontam para a seção pelo `id`; ids órfãos são aceitos e ignorados.
 */
export const secaoSchema = z.strictObject({
  id: z.string(MENSAGENS.idSecao).regex(PADROES.idSelo, MENSAGENS.idSecao),
  nome: z
    .string('Informe o nome da seção.')
    .trim()
    .min(1, 'Informe o nome da seção.')
    .max(30, 'O nome da seção deve ter até 30 caracteres.'),
  apresentacao: z
    .preprocess(
      (v) => (v === '' || v === null ? undefined : v),
      z.enum(APRESENTACOES, 'Escolha lista ou grade.').optional(),
    )
    .transform((v) => v ?? 'grade'),
  destaque: textoOpcional(z.string().max(24, 'A pílula de destaque deve ter até 24 caracteres.')),
  titulo: textoOpcional(z.string().max(60, 'O título da faixa deve ter até 60 caracteres.')),
  descricao: textoOpcional(
    z.string().max(200, 'A descrição da faixa deve ter até 200 caracteres.'),
  ),
  logo: opcional(caminhoMidia(PADROES.logo, MENSAGENS.logo)),
  cor: opcional(cor),
  corApoio: opcional(cor),
  textoSobreCor: z
    .preprocess(
      (v) => (v === '' || v === null ? undefined : v),
      z.enum(TEXTOS_SOBRE_COR, 'Escolha automático, branco ou preto.').optional(),
    )
    .transform((v) => v ?? 'auto'),
  aviso: textoOpcional(z.string().max(300, 'O aviso do detalhe deve ter até 300 caracteres.')),
  /** `id` do selo da marca da seção: itens com esse selo não o repetem no detalhe. */
  selo: opcional(z.string()),
});

export const itemSchema = z.strictObject({
  nome: z
    .string()
    .trim()
    .min(1, 'Informe o nome do item.')
    .max(60, 'O nome do item deve ter até 60 caracteres.'),
  descricao: opcional(z.string().max(500, 'A descrição deve ter até 500 caracteres.')),
  /** Ausente = valor oculto para o hóspede; 0 = "Cortesia". */
  preco: opcional(preco),
  foto: opcional(caminhoMidia(PADROES.imagem, MENSAGENS.imagem)),
  etiquetas: z
    .array(z.enum(ETIQUETA_IDS, 'Etiqueta desconhecida.'))
    .default([])
    .refine((lista) => new Set(lista).size === lista.length, {
      message: 'Cada etiqueta só pode ser usada uma vez no item.',
    }),
  /**
   * `id` do selo exibido no item. Ausente ou vazio = sem selo. Um id que não existe mais em
   * `selos` (selo removido) é aceito e ignorado na exibição (research R4 da feature 002).
   */
  selo: opcional(z.string()),
  /** Ex.: "Apenas nas unidades do Rio de Janeiro" (feature 005). */
  disponibilidade: textoOpcional(
    z.string().max(200, 'A disponibilidade deve ter até 200 caracteres.'),
  ),
  visivel: z.boolean().default(true),
});

export const categoriaSchema = z.strictObject({
  nome: z
    .string()
    .trim()
    .min(1, 'Informe o nome da categoria.')
    .max(40, 'O nome da categoria deve ter até 40 caracteres.'),
  /** Texto do chip na barra (feature 005). Ausente = nome. */
  nomeCurto: textoOpcional(z.string().max(20, 'O nome curto deve ter até 20 caracteres.')),
  descricao: textoOpcional(
    z.string().max(200, 'A descrição da categoria deve ter até 200 caracteres.'),
  ),
  icone: z.enum(ICONE_IDS, 'Escolha um ícone da lista.'),
  /** `id` da seção (feature 005). Ausente, vazio ou órfão = grupo final sem seção. */
  secao: opcional(z.string()),
  visivel: z.boolean().default(true),
  itens: z.array(itemSchema).max(80, 'Cada categoria pode ter até 80 itens.').default([]),
});

/** Normaliza nomes para comparação: sem diferenciar maiúsculas nem acentos. */
export function normalizarNome(nome: string): string {
  return nome.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
}

export const catalogoSchema = z
  .strictObject({
    secoes: z.array(secaoSchema).max(10, 'O catálogo pode ter até 10 seções.').default([]),
    selos: z.array(seloSchema).max(10, 'O catálogo pode ter até 10 selos.').default([]),
    categorias: z
      .array(categoriaSchema)
      .max(30, 'O catálogo pode ter até 30 categorias.')
      .default([]),
  })
  .superRefine((catalogo, ctx) => {
    const nomesSecao = new Map<string, number>();
    const idsSecao = new Set<string>();
    catalogo.secoes.forEach((secao, indice) => {
      const chave = normalizarNome(secao.nome);
      const anterior = nomesSecao.get(chave);
      if (anterior !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['secoes', indice, 'nome'],
          message: `Já existe uma seção chamada "${catalogo.secoes[anterior]?.nome}". Use outro nome.`,
        });
      } else {
        nomesSecao.set(chave, indice);
      }
      if (idsSecao.has(secao.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['secoes', indice, 'id'],
          message: 'Duas seções com o mesmo identificador; remova uma delas e cadastre de novo.',
        });
      } else {
        idsSecao.add(secao.id);
      }
    });

    const nomesSelo = new Map<string, number>();
    const idsSelo = new Set<string>();
    catalogo.selos.forEach((selo, indice) => {
      const chave = normalizarNome(selo.nome);
      const anterior = nomesSelo.get(chave);
      if (anterior !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['selos', indice, 'nome'],
          message: `Já existe um selo chamado "${catalogo.selos[anterior]?.nome}". Use outro nome.`,
        });
      } else {
        nomesSelo.set(chave, indice);
      }
      if (idsSelo.has(selo.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['selos', indice, 'id'],
          message: 'Dois selos com o mesmo identificador; remova um deles e cadastre de novo.',
        });
      } else {
        idsSelo.add(selo.id);
      }
    });

    const vistos = new Map<string, number>();
    catalogo.categorias.forEach((categoria, indice) => {
      const chave = normalizarNome(categoria.nome);
      const anterior = vistos.get(chave);
      if (anterior !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['categorias', indice, 'nome'],
          message: `Já existe uma categoria chamada "${catalogo.categorias[anterior]?.nome}". Use outro nome.`,
        });
      } else {
        vistos.set(chave, indice);
      }
    });
  });

export type Site = z.infer<typeof siteSchema>;
export type Contatos = z.infer<typeof contatosSchema>;
export type Tema = z.infer<typeof temaSchema>;
export type Cores = Tema['cores'];
export type Fonte = z.infer<typeof fonteSchema>;
export type Catalogo = z.infer<typeof catalogoSchema>;
export type Categoria = z.infer<typeof categoriaSchema>;
export type Item = z.infer<typeof itemSchema>;
export type Selo = z.infer<typeof seloSchema>;
export type Secao = z.infer<typeof secaoSchema>;
export type Apresentacao = (typeof APRESENTACOES)[number];
export type TextoSobreCor = (typeof TEXTOS_SOBRE_COR)[number];

export interface Conteudo {
  site: Site;
  tema: Tema;
  catalogo: Catalogo;
}

export type ArquivoConteudo = 'site' | 'tema' | 'catalogo';

export const NOMES_ARQUIVO: Record<ArquivoConteudo, string> = {
  site: 'site.json',
  tema: 'theme.json',
  catalogo: 'catalog.json',
};

export const SCHEMAS = {
  site: siteSchema,
  tema: temaSchema,
  catalogo: catalogoSchema,
} as const;

/** Formata um caminho de campo do Zod como `categorias[0].itens[2].preco`. */
export function formatarCaminho(caminho: readonly PropertyKey[]): string {
  return caminho.reduce<string>((acc, parte) => {
    if (typeof parte === 'number') return `${acc}[${parte}]`;
    const texto = String(parte);
    return acc ? `${acc}.${texto}` : texto;
  }, '');
}

export interface ErroConteudo {
  arquivo: string;
  campo: string;
  mensagem: string;
}

/** Converte um erro do Zod em lista de erros legíveis, em português. */
export function errosDoZod(erro: z.ZodError, arquivo: string): ErroConteudo[] {
  return erro.issues.map((issue) => ({
    arquivo,
    campo: formatarCaminho(issue.path),
    mensagem: issue.message,
  }));
}

export function descreverErro(erro: ErroConteudo): string {
  return erro.campo
    ? `${erro.arquivo} › ${erro.campo}: ${erro.mensagem}`
    : `${erro.arquivo}: ${erro.mensagem}`;
}
