/**
 * Campo de fonte: escolhe uma fonte da lista padrão (com amostra na própria fonte) ou envia um
 * arquivo de fonte própria (FR-017a). Desde a feature 007 o envio usa o `pickFile` do Sveltia
 * (a biblioteca de mídia do Decap filtrava imagens: era por isso que a fonte da marca não
 * entrava). Formato e tamanho são conferidos na hora, com a mensagem em português.
 */
import { Component } from 'react';
import { LIMITES, MENSAGENS, PADROES, PREFIXO_UPLOADS } from '../../content/schema';
import {
  carregarFontePadrao,
  FONTE_PADRAO_IDS,
  FONTES_PADRAO,
  pilhaFontePadrao,
  registrarFontePropria,
} from '../../theme/fonts';
import { erroCms, estilos, paraObjeto, type ArquivoEscolhido, type PropsWidget } from './comum';
import { validarFonte, type ValorFonte } from './validacao';

export const AMOSTRA_FONTE = 'Água, café e pão de queijo — R$ 12,50';
export const FORMATOS_FONTE = '.woff2,.woff,.ttf,.otf';

function formatarMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/** Caminho gravado no conteúdo: `/uploads/...` vira `uploads/...` (o blob temporário fica). */
function caminhoGravado(valor: string): string {
  return valor.startsWith(`/${PREFIXO_UPLOADS}`) ? valor.slice(1) : valor;
}

/**
 * Confere o arquivo escolhido: formato pelo nome (do arquivo enviado ou do caminho) e tamanho.
 * Retorna a mensagem de erro em português ou `null`.
 */
export function conferirArquivoFonte(escolhido: ArquivoEscolhido): string | null {
  const nome = escolhido.file instanceof File ? escolhido.file.name : escolhido.value;
  if (!PADROES.fonte.test(nome)) return MENSAGENS.fonte;
  const tamanho = escolhido.file?.size;
  if (tamanho !== undefined && tamanho > LIMITES.fonteBytes) {
    return `O arquivo tem ${formatarMB(tamanho)}; o limite é 2 MB. Use a versão WOFF2, que é menor.`;
  }
  return null;
}

interface EstadoFonte {
  erroEnvio?: string;
  /** Tamanho do arquivo enviado nesta sessão (antes de publicar). */
  tamanho?: number;
  /** Blob do arquivo enviado, para a amostra aparecer na fonte antes de publicar. */
  urlAmostra?: string;
}

let contador = 0;

export class FontControl extends Component<PropsWidget, EstadoFonte> {
  private readonly controlID = `fonte-${++contador}`;
  state: EstadoFonte = {};

  componentDidMount() {
    // Carrega as 8 fontes padrão no painel para a amostra aparecer na fonte certa.
    FONTE_PADRAO_IDS.forEach((id) => void carregarFontePadrao(id));
  }

  componentWillUnmount() {
    if (this.state.urlAmostra) URL.revokeObjectURL(this.state.urlAmostra);
  }

  private valor(): ValorFonte {
    return paraObjeto<ValorFonte>(this.props.value);
  }

  /** Chamado pelo painel ao salvar. */
  isValid = () => {
    const erro = validarFonte(this.valor(), this.state.tamanho);
    return erro ? erroCms(erro) : true;
  };

  private alterar(parcial: Partial<ValorFonte>) {
    const atual = this.valor();
    const proximo = { ...atual, ...parcial };
    // Mantém só os campos da origem escolhida (o schema é estrito).
    const limpo =
      proximo.origem === 'propria'
        ? { origem: 'propria', nome: proximo.nome ?? '', arquivo: proximo.arquivo ?? '' }
        : { origem: 'padrao', padrao: proximo.padrao ?? 'inter' };
    this.props.onChange(limpo);
  }

  private enviar = async () => {
    const resposta = await this.props.pickFile?.({
      kind: 'file',
      accept: FORMATOS_FONTE,
      allowURL: false,
    });
    const escolhido = Array.isArray(resposta) ? resposta[0] : resposta;
    if (!escolhido) return;
    const erro = conferirArquivoFonte(escolhido);
    if (erro) {
      this.setState({ erroEnvio: erro });
      return;
    }
    if (this.state.urlAmostra) URL.revokeObjectURL(this.state.urlAmostra);
    const urlAmostra = escolhido.file ? URL.createObjectURL(escolhido.file) : undefined;
    this.setState({ erroEnvio: undefined, tamanho: escolhido.file?.size, urlAmostra });
    this.alterar({ origem: 'propria', arquivo: caminhoGravado(escolhido.value) });
  };

