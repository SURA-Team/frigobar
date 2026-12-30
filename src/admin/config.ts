/**
 * Configuração do painel (Sveltia CMS desde a feature 007) em TypeScript. As listas de ícones,
 * etiquetas e padrões de validação vêm do mesmo código usado pelo site e pelo schema (sem
 * duplicação). Qualquer mudança no formato do conteúdo exige atualizar juntos: este arquivo,
 * `src/content/schema.ts` e `specs/001-pagina-publica-frigobar/contracts/content-files.md`.
 *
 * O Sveltia grava só os campos declarados aqui: campo do schema sem campo no painel pode sumir
 * ao salvar. Todo campo novo do conteúdo precisa de campo aqui.
 */
import type { CmsConfig, Collection, Field } from '@sveltia/cms';
import { LIMITES, MENSAGENS, PADROES } from '../content/schema';
import {
  CAMPOS_TEXTO,
  dicaDoCampo,
  ETIQUETAS_PADRAO,
  LIMITE_ETIQUETA,
  LIMITES_TEXTOS,
  mensagemMarcadores,
  padraoMarcadores,
  type CampoTexto,
} from '../content/textosPadrao';
import { ICONES, ICONE_IDS } from '../icons/registry';
import { ETIQUETAS, ETIQUETA_IDS } from '../icons/tags';
import { ROTULOS_TEXTOS } from './rotulosTextos';

export const REPOSITORIO = 'SURA-Team/frigobar';

/**
 * Salvar cria um rascunho (Pull Request) que publica sozinho depois da conferência do CI
 * (editorial workflow). Definido pelo gate R0 da feature 007: se o fluxo de rascunho não
 * funcionar com o login atual, vira `false` e salvar publica na hora (exceção da FR-004).
 */
export const PUBLICAR_COM_RASCUNHO = true;

/** Aviso no topo das coleções quando salvar publica direto (sem rascunho). */
const AVISO_PUBLICA_NA_HORA = 'Salvar publica na hora. ';

export interface IdentidadePainel {
  nomeHotel: string;
  /** URL do logotipo do hotel (tela de login e topo do painel). */
  logo?: string;
}

export interface OpcoesConfig {
  /** URL do Worker OAuth (VITE_CMS_AUTH_URL); sem ela só a edição local funciona. */
  urlAuth?: string;
  /** Nome e logotipo do hotel, do conteúdo publicado. */
  identidade?: IdentidadePainel;
}

/** Limita o tamanho do upload no próprio painel (recusado antes de enviar). */
function limiteUpload(bytes: number) {
  return { media_library: { config: { max_file_size: bytes } } };
}

type OpcoesCampo = Partial<Field> & Record<string, unknown>;

function campoImagem(
  nome: string,
  rotulo: string,
  opcoes: OpcoesCampo & { logo?: boolean },
): Field {
  const { logo, ...resto } = opcoes;
  return {
    name: nome,
    label: rotulo,
    widget: 'image',
    choose_url: false,
    pattern: logo ? [PADROES.logo, MENSAGENS.logo] : [PADROES.imagem, MENSAGENS.imagem],
    ...limiteUpload(LIMITES.imagemBytes),
    ...resto,
  } as Field;
}

/**
 * Campo de texto com limite de tamanho e obrigatoriedade. O `maxlength` mostra o contador no
 * painel; o `pattern` repete o limite para o painel recusar salvar texto colado maior.
 */
export function campoTexto(
  nome: string,
  rotulo: string,
  maximo: number,
  opcoes: OpcoesCampo & { multilinha?: boolean; obrigatorio?: boolean } = {},
): Field {
  const { multilinha, obrigatorio = false, ...resto } = opcoes;
  return {
    name: nome,
    label: rotulo,
    widget: multilinha ? 'text' : 'string',
    required: obrigatorio,
    maxlength: maximo,
    pattern: [`^[\\s\\S]{${obrigatorio ? 1 : 0},${maximo}}$`, `Use até ${maximo} caracteres.`],
    ...resto,
  } as Field;
}

/** Campo de cor da seção: seletor do painel, gravado como #RRGGBB (feature 005). */
function campoCor(nome: string, rotulo: string, dica: string): Field {
  return {
    name: nome,
    label: rotulo,
    widget: 'color',
    required: false,
    allowInput: true,
    pattern: [PADROES.corHex, MENSAGENS.corHex],
    hint: dica,
  } as Field;
}

