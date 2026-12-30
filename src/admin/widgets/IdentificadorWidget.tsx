/**
 * Identificador do selo (research R2 da feature 002): gerado automaticamente quando o campo está
 * vazio e nunca alterado depois. É o que liga o selo aos itens, mesmo se o nome ou a imagem do
 * selo mudarem.
 */
import { Component } from 'react';
import { MENSAGENS, PADROES } from '../../content/schema';
import { erroCms, estilos, type PropsWidget } from './comum';

const ALFABETO = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** Id de 8 caracteres `[a-z0-9]`. */
export function gerarIdSelo(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join('');
}

export class IdentificadorControl extends Component<PropsWidget> {
  private garantirId() {
    const valor = this.props.value;
    if (typeof valor !== 'string' || valor === '') this.props.onChange(gerarIdSelo());
  }

  componentDidMount() {
    this.garantirId();
  }

  componentDidUpdate() {
    // Se o valor voltar vazio (ex.: selo recriado), gera de novo para não salvar sem id.
    this.garantirId();
  }

  isValid = () => {
    const valor = this.props.value;
    if (typeof valor !== 'string' || valor === '') return true; // será gerado em seguida
    return PADROES.idSelo.test(valor) ? true : erroCms(MENSAGENS.idSelo);
  };

  render() {
    const valor = typeof this.props.value === 'string' ? this.props.value : '';
    return (
      <div id={this.props.forID} style={{ ...estilos.caixa, gap: 4 }}>
        <code style={{ fontSize: 13 }}>{valor || 'gerando…'}</code>
        <p style={estilos.dica}>Gerado automaticamente; não muda quando o nome muda.</p>
      </div>
    );
  }
}
