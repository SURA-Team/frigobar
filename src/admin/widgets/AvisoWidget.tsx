/**
 * Aviso de pagamento do item ou da seção (feature 007, FR-018 a FR-021). Três escolhas:
 *
 * - sem aviso próprio (`""`): o item usa o aviso da seção; na seção, nenhum aviso;
 * - aviso-padrão (`{ padrao: id }`), da lista "Avisos de pagamento" do **rascunho aberto**;
 * - texto próprio (`{ titulo?, texto }`).
 *
 * O modo sai só do valor: escolher "Aviso-padrão" grava `{ padrao: "" }` e "Texto próprio" grava
 * `{ texto: "" }`, e o `isValid` pede a escolha ou o texto antes de salvar. Na seção, o texto
 * puro de antes da 007 é lido como texto próprio.
 */
import { Component } from 'react';
import { erroCms, estilos, lerDoRascunho, paraObjeto, type PropsWidget } from './comum';

export const LIMITE_TITULO_AVISO = 40;
export const LIMITE_TEXTO_AVISO = 300;
export const TEXTO_AVISO_EXCLUIDO = '(aviso-padrão excluído)';
export const TEXTO_SEM_AVISOS = 'Cadastre um aviso em "Avisos de pagamento", no topo do catálogo.';

export type ModoAviso = 'nenhum' | 'padrao' | 'proprio';

export interface OpcaoAviso {
  id: string;
  nome: string;
  texto: string;
}

interface ValorAviso {
  padrao?: string;
  titulo?: string;
  texto?: string;
}

/** Avisos-padrão do rascunho com `id` (os incompletos sem id ainda não podem ser escolhidos). */
export function avisosDoRascunho(entry: PropsWidget['entry']): OpcaoAviso[] {
  const avisos = lerDoRascunho(entry, ['data', 'avisos']);
  if (!Array.isArray(avisos)) return [];
  return avisos.flatMap((a: unknown) => {
    if (!a || typeof a !== 'object') return [];
    const { id, nome, texto } = a as Record<string, unknown>;
    if (typeof id !== 'string' || id === '') return [];
    return [
      {
        id,
        nome: typeof nome === 'string' && nome.trim() ? nome.trim() : '(aviso sem nome)',
        texto: typeof texto === 'string' ? texto.trim() : '',
      },
    ];
  });
}

/** Lê o valor gravado (objeto, Immutable Map, texto antigo ou vazio). */
export function lerAviso(valor: unknown): { modo: ModoAviso; aviso: ValorAviso } {
  if (typeof valor === 'string') {
    return valor.trim()
      ? { modo: 'proprio', aviso: { texto: valor } }
      : { modo: 'nenhum', aviso: {} };
  }
  const aviso = paraObjeto<ValorAviso>(valor);
  if (typeof aviso.padrao === 'string') return { modo: 'padrao', aviso };
  if (typeof aviso.texto === 'string' || typeof aviso.titulo === 'string') {
    return { modo: 'proprio', aviso };
  }
  return { modo: 'nenhum', aviso: {} };
}

/** Mensagem de erro do valor, ou `null` se pode salvar. Aviso-padrão órfão não bloqueia. */
export function validarAviso(valor: unknown): string | null {
  const { modo, aviso } = lerAviso(valor);
  if (modo === 'padrao' && !aviso.padrao) return 'Escolha um aviso-padrão.';
  if (modo === 'proprio') {
    const texto = aviso.texto?.trim() ?? '';
    if (!texto) return 'Escreva o texto do aviso.';
    if (texto.length > LIMITE_TEXTO_AVISO) {
      return `O texto do aviso deve ter até ${LIMITE_TEXTO_AVISO} caracteres.`;
    }
    if ((aviso.titulo?.trim().length ?? 0) > LIMITE_TITULO_AVISO) {
      return `O título do aviso deve ter até ${LIMITE_TITULO_AVISO} caracteres.`;
    }
  }
  return null;
}

function trecho(texto: string, limite = 60): string {
  return texto.length > limite ? `${texto.slice(0, limite - 1).trimEnd()}…` : texto;
}

export class AvisoControl extends Component<PropsWidget> {
  isValid = () => {
    const erro = validarAviso(this.props.value);
    return erro ? erroCms(erro) : true;
  };

  private daSecao(): boolean {
    return this.props.field?.get('nivel') === 'secao';
  }