/**
 * Lista "Seções" (feature 005): zonas da página com identidade visual própria. Título,
 * descrição e pílula da faixa ficam em Textos → Textos das seções desde a feature 007.
 */
function campoSecoes(): Field {
  return {
    name: 'secoes',
    label: 'Seções',
    label_singular: 'seção',
    widget: 'list',
    summary: '{{fields.nome}} ({{fields.apresentacao}})',
    max: 10,
    collapsed: true,
    required: false,
    hint: 'Partes da página, na ordem em que aparecem (ex.: Frigobar, MIX 24). Arraste para mudar a ordem e escolha a seção em cada categoria.',
    fields: [
      { name: 'id', label: 'Identificador', widget: 'identificador' } as Field,
      campoTexto('nome', 'Nome da seção', 30, {
        obrigatorio: true,
        hint: 'Aparece na barra de categorias e no detalhe do item. Ex.: MIX 24',
      }),
      {
        name: 'apresentacao',
        label: 'Apresentação',
        widget: 'select',
        default: 'grade',
        required: true,
        options: [
          { value: 'lista', label: 'Lista (bloco destacado, um item por linha, com preço)' },
          { value: 'grade', label: 'Grade (duas colunas com fotos grandes)' },
        ],
        hint: 'Na grade, cada categoria mostra 6 itens e o botão "Ver os N itens".',
      } as Field,
      campoImagem('logo', 'Logotipo da faixa', {
        logo: true,
        required: false,
        hint: 'Opcional. JPEG, PNG, WebP ou SVG; de preferência na versão que aparece sobre a cor da seção (ex.: branca). Com logotipo ou com título/descrição (em Textos → Textos das seções), a seção ganha uma faixa colorida no início.',
      }),
      campoCor(
        'cor',
        'Cor da seção',
        'Opcional. Fundo da faixa, botão da categoria selecionada na barra do topo (ex.: Bebidas), nome da seção na barra e pílula do detalhe do item. Em branco, usa a cor principal. O texto sobre ela fica preto ou branco automaticamente.',
      ),
      campoCor(
        'corApoio',
        'Cor de apoio',
        'Opcional. Grafismo da faixa (ex.: o laranja da MIX 24), ícones das categorias e borda dos cards ao passar o mouse. Em branco, usa a cor da seção.',
      ),
      {
        name: 'textoSobreCor',
        label: 'Texto sobre a cor',
        widget: 'select',
        default: 'auto',
        required: true,
        options: [
          { value: 'auto', label: 'Automático (o sistema escolhe o mais legível)' },
          { value: 'branco', label: 'Branco' },
          { value: 'preto', label: 'Preto' },
        ],
        hint: 'Cor dos textos sobre a cor da seção (faixa, botão selecionado, pílula). Branco ou preto seguem a marca, mas se o contraste ficar abaixo do mínimo de leitura (4,5:1) a pré-visualização avisa.',
      } as Field,
      {
        name: 'selo',
        label: 'Selo da marca',
        widget: 'selo',
        required: false,
        default: '',
        hint: 'Opcional. Itens desta seção com este selo não repetem o selo no detalhe (a seção já mostra a marca).',
      } as Field,
      campoAviso('secao'),
    ],
  } as Field;
}

/**
 * Aviso de pagamento (feature 007, FR-018 a FR-021): widget `aviso`, com os avisos-padrão do
 * rascunho. Na seção vale para todos os itens dela; no item, substitui o da seção.
 */
function campoAviso(nivel: 'secao' | 'item'): Field {
  return {
    name: 'aviso',
    label: 'Aviso de pagamento',
    widget: 'aviso',
    required: false,
    default: '',
    ...(nivel === 'secao' ? { nivel } : {}),
    hint:
      nivel === 'secao'
        ? 'Opcional. Caixa no fim do detalhe de cada item da seção (ex.: pago na recepção). Um item pode ter o seu.'
        : 'Opcional. Caixa no fim do detalhe do item. Sem aviso próprio, vale o da seção.',
  } as Field;
}

