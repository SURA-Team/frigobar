/**
 * Schema do conteúdo (contrato entre CMS e site). Qualquer mudança exige atualizar juntos:
 * este arquivo, `src/admin/config.ts` e `specs/001-pagina-publica-frigobar/contracts/content-files.md`.
 *
 * Feature 007: `site.json` ganhou `textos` (textos de interface, com padrão) e `textosSecoes`
 * (título, descrição e pílula das faixas, que saíram de `secoes[]`); `catalog.json` ganhou
 * `avisos` (avisos-padrão), o campo `aviso` no item e na seção e `iconeArquivo` na categoria.
 */
import { z } from 'zod';
import { ETIQUETA_IDS } from '../icons/tags';
import { ICONE_IDS } from '../icons/registry';
import { FONTE_PADRAO_IDS } from '../theme/fonts';
import {
  CAMPOS_TEXTO,
  LIMITE_ETIQUETA,
  LIMITES_TEXTOS,
  marcadoresFaltando,
  mensagemMarcadorFaltando,
  resolverTextos,
  type CampoTexto,
} from './textosPadrao';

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
  /** Identificador do selo, da seção ou do aviso-padrão, gerado pelo painel (widget `identificador`). */
  idSelo: /^[a-z0-9]{1,40}$/,
  /** Ícone próprio de categoria (feature 007). */
  iconeArquivo: /\.(svg|png)$/i,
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
  idAviso:
    'Identificador do aviso-padrão inválido (use de 1 a 40 letras minúsculas ou números). Remova o aviso e cadastre de novo.',
  iconeArquivo: 'Use ícone SVG ou PNG.',
} as const;

/** Todo caminho de mídia no conteúdo é relativo e começa com esta pasta (`public_folder` do CMS). */
export const PREFIXO_UPLOADS = 'uploads/';