  private escolherModo(modo: ModoAviso) {
    const { aviso } = lerAviso(this.props.value);
    if (modo === 'nenhum') this.props.onChange('');
    else if (modo === 'padrao') this.props.onChange({ padrao: aviso.padrao ?? '' });
    else {
      this.props.onChange({
        ...(aviso.titulo ? { titulo: aviso.titulo } : {}),
        texto: aviso.texto ?? '',
      });
    }
  }

  private alterarProprio(parcial: Pick<ValorAviso, 'titulo' | 'texto'>) {
    const { aviso } = lerAviso(this.props.value);
    const proximo = { titulo: aviso.titulo ?? '', texto: aviso.texto ?? '', ...parcial };
    // Título vazio sai do arquivo; o texto fica (vazio = o painel pede o texto).
    this.props.onChange(proximo.titulo ? proximo : { texto: proximo.texto });
  }

  render() {
    const secao = this.daSecao();
    const { modo, aviso } = lerAviso(this.props.value);
    const avisos = avisosDoRascunho(this.props.entry);
    const escolhido = avisos.find((a) => a.id === aviso.padrao);
    const orfao = modo === 'padrao' && !!aviso.padrao && !escolhido;
    const nome = this.props.forID ?? 'aviso';
    const modos: { modo: ModoAviso; rotulo: string }[] = [
      { modo: 'nenhum', rotulo: secao ? 'Sem aviso' : 'Usar o aviso da seção' },
      { modo: 'padrao', rotulo: 'Aviso-padrão' },
      { modo: 'proprio', rotulo: 'Texto próprio' },
    ];

    return (
      <div style={estilos.caixa}>
        <div
          id={this.props.forID}
          role="radiogroup"
          aria-label="Aviso de pagamento"
          style={{ ...estilos.linha, gap: 16 }}
        >
          {modos.map((m) => (
            <label key={m.modo} style={{ ...estilos.linha, gap: 6, fontSize: 14 }}>
              <input
                type="radio"
                name={`${nome}-modo`}
                checked={modo === m.modo}
                onChange={() => this.escolherModo(m.modo)}
              />
              {m.rotulo}
            </label>
          ))}
        </div>

        {modo === 'nenhum' && (
          <p style={estilos.dica}>
            {secao
              ? 'Os itens desta seção não mostram aviso de pagamento, a não ser que o item tenha o seu.'
              : 'O detalhe do item mostra o aviso da seção da categoria (se houver).'}
          </p>
        )}

        {modo === 'padrao' && (
          <>
            {avisos.length === 0 && !orfao ? (
              <p style={estilos.dica}>{TEXTO_SEM_AVISOS}</p>
            ) : (
              <label
                style={{
                  ...estilos.linha,
                  alignItems: 'flex-start',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <span style={estilos.rotulo}>Aviso</span>
                <select
                  value={aviso.padrao ?? ''}
                  onChange={(e) => this.props.onChange({ padrao: e.target.value })}
                  style={{ ...estilos.input, width: '100%' }}
                >
                  <option value="">Escolha um aviso…</option>
                  {orfao && <option value={aviso.padrao}>{TEXTO_AVISO_EXCLUIDO}</option>}
                  {avisos.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome}
                      {a.texto ? ` — ${trecho(a.texto)}` : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {orfao && (
              <p role="alert" style={{ ...estilos.dica, color: '#a3271f', fontWeight: 600 }}>
                {`Este aviso-padrão foi excluído. Enquanto isso, ${
                  secao ? 'a seção fica sem aviso' : 'vale o aviso da seção'
                }. Escolha outro.`}
              </p>
            )}
            {escolhido && (
              <p style={{ ...estilos.dica, whiteSpace: 'pre-line' }}>{escolhido.texto}</p>
            )}
          </>
        )}

        {modo === 'proprio' && (
          <>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={estilos.rotulo}>Título (opcional)</span>
              <input
                type="text"
                value={aviso.titulo ?? ''}
                maxLength={LIMITE_TITULO_AVISO}
                onChange={(e) => this.alterarProprio({ titulo: e.target.value })}
                style={estilos.input}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={estilos.rotulo}>Texto</span>
              <textarea
                value={aviso.texto ?? ''}
                maxLength={LIMITE_TEXTO_AVISO}
                rows={3}
                required
                onChange={(e) => this.alterarProprio({ texto: e.target.value })}
                style={{ ...estilos.input, resize: 'vertical' }}
              />
            </label>
            <p style={estilos.dica}>
              {`${(aviso.texto ?? '').length} / ${LIMITE_TEXTO_AVISO}. Ex.: Valor pago na recepção e cobrado no check-out.`}
            </p>
          </>
        )}
      </div>
    );
  }
}