/** Lista "Avisos de pagamento" (feature 007): textos reutilizáveis, escolhidos em itens e seções. */
function campoAvisos(): Field {
  return {
    name: 'avisos',
    label: 'Avisos de pagamento',
    label_singular: 'aviso',
    widget: 'list',
    summary: '{{fields.nome}}',
    max: 20,
    collapsed: true,
    required: false,
    hint: 'Escolha o aviso em cada item ou seção. Mudar o texto aqui muda em todos os itens que o usam.',
    fields: [
      { name: 'id', label: 'Identificador', widget: 'identificador' } as Field,
      campoTexto('nome', 'Nome do aviso', 40, {
        obrigatorio: true,
        hint: 'Só aparece no painel, para escolher o aviso. Ex.: Pago na recepção',
      }),
      campoTexto('titulo', 'Título', 40, {
        hint: 'Opcional. Aparece no topo da caixa. Em branco, usa o "Título do aviso de pagamento" de Textos (vazio por padrão).',
      }),
      campoTexto('texto', 'Texto', 300, {
        obrigatorio: true,
        multilinha: true,
        hint: 'Ex.: Valor consultado e pago na recepção, cobrado no check-out.',
      }),
    ],
  } as Field;
}

export function camposCatalogo(): Field[] {
  return [
    campoSecoes(),
    {
      // Antes de "Categorias": o selo é cadastrado aqui e escolhido em cada item (feature 002).
      name: 'selos',
      label: 'Selos',
      label_singular: 'selo',
      widget: 'list',
      summary: '{{fields.nome}}',
      max: 10,
      collapsed: true,
      required: false,
      hint: 'Logotipos de parceiros (até 10). Cadastre aqui e escolha o selo em cada item.',
      fields: [
        { name: 'id', label: 'Identificador', widget: 'identificador' } as Field,
        campoTexto('nome', 'Nome do selo', 40, {
          obrigatorio: true,
          hint: 'Lido por leitores de tela. Ex.: mix24',
        }),
        campoImagem('imagem', 'Imagem do selo', {
          logo: true,
          required: true,
          hint: 'JPEG, PNG, WebP ou SVG. Use logotipo com fundo próprio ou que funcione sobre o fundo da página.',
        }),
      ],
    } as Field,
    // Antes de "Categorias": o aviso é cadastrado aqui e escolhido em cada item ou seção.
    campoAvisos(),
    {
      name: 'categorias',
      label: 'Categorias',
      label_singular: 'categoria',
      widget: 'list',
      summary: '{{fields.nome}}',
      hint: 'Arraste para mudar a ordem em que as categorias aparecem para o hóspede.',
      fields: [
        campoTexto('nome', 'Nome da categoria', 40, {
          obrigatorio: true,
          hint: 'Ex.: Bebidas, Snacks, Chocolates. Não repita nomes.',
        }),
        campoTexto('nomeCurto', 'Nome curto', 20, {
          hint: 'Opcional. Usado no botão da barra de categorias. Em branco, usa o nome. Ex.: Bebidas',
        }),
        {
          name: 'secao',
          label: 'Seção',
          widget: 'secao',
          lista: 'secoes',
          required: false,
          default: '',
          hint: 'Parte da página onde a categoria aparece. Nenhuma = no fim, sem faixa.',
        } as Field,
        campoTexto('descricao', 'Descrição', 200, {
          multilinha: true,
          hint: 'Opcional. Aparece abaixo do nome da categoria. Ex.: Itens que já estão no frigobar do seu quarto.',
        }),
        {
          name: 'icone',
          label: 'Ícone',
          widget: 'icone',
          // Opções também ficam na config para documentar e testar o registro de ícones.
          options: ICONE_IDS.map((id) => ({ value: id, label: ICONES[id].rotulo })),
          default: 'package',
          hint: 'Aparece ao lado do nome da categoria e quando um item não tem foto.',
        } as Field,
        {
          // Feature 007: SVG ou PNG próprio; o ícone da lista continua como reserva.
          name: 'iconeArquivo',
          label: 'Ícone próprio',
          widget: 'image',
          required: false,
          choose_url: false,
          accept: '.svg,.png',
          pattern: [PADROES.iconeArquivo, MENSAGENS.iconeArquivo],
          ...limiteUpload(LIMITES.iconeBytes),
          hint: 'Opcional. SVG de uma cor segue a cor da seção; PNG mantém as cores. Até 200 KB. Substitui o ícone da lista.',
        } as Field,
        {
          name: 'visivel',
          label: 'Mostrar para o hóspede',
          widget: 'boolean',
          default: true,
        },
        {
          name: 'itens',
          label: 'Itens',
          label_singular: 'item',
          widget: 'list',
          summary: '{{fields.nome}} — R$ {{fields.preco}}',
          hint: 'Arraste para mudar a ordem dos itens.',
          fields: [
            campoTexto('nome', 'Nome do item', 60, {
              obrigatorio: true,
              hint: 'Ex.: Água mineral sem gás 500 ml',
            }),
            campoTexto('descricao', 'Descrição', 500, {
              multilinha: true,
              hint: 'Opcional. Nas seções em lista aparece em até 2 linhas; completa ao tocar no item.',
            }),
            campoTexto('disponibilidade', 'Disponibilidade', 200, {
              multilinha: true,
              hint: 'Opcional. Aparece numa caixa no detalhe do item. Ex.: Apenas nas unidades do Rio de Janeiro',
            }),
            {
              name: 'preco',
              label: 'Preço (R$)',
              widget: 'number',
              value_type: 'float',
              min: 0,
              max: 9999.99,
              step: 0.01,
              required: false,
              hint: 'Use ponto para os centavos, ex.: 12.50. Preço 0 aparece como "Cortesia"; em branco, o preço não é mostrado.',
            } as Field,
            campoImagem('foto', 'Foto', {
              required: false,
              hint: 'Opcional. JPEG, PNG ou WebP até 10 MB; prefira foto horizontal e bem iluminada.',
            }),
            {
              name: 'etiquetas',
              label: 'Etiquetas',
              widget: 'select',
              multiple: true,
              required: false,
              options: ETIQUETA_IDS.map((id) => ({ value: id, label: ETIQUETAS[id].rotulo })),
              hint: '"Alcoólico" mostra automaticamente o aviso de venda proibida para menores.',
            } as Field,
            {
              name: 'selo',
              label: 'Selo',
              widget: 'selo',
              required: false,
              default: '',
              hint: 'Opcional. No máximo um selo por item; cadastre os selos em "Selos", no topo.',
            } as Field,
            campoAviso('item'),
            {
              name: 'visivel',
              label: 'Mostrar para o hóspede',
              widget: 'boolean',
              default: true,
            },
          ],
        },
      ],
    } as Field,
  ];
}

