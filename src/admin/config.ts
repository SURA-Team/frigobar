/**
 * Configuração do Decap CMS em TypeScript (research R1). As listas de ícones, etiquetas e
 * padrões de validação vêm do mesmo código usado pelo site e pelo schema (sem duplicação).
 * Qualquer mudança no formato do conteúdo exige atualizar juntos: este arquivo,
 * `src/content/schema.ts` e `specs/001-pagina-publica-frigobar/contracts/content-files.md`.
 */
import type { CmsCollection, CmsConfig, CmsField } from 'decap-cms-core';
import { LIMITES, MENSAGENS, PADROES } from '../content/schema';
import { ICONES, ICONE_IDS } from '../icons/registry';
import { ETIQUETAS, ETIQUETA_IDS } from '../icons/tags';

export const REPOSITORIO = 'SURA-Team/frigobar';

export interface OpcoesConfig {
  /** Painel rodando em localhost com `decap-server` (`npm run cms:local`). */
  local: boolean;
  /** URL do Worker OAuth (VITE_CMS_AUTH_URL); obrigatória fora do modo local. */
  urlAuth?: string;
}

/** Limita o tamanho do upload no próprio painel (o Decap recusa antes de enviar). */
function limiteUpload(bytes: number) {
  return { media_library: { config: { max_file_size: bytes } } } as Record<string, unknown>;
}

function campoImagem(nome: string, rotulo: string, opcoes: Partial<CmsField> & { logo?: boolean }) {
  const { logo, ...resto } = opcoes;
  return {
    name: nome,
    label: rotulo,
    widget: 'image',
    choose_url: false,
    pattern: logo ? [PADROES.logo, MENSAGENS.logo] : [PADROES.imagem, MENSAGENS.imagem],
    ...limiteUpload(LIMITES.imagemBytes),
    ...resto,
  } as CmsField;
}

/** Campo de texto com limite de tamanho (pattern) e obrigatoriedade. */
function campoTexto(
  nome: string,
  rotulo: string,
  maximo: number,
  opcoes: Partial<CmsField> & { multilinha?: boolean; obrigatorio?: boolean } = {},
): CmsField {
  const { multilinha, obrigatorio = false, ...resto } = opcoes;
  return {
    name: nome,
    label: rotulo,
    widget: multilinha ? 'text' : 'string',
    required: obrigatorio,
    pattern: [`^[\\s\\S]{${obrigatorio ? 1 : 0},${maximo}}$`, `Use até ${maximo} caracteres.`],
    ...resto,
  } as CmsField;
}

/** Campo de cor da seção: seletor do Decap, gravado como #RRGGBB (feature 005). */
function campoCor(nome: string, rotulo: string, dica: string): CmsField {
  return {
    name: nome,
    label: rotulo,
    widget: 'color',
    required: false,
    allowInput: true,
    pattern: [PADROES.corHex, MENSAGENS.corHex],
    hint: dica,
  } as CmsField;
}

/** Lista "Seções" (feature 005): zonas da página com identidade visual própria. */
function campoSecoes(): CmsField {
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
      { name: 'id', label: 'Identificador', widget: 'identificador' } as CmsField,
      campoTexto('nome', 'Nome da seção', 30, {
        obrigatorio: true,
        hint: 'Aparece na barra de categorias e no detalhe do item. Ex.: MIX 24',
      }),
      {
        name: 'apresentacao',
        label: 'Apresentação',
        widget: 'select',
        default: 'grade',
        required: false,
        options: [
          { value: 'lista', label: 'Lista (bloco destacado, um item por linha, com preço)' },
          { value: 'grade', label: 'Grade (duas colunas com fotos grandes)' },
        ],
        hint: 'Na grade, cada categoria mostra 6 itens e o botão "Ver os N itens".',
      } as CmsField,
      campoTexto('destaque', 'Pílula de destaque', 24, {
        hint: 'Opcional. Aparece ao lado do título das categorias em lista. Ex.: No seu quarto',
      }),
      campoTexto('titulo', 'Título da faixa', 60, {
        hint: 'Opcional. Com título, descrição ou logotipo, a seção ganha uma faixa colorida no início. Ex.: Conveniência MIX 24',
      }),
      campoTexto('descricao', 'Descrição da faixa', 200, { multilinha: true }),
      campoImagem('logo', 'Logotipo da faixa', {
        logo: true,
        required: false,
        hint: 'Opcional. JPEG, PNG, WebP ou SVG; de preferência na versão que aparece sobre a cor da seção (ex.: branca).',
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
        required: false,
        options: [
          { value: 'auto', label: 'Automático (o sistema escolhe o mais legível)' },
          { value: 'branco', label: 'Branco' },
          { value: 'preto', label: 'Preto' },
        ],
        hint: 'Cor dos textos sobre a cor da seção (faixa, botão selecionado, pílula). Branco ou preto seguem a marca, mas se o contraste ficar abaixo do mínimo de leitura (4,5:1) a pré-visualização avisa.',
      } as CmsField,
      campoTexto('aviso', 'Aviso no detalhe do item', 300, {
        multilinha: true,
        hint: 'Opcional. Aparece no fim do detalhe de todos os itens da seção. Ex.: Valores e disponibilidade: consulte a recepção.',
      }),
      {
        name: 'selo',
        label: 'Selo da marca',
        widget: 'selo',
        required: false,
        default: '',
        hint: 'Opcional. Itens desta seção com este selo não repetem o selo no detalhe (a seção já mostra a marca).',
      } as CmsField,
    ],
  } as CmsField;
}