  /** Amostra na fonte própria: registra a fonte no painel com o arquivo enviado ou publicado. */
  private familiaAmostra(valor: ValorFonte): string | undefined {
    const nome = valor.nome?.trim();
    if (!nome || !valor.arquivo) return undefined;
    return registrarFontePropria({ nome, arquivo: valor.arquivo }, document, this.state.urlAmostra);
  }

  render() {
    const valor = this.valor();
    const origem = valor.origem ?? 'padrao';
    const base = this.props.forID ?? this.controlID;

    return (
      <div style={estilos.caixa} id={this.props.forID}>
        <div role="radiogroup" aria-label="Origem da fonte" style={estilos.linha}>
          {(
            [
              ['padrao', 'Fonte da lista'],
              ['propria', 'Fonte própria (arquivo da marca)'],
            ] as const
          ).map(([id, rotulo]) => (
            <label key={id} style={{ ...estilos.linha, fontSize: 14 }}>
              <input
                type="radio"
                name={`${base}-origem`}
                checked={origem === id}
                onChange={() => this.alterar({ origem: id })}
              />
              {rotulo}
            </label>
          ))}
        </div>

        {origem === 'padrao' ? (
          <div
            role="radiogroup"
            aria-label="Fontes disponíveis"
            style={{ display: 'grid', gap: 6 }}
          >
            {FONTE_PADRAO_IDS.map((id) => (
              <label
                key={id}
                style={{
                  display: 'grid',
                  gap: 2,
                  padding: '8px 10px',
                  border: `2px solid ${valor.padrao === id ? '#3a69c7' : '#dfdfe3'}`,
                  borderRadius: 6,
                  cursor: 'pointer',
                }}
              >
                <span style={estilos.linha}>
                  <input
                    type="radio"
                    name={`${base}-padrao`}
                    checked={valor.padrao === id}
                    onChange={() => this.alterar({ origem: 'padrao', padrao: id })}
                  />
                  <strong style={{ fontSize: 13 }}>{FONTES_PADRAO[id].nome}</strong>
                </span>
                <span style={{ fontFamily: pilhaFontePadrao(id), fontSize: 18 }}>
                  {AMOSTRA_FONTE}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            <label style={estilos.linha}>
              <span style={estilos.rotulo}>Nome da fonte</span>
              <input
                type="text"
                value={valor.nome ?? ''}
                maxLength={60}
                onChange={(e) => this.alterar({ nome: e.target.value })}
                style={{ ...estilos.input, flex: 1 }}
              />
            </label>
            <div style={estilos.linha}>
              <span style={estilos.rotulo}>Arquivo</span>
              <code style={{ fontSize: 13 }}>
                {!valor.arquivo
                  ? 'nenhum arquivo enviado'
                  : valor.arquivo.startsWith('blob:')
                    ? 'arquivo novo (vai junto ao salvar)'
                    : valor.arquivo}
              </code>
              <button type="button" onClick={() => void this.enviar()} style={estilos.input}>
                {valor.arquivo ? 'Trocar arquivo da fonte' : 'Enviar arquivo da fonte'}
              </button>
            </div>
            {this.state.erroEnvio && (
              <p role="alert" style={{ ...estilos.dica, color: '#a3271f', fontWeight: 600 }}>
                {this.state.erroEnvio}
              </p>
            )}
            {this.familiaAmostra(valor) && (
              <p
                data-amostra-propria=""
                style={{ fontFamily: this.familiaAmostra(valor), fontSize: 18, margin: 0 }}
              >
                {AMOSTRA_FONTE}
              </p>
            )}
            <p style={estilos.dica}>
              WOFF2, WOFF, TTF ou OTF, até 2 MB. Confira na pré-visualização se acentos (á, ç, ã, ê)
              aparecem corretamente antes de publicar. Se a fonte não carregar no celular do
              hóspede, a página usa automaticamente uma fonte padrão legível.
            </p>
          </div>
        )}
      </div>
    );
  }
}