export function camposIdentidadeVisual(): Field[] {
  return [
    {
      name: 'cores',
      label: 'Cores',
      widget: 'paleta',
      hint: 'Principal: títulos e, se não escolher outra, botões e etiquetas Novo/Festivo. Destaque: demais etiquetas. Em "Botões, etiquetas e cabeçalho" dá para escolher cor e texto de cada um. Contraste abaixo do mínimo mostra ⚠, mas dá para publicar. As cores de cada seção (ex.: MIX 24) ficam em Catálogo → Seções.',
    } as Field,
    {
      name: 'fontes',
      label: 'Fontes',
      widget: 'object',
      collapsed: false,
      fields: [
        {
          name: 'titulos',
          label: 'Fonte dos títulos',
          widget: 'fonte',
        } as Field,
        {
          name: 'textos',
          label: 'Fonte dos textos',
          widget: 'fonte',
        } as Field,
      ],
    } as Field,
  ];
}

function campoContato(
  nome: string,
  rotulo: string,
  padrao: RegExp,
  mensagem: string,
  dica: string,
): Field {
  return {
    name: nome,
    label: rotulo,
    widget: 'string',
    required: false,
    pattern: [padrao, mensagem],
    hint: dica,
  } as Field;
}

export function camposTextosContatos(): Field[] {
  return [
    campoTexto('nomeHotel', 'Nome do hotel', 80, { obrigatorio: true }),
    campoTexto('tituloPagina', 'Título da página', 60, {
      hint: 'Opcional. Aparece na aba do navegador, nos favoritos e como nome do atalho na tela inicial. Em branco: Frigobar · {nome do hotel}.',
    }),
    campoTexto('boasVindas', 'Mensagem de boas-vindas', 300, {
      multilinha: true,
      hint: 'Aparece no topo da página, abaixo do nome do hotel.',
    }),
    campoImagem('logo', 'Logotipo', {
      logo: true,
      required: true,
      hint: 'JPEG, PNG, WebP ou SVG. Prefira fundo transparente.',
    }),
    campoImagem('iconePagina', 'Ícone da página (favicon)', {
      required: false,
      pattern: [PADROES.logo, MENSAGENS.icone],
      hint: 'Opcional. Imagem quadrada, de preferência 512×512 px ou mais, com desenho simples e que apareça em fundo claro e escuro. Em branco, o navegador mostra o ícone padrão.',
    }),
    campoImagem('fotoCapa', 'Foto de capa', {
      required: false,
      hint: 'Opcional. Fica atrás do nome do hotel, escurecida para o texto continuar legível.',
    }),
    campoTexto('informacoesGerais', 'Informações gerais', 2000, {
      multilinha: true,
      hint: 'Ex.: forma de cobrança, observações. As quebras de linha são mantidas. Para negrito, use dois asteriscos: **frigobar**.',
    }),
    campoTexto('rodape', 'Rodapé', 200),
    {
      name: 'contatos',
      label: 'Contatos da recepção',
      widget: 'object',
      collapsed: false,
      hint: 'Todos opcionais: só os preenchidos aparecem para o hóspede.',
      fields: [
        campoContato(
          'telefone',
          'Telefone',
          PADROES.telefone,
          MENSAGENS.telefone,
          'Vira um botão que liga para a recepção. Ex.: (51) 3333-4444',
        ),
        campoContato(
          'whatsapp',
          'WhatsApp',
          PADROES.telefone,
          MENSAGENS.telefone,
          'Vira um botão que abre a conversa. Ex.: (51) 99999-8888',
        ),
        campoContato(
          'email',
          'E-mail',
          PADROES.email,
          MENSAGENS.email,
          'Vira um botão que abre o aplicativo de e-mail.',
        ),
        campoContato(
          'ramal',
          'Ramal interno',
          PADROES.ramal,
          MENSAGENS.ramal,
          'Aparece só como texto (é discado do telefone do quarto). Ex.: 9',
        ),
      ],
    } as Field,
    {
      name: 'urlPublica',
      label: 'Endereço da página',
      widget: 'string',
      required: true,
      pattern: [PADROES.urlHttps, MENSAGENS.urlHttps],
      hint: 'É o endereço que vai no QR code. Só mude quando o subdomínio definitivo estiver pronto.',
    } as Field,
    {
      name: 'enderecoDefinitivo',
      label: 'Endereço definitivo',
      widget: 'boolean',
      default: false,
      required: false,
      hint: 'Desligado = endereço provisório: o gerador de QR code avisa que os QR codes impressos podem precisar ser trocados.',
    } as Field,
  ];
}