export const LIMITES = {
  imagemBytes: 10 * 1024 * 1024,
  fonteBytes: 2 * 1024 * 1024,
  /** Ícone próprio de categoria (feature 007): acima disso, o build avisa e usa o da lista. */
  iconeBytes: 200 * 1024,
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
    // Salvaguarda (feature 007): caminho gravado com barra no início vira relativo.
    .transform((v) => (v.startsWith(`/${PREFIXO_UPLOADS}`) ? v.slice(1) : v))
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

/** Texto de interface opcional, com limite e marcadores obrigatórios (feature 007). */
function campoTexto(campo: CampoTexto) {
  const limite = LIMITES_TEXTOS[campo];
  return textoOpcional(
    z
      .string()
      .max(limite, `Este texto deve ter até ${limite} caracteres.`)
      .superRefine((texto, ctx) => {
        for (const marcador of marcadoresFaltando(campo, texto)) {
          ctx.addIssue({ code: 'custom', message: mensagemMarcadorFaltando(campo, marcador) });
        }
      }),
  );
}

/**
 * Textos da página (feature 007). Todos opcionais: vazio = padrão de `textosPadrao.ts`. O
 * resultado é o objeto completo, já resolvido (a página nunca recebe texto vazio).
 */
export const textosSchema = z
  .preprocess(
    (v) => v ?? {},
    z.strictObject({
      ...(Object.fromEntries(CAMPOS_TEXTO.map((campo) => [campo, campoTexto(campo)])) as Record<
        CampoTexto,
        ReturnType<typeof campoTexto>
      >),
      etiquetas: z.preprocess(
        (v) => v ?? {},
        z.partialRecord(
          z.enum(ETIQUETA_IDS, 'Etiqueta desconhecida.'),
          textoOpcional(
            z
              .string()
              .max(LIMITE_ETIQUETA, `O nome da etiqueta deve ter até ${LIMITE_ETIQUETA} caracteres.`),
          ),
        ),
      ),
    }),
  )
  .transform((preenchidos) => resolverTextos(preenchidos));

/** Textos da faixa de uma seção (feature 007; antes em `catalog.json` → `secoes[]`). */
export const textosSecaoSchema = z.strictObject({
  secao: z.string('Escolha a seção.').trim().min(1, 'Escolha a seção.'),
  titulo: textoOpcional(z.string().max(60, 'O título da faixa deve ter até 60 caracteres.')),
  descricao: textoOpcional(
    z.string().max(200, 'A descrição da faixa deve ter até 200 caracteres.'),
  ),
  destaque: textoOpcional(z.string().max(24, 'A pílula de destaque deve ter até 24 caracteres.')),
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
  textos: textosSchema,
  textosSecoes: z
    .preprocess(
      (v) => v ?? [],
      z.array(textosSecaoSchema).max(10, 'Os textos das seções podem ter até 10 itens.'),
    )
    .superRefine((lista, ctx) => {
      const vistas = new Set<string>();
      lista.forEach((textos, indice) => {
        if (vistas.has(textos.secao)) {
          ctx.addIssue({ code: 'custom', path: [indice, 'secao'], message: 'Esta seção já tem textos.' });
        }
        vistas.add(textos.secao);
      });
    }),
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

/**
 * Aviso-padrão (feature 007): aviso de pagamento reutilizável, escolhido em itens e seções.
 * `nome` só aparece no painel; `titulo` e `texto`, na caixa do detalhe do item.
 */
export const avisoPadraoSchema = z.strictObject({
  id: z.string(MENSAGENS.idAviso).regex(PADROES.idSelo, MENSAGENS.idAviso),
  nome: z
    .string('Informe o nome do aviso-padrão.')
    .trim()
    .min(1, 'Informe o nome do aviso-padrão.')
    .max(40, 'O nome do aviso-padrão deve ter até 40 caracteres.'),
  titulo: textoOpcional(z.string().max(40, 'O título do aviso deve ter até 40 caracteres.')),
  texto: z
    .string('Escreva o texto do aviso.')
    .trim()
    .min(1, 'Escreva o texto do aviso.')
    .max(300, 'O texto do aviso deve ter até 300 caracteres.'),
});

/** Aviso de pagamento em uso: um aviso-padrão (pelo `id`) ou um texto próprio. */
export type Aviso = { padrao: string } | { titulo?: string; texto: string };

/**
 * Aviso de pagamento de um item ou seção (feature 007). Aceita `{ padrao }`,
 * `{ titulo?, texto }` ou, na seção, o texto puro de antes (vira `{ texto }`). Vazio = sem
 * aviso próprio (o item usa o da seção).
 */
export const avisoSchema = z
  .preprocess(
    (v) => (typeof v === 'string' ? { texto: v } : v === null ? undefined : v),
    z
      .strictObject({
        padrao: textoOpcional(z.string()),
        titulo: textoOpcional(z.string().max(40, 'O título do aviso deve ter até 40 caracteres.')),
        texto: textoOpcional(z.string().max(300, 'O texto do aviso deve ter até 300 caracteres.')),
      })
      .optional(),
  )
  .superRefine((aviso, ctx) => {
    if (!aviso) return;
    if (aviso.padrao && (aviso.texto || aviso.titulo)) {
      ctx.addIssue({ code: 'custom', message: 'Escolha aviso-padrão ou texto próprio.' });
    } else if (!aviso.padrao && aviso.titulo && !aviso.texto) {
      ctx.addIssue({ code: 'custom', path: ['texto'], message: 'Escreva o texto do aviso.' });
    }
  })
  .transform((aviso): Aviso | undefined => {
    if (aviso?.padrao) return { padrao: aviso.padrao };
    if (aviso?.texto) return { ...(aviso.titulo ? { titulo: aviso.titulo } : {}), texto: aviso.texto };
    return undefined;
  });

/** Campos da faixa que foram para Textos → Textos das seções (feature 007). */
const CAMPOS_FAIXA = {
  titulo: 'O título da faixa agora fica em Textos → Textos das seções.',
  descricao: 'A descrição da faixa agora fica em Textos → Textos das seções.',
  destaque: 'A pílula de destaque agora fica em Textos → Textos das seções.',
} as const;

/** Recusa (com mensagem clara) os campos da faixa no catálogo; vazios são só descartados. */
function semCamposDaFaixa(valor: unknown, ctx: z.RefinementCtx): unknown {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return valor;
  const resto: Record<string, unknown> = { ...(valor as Record<string, unknown>) };
  for (const [campo, mensagem] of Object.entries(CAMPOS_FAIXA)) {
    if (!(campo in resto)) continue;
    const conteudo = resto[campo];
    delete resto[campo];
    if (typeof conteudo === 'string' ? conteudo.trim() !== '' : conteudo != null) {
      ctx.addIssue({ code: 'custom', path: [campo], message: mensagem });
    }
  }
  return resto;
}

/** Apresentações possíveis de uma seção (feature 005). */
export const APRESENTACOES = ['lista', 'grade'] as const;
/** Cor do texto sobre a cor da seção: automática (contraste) ou escolhida no painel. */
export const TEXTOS_SOBRE_COR = ['auto', 'branco', 'preto'] as const;

/**
 * Seção da página (feature 005): agrupa categorias com identidade visual própria (ex.: Frigobar,
 * MIX 24). As categorias apontam para a seção pelo `id`; ids órfãos são aceitos e ignorados.
 */
export const secaoSchema = z.preprocess(semCamposDaFaixa, z.strictObject({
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
  logo: opcional(caminhoMidia(PADROES.logo, MENSAGENS.logo)),
  cor: opcional(cor),
  corApoio: opcional(cor),
  textoSobreCor: z
    .preprocess(
      (v) => (v === '' || v === null ? undefined : v),
      z.enum(TEXTOS_SOBRE_COR, 'Escolha automático, branco ou preto.').optional(),
    )
    .transform((v) => v ?? 'auto'),
  /** Aviso de pagamento dos itens da seção (feature 007: aviso-padrão ou texto próprio). */
  aviso: avisoSchema.optional(),
  /** `id` do selo da marca da seção: itens com esse selo não o repetem no detalhe. */
  selo: opcional(z.string()),
}));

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
  /** Aviso de pagamento próprio (feature 007). Ausente = o da seção. */
  aviso: avisoSchema.optional(),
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
  /**
   * Ícone próprio (feature 007), SVG ou PNG. Substitui `icone`, que continua obrigatório e serve
   * de reserva se o arquivo faltar ou passar de 200 KB (o build avisa e o retira).
   */
  iconeArquivo: opcional(caminhoMidia(PADROES.iconeArquivo, MENSAGENS.iconeArquivo)),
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
    avisos: z
      .array(avisoPadraoSchema)
      .max(20, 'O catálogo pode ter até 20 avisos-padrão.')
      .default([]),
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

    const nomesAviso = new Map<string, number>();
    const idsAviso = new Set<string>();
    catalogo.avisos.forEach((aviso, indice) => {
      const chave = normalizarNome(aviso.nome);
      const anterior = nomesAviso.get(chave);
      if (anterior !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['avisos', indice, 'nome'],
          message: `Já existe um aviso-padrão chamado "${catalogo.avisos[anterior]?.nome}". Use outro nome.`,
        });
      } else {
        nomesAviso.set(chave, indice);
      }
      if (idsAviso.has(aviso.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['avisos', indice, 'id'],
          message: 'Dois avisos-padrão com o mesmo identificador; remova um deles e cadastre de novo.',
        });
      } else {
        idsAviso.add(aviso.id);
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
export type AvisoPadrao = z.infer<typeof avisoPadraoSchema>;
export type TextosSecao = z.infer<typeof textosSecaoSchema>;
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