export function camposCatalogo(): CmsField[] {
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
        { name: 'id', label: 'Identificador', widget: 'identificador' } as CmsField,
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
    } as CmsField,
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
        } as CmsField,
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
        } as CmsField,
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
            } as CmsField,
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
            } as CmsField,
            {
              name: 'selo',
              label: 'Selo',
              widget: 'selo',
              required: false,
              default: '',
              hint: 'Opcional. No máximo um selo por item; cadastre os selos em "Selos", no topo.',
            } as CmsField,
            {
              name: 'visivel',
              label: 'Mostrar para o hóspede',
              widget: 'boolean',
              default: true,
            },
          ],
        },
      ],
    } as CmsField,
  ];
}

export function camposIdentidadeVisual(): CmsField[] {
  return [
    {
      name: 'cores',
      label: 'Cores',
      widget: 'paleta',
      hint: 'Principal: títulos e, se não escolher outra, botões e etiquetas Novo/Festivo. Destaque: demais etiquetas. Em "Botões, etiquetas e cabeçalho" dá para escolher cor e texto de cada um. Contraste abaixo do mínimo mostra ⚠, mas dá para publicar. As cores de cada seção (ex.: MIX 24) ficam em Catálogo → Seções.',
    } as CmsField,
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
          ...limiteUpload(LIMITES.fonteBytes),
        } as CmsField,
        {
          name: 'textos',
          label: 'Fonte dos textos',
          widget: 'fonte',
          ...limiteUpload(LIMITES.fonteBytes),
        } as CmsField,
      ],
    } as CmsField,
  ];
}

function campoContato(
  nome: string,
  rotulo: string,
  padrao: RegExp,
  mensagem: string,
  dica: string,
): CmsField {
  return {
    name: nome,
    label: rotulo,
    widget: 'string',
    required: false,
    pattern: [padrao, mensagem],
    hint: dica,
  } as CmsField;
}

export function camposTextosContatos(): CmsField[] {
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
    } as CmsField,
    {
      name: 'urlPublica',
      label: 'Endereço da página',
      widget: 'string',
      required: true,
      pattern: [PADROES.urlHttps, MENSAGENS.urlHttps],
      hint: 'É o endereço que vai no QR code. Só mude quando o subdomínio definitivo estiver pronto.',
    } as CmsField,
    {
      name: 'enderecoDefinitivo',
      label: 'Endereço definitivo',
      widget: 'boolean',
      default: false,
      required: false,
      hint: 'Desligado = endereço provisório: o gerador de QR code avisa que os QR codes impressos podem precisar ser trocados.',
    } as CmsField,
  ];
}

export function colecoes(): CmsCollection[] {
  return [
    {
      name: 'catalogo',
      label: 'Catálogo',
      description: 'Seções, selos, categorias e itens do frigobar, com preços, fotos e etiquetas.',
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
      description:
        'Cores e fontes da página. O contraste é conferido e avisado, sem impedir publicar. Cores das seções (ex.: MIX 24): em Catálogo → Seções.',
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
      description:
        'Nome do hotel, logotipo, boas-vindas, informações, rodapé, contatos e endereço da página. ' +
        'Para gerar o QR code de impressão, use o botão "Gerar QR code" no canto da tela.',
      format: 'json',
      editor: { preview: true },
      files: [
        {
          name: 'textos-contatos',
          label: 'Textos, logotipo e contatos',
          file: 'content/site.json',
          fields: camposTextosContatos(),
        },
      ],
    },
  ];
}

export function criarConfig({ local, urlAuth }: OpcoesConfig): CmsConfig {
  const config: CmsConfig = {
    load_config_file: false,
    locale: 'pt',
    backend: {
      name: 'github',
      repo: REPOSITORIO,
      branch: 'main',
      ...(urlAuth ? { base_url: urlAuth, auth_endpoint: 'auth' } : {}),
    },
    media_folder: 'public/uploads',
    public_folder: 'uploads',
    collections: colecoes(),
  };

  if (local) {
    // decap-server não reproduz rascunhos/Pull Requests: salvar grava direto em content/.
    // VITE_CMS_PORTA_LOCAL: porta do decap-server quando a 8081 está ocupada (ex.: Expo).
    const porta = import.meta.env.VITE_CMS_PORTA_LOCAL;
    config.local_backend = porta ? { url: `http://localhost:${porta}/api/v1` } : true;
    config.publish_mode = 'simple';
  } else {
    config.publish_mode = 'editorial_workflow';
  }

  return config;
}