/** Descrição da coleção, com o aviso de "publica na hora" quando não há rascunho. */
function descricao(texto: string): string {
  return (PUBLICAR_COM_RASCUNHO ? '' : AVISO_PUBLICA_NA_HORA) + texto;
}

/** Um texto da página: opcional, com limite, dica do padrão e, se for o caso, marcador exigido. */
function campoTextoPagina(campo: CampoTexto): Field {
  const [grupo, rotulo] = ROTULOS_TEXTOS[campo];
  const padrao = padraoMarcadores(campo);
  return {
    name: campo,
    label: `${grupo} · ${rotulo}`,
    widget: 'string',
    required: false,
    maxlength: LIMITES_TEXTOS[campo],
    hint: dicaDoCampo(campo),
    // Aceita vazio ou texto com os marcadores: o painel não deixa salvar sem eles (FR-014).
    ...(padrao ? { pattern: [padrao, mensagemMarcadores(campo)!] } : {}),
  } as Field;
}

/** Grupo "Textos da página" (feature 007): todos os textos de interface que o hóspede vê. */
export function campoTextos(): Field {
  return {
    name: 'textos',
    label: 'Textos da página',
    widget: 'object',
    // Sempre presente: opcional, o painel pediria "Adicionar Textos da página" antes de editar.
    // Os campos dentro continuam opcionais (vazio = padrão).
    required: true,
    collapsed: false,
    hint: 'Botões, mensagens e títulos que o hóspede vê. Campo vazio usa o texto padrão (mostrado na dica de cada campo). O aviso de venda de bebida alcoólica é fixo.',
    fields: [
      ...CAMPOS_TEXTO.map(campoTextoPagina),
      {
        name: 'etiquetas',
        label: 'Etiquetas · Nomes',
        widget: 'object',
        required: true,
        collapsed: true,
        hint: 'Nome de cada etiqueta na página e na busca. O ícone e a cor continuam os mesmos.',
        fields: ETIQUETA_IDS.map((id) => ({
          name: id,
          label: ETIQUETAS_PADRAO[id],
          widget: 'string',
          required: false,
          maxlength: LIMITE_ETIQUETA,
          hint: `Vazio = ${ETIQUETAS_PADRAO[id]}`,
        })) as Field[],
      } as Field,
    ],
  } as Field;
}

