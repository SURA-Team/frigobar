/**
 * Rótulos dos textos da página no painel (feature 007). Usados pelos campos de Textos
 * (`config.ts`) e pelas mensagens de erro da pré-visualização (`mesclarConteudo.ts`).
 */
import type { CampoTexto } from '../content/textosPadrao';

/**
 * Grupo e rótulo de cada texto da página no painel (coluna "Grupo no painel" da data-model). O
 * grupo vai na frente do rótulo: no JSON os textos ficam todos no mesmo nível.
 */
export const ROTULOS_TEXTOS: Record<CampoTexto, readonly [grupo: string, rotulo: string]> = {
  rotuloBusca: ['Busca', 'Nome do campo de busca (lido por leitores de tela)'],
  dicaBusca: ['Busca', 'Texto de exemplo dentro do campo de busca'],
  limparBusca: ['Busca', 'Botão de limpar a busca (lido por leitores de tela)'],
  verTodas: ['Busca', 'Botão para sair da busca sem resultado'],
  contagemUm: ['Busca', 'Resultado com 1 item'],
  contagemVarios: ['Busca', 'Resultado com 2 ou mais itens'],
  semResultado: ['Busca', 'Busca sem resultado'],
  rotuloCategorias: ['Barra de categorias', 'Nome da barra (lido por leitores de tela)'],
  catalogoVazio: ['Catálogo', 'Catálogo sem nenhum item'],
  quantidadeUm: ['Catálogo', 'Quantidade ao lado da categoria: 1 item'],
  quantidadeVarios: ['Catálogo', 'Quantidade ao lado da categoria: 2 ou mais itens'],
  verTodos: ['Catálogo', 'Botão para ver todos os itens da categoria'],
  verTodosAcessivel: ['Catálogo', 'Botão para ver todos os itens (lido por leitores de tela)'],
  precoCortesia: ['Catálogo', 'Preço zero'],
  rotuloEtiquetas: ['Detalhe do item', 'Nome da lista de etiquetas (lido por leitores de tela)'],
  rotuloDisponibilidade: ['Detalhe do item', 'Título da caixa de disponibilidade'],
  tituloAviso: ['Detalhe do item', 'Título do aviso de pagamento'],
  fechar: ['Detalhe do item', 'Botão de fechar (lido por leitores de tela)'],
  tituloInformacoes: ['Informações', 'Título das informações gerais'],
  tituloContatos: ['Contatos', 'Título dos contatos'],
  botaoWhatsapp: ['Contatos', 'Botão do WhatsApp'],
  botaoTelefone: ['Contatos', 'Botão de ligar'],
  botaoEmail: ['Contatos', 'Botão de e-mail'],
  textoRamal: ['Contatos', 'Texto do ramal'],
};