/** Lista "Textos das seções" (feature 007): título, descrição e pílula da faixa de cada seção. */
export function campoTextosSecoes(): Field {
  return {
    name: 'textosSecoes',
    label: 'Textos das seções',
    label_singular: 'texto de seção',
    widget: 'list',
    required: false,
    max: 10,
    collapsed: true,
    summary: '{{fields.secao}} — {{fields.titulo}}',
    hint: 'Título, descrição e pílula da faixa de cada seção (ex.: "Conveniência MIX 24"). Seção nova aparece aqui depois que o catálogo é publicado.',
    fields: [
      {
        name: 'secao',
        label: 'Seção',
        widget: 'relation',
        collection: 'catalogo',
        file: 'catalogo',
        value_field: 'secoes.*.id',
        search_fields: ['secoes.*.nome'],
        display_fields: ['secoes.*.nome'],
        required: true,
        hint: 'Seção cadastrada em Catálogo → Seções.',
      } as Field,
      campoTexto('titulo', 'Título da faixa', 60, {
        hint: 'Opcional. Com título, descrição ou logotipo, a seção ganha uma faixa colorida no início. Ex.: Conveniência MIX 24',
      }),
      campoTexto('descricao', 'Descrição da faixa', 200, { multilinha: true }),
      campoTexto('destaque', 'Pílula de destaque', 24, {
        hint: 'Opcional. Aparece ao lado do título das categorias em lista. Ex.: No seu quarto',
      }),
    ],
  } as Field;
}

export function colecoes(): Collection[] {
  return [
    {
      name: 'catalogo',
      label: 'Catálogo',
      description: descricao(
        'Seções, selos, categorias e itens do frigobar, com preços, fotos e etiquetas. ' +
          'Os textos das faixas das seções (título, descrição e pílula) ficam em Textos, logotipo e contatos → Textos das seções.',
      ),
      format: 'json',
      editor: { preview: true },
      files: [
        {
          name: 'catalogo',
          label: 'Catálogo do frigobar',
          file: 'content/catalog.json',
          fields: camposCatalogo(),
        },
      ],
    },
    {
      name: 'identidade-visual',
      label: 'Identidade visual',
      description: descricao(
        'Cores e fontes da página. O contraste é conferido e avisado, sem impedir publicar. Cores das seções (ex.: MIX 24): em Catálogo → Seções.',
      ),
      format: 'json',
      editor: { preview: true },
      files: [
        {
          name: 'identidade-visual',
          label: 'Cores e fontes',
          file: 'content/theme.json',
          fields: camposIdentidadeVisual(),
        },
      ],
    },
    {
      name: 'textos-contatos',
      label: 'Textos e contatos',
      description: descricao(
        'Nome do hotel, logotipo, boas-vindas, informações, rodapé, contatos, endereço da página e todos os textos que o hóspede vê (botões, mensagens, textos das seções). ' +
          'Para gerar o QR code de impressão, use o botão "Gerar QR code" no canto da tela.',
      ),
      format: 'json',
      editor: { preview: true },
      files: [
        {
          name: 'textos-contatos',
          label: 'Textos, logotipo e contatos',
          file: 'content/site.json',
          // Abas no editor; no JSON tudo fica no mesmo nível, como antes.
          field_groups: [
            { name: 'hotel', label: 'Hotel e contatos', fields: camposTextosContatos() },
            { name: 'textos', label: 'Textos da página', fields: [campoTextos()] },
            { name: 'secoes', label: 'Textos das seções', fields: [campoTextosSecoes()] },
          ],
        },
      ],
    },
  ];
}

export function criarConfig({ urlAuth, identidade }: OpcoesConfig = {}): CmsConfig {
  return {
    load_config_file: false,
    backend: {
      name: 'github',
      repo: REPOSITORIO,
      branch: 'main',
      ...(urlAuth ? { base_url: urlAuth, auth_endpoint: 'auth' } : {}),
    },
    // Edição local (Chrome/Edge/Brave, "Trabalhar com repositório local") grava direto nos
    // arquivos da pasta aberta, sem rascunho.
    publish_mode: PUBLICAR_COM_RASCUNHO ? 'editorial_workflow' : 'simple',
    media_folder: 'public/uploads',
    public_folder: 'uploads',
    // Sem bancos de fotos (Pexels, Unsplash…): as fotos são dos produtos do hotel.
    media_libraries: { stock_assets: false },
    ...(identidade
      ? {
          app_title: `Frigobar · ${identidade.nomeHotel}`,
          ...(identidade.logo ? { logo: { src: identidade.logo, show_in_header: true } } : {}),
        }
      : {}),
    collections: colecoes(),
  };
}
