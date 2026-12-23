/**
 * Escolha do selo do item (research R3 da feature 002): lista os selos do **rascunho aberto**
 * (prop `entry`), não só os publicados, para o administrador cadastrar e aplicar no mesmo
 * rascunho. Grava o `id` do selo, ou `""` para "Nenhum". A escolha é única: no máximo um selo.
 *
 * Desde a feature 005 o mesmo controle escolhe a seção da categoria (widget `secao`): a opção
 * de campo `lista: secoes` troca a lista lida do rascunho e os textos.
 */
import { Component, type KeyboardEvent } from 'react';
import { estilos, lerDoRascunho, type PropsWidget } from './comum';

export interface OpcaoSelo {
  id: string;
  nome: string;
  imagem?: string;
}

export const TEXTO_SELO_REMOVIDO = 'Selo removido — escolha outro ou Nenhum.';
export const TEXTO_SEM_SELOS = 'Cadastre um selo em "Selos", no topo do catálogo.';
export const TEXTO_SECAO_REMOVIDA = 'Seção removida — escolha outra ou Nenhuma.';
export const TEXTO_SEM_SECOES = 'Cadastre uma seção em "Seções", no topo do catálogo.';

export type ListaReferencia = 'selos' | 'secoes';

const TEXTOS: Record<
  ListaReferencia,
  { nenhum: string; removido: string; vazio: string; semNome: string; rotulo: string }
> = {
  selos: {
    nenhum: 'Nenhum',
    removido: TEXTO_SELO_REMOVIDO,
    vazio: TEXTO_SEM_SELOS,
    semNome: '(selo sem nome)',
    rotulo: 'Selo do item',
  },
  secoes: {
    nenhum: 'Nenhuma',
    removido: TEXTO_SECAO_REMOVIDA,
    vazio: TEXTO_SEM_SECOES,
    semNome: '(seção sem nome)',
    rotulo: 'Seção da categoria',
  },
};

/** Opções do rascunho com `id` (as incompletas sem id ainda não podem ser escolhidas). */
export function opcoesDoRascunho(entry: PropsWidget['entry'], qual: ListaReferencia): OpcaoSelo[] {
  const itens = lerDoRascunho(entry, ['data', qual]);
  if (!Array.isArray(itens)) return [];
  return itens.flatMap((s: unknown) => {
    if (!s || typeof s !== 'object') return [];
    const { id, nome, imagem, logo } = s as Record<string, unknown>;
    if (typeof id !== 'string' || id === '') return [];
    const figura = qual === 'selos' ? imagem : logo;
    return [
      {
        id,
        nome: typeof nome === 'string' && nome.trim() ? nome.trim() : TEXTOS[qual].semNome,
        // Logotipo da seção costuma ser branco (faixa colorida): não serve de miniatura.
        imagem: qual === 'selos' && typeof figura === 'string' && figura ? figura : undefined,
      },
    ];
  });
}

/** Selos do rascunho com `id` (os incompletos sem id ainda não podem ser escolhidos). */
export function selosDoRascunho(entry: PropsWidget['entry']): OpcaoSelo[] {
  return opcoesDoRascunho(entry, 'selos');
}

function urlMiniatura(getAsset: PropsWidget['getAsset'], imagem: string): string {
  try {
    const asset = getAsset?.(imagem) as { url?: string; toString(): string } | null | undefined;
    const url = asset?.url ?? asset?.toString();
    if (url && url !== '[object Object]') return url;
  } catch {
    // Sem o arquivo no painel: usa o caminho publicado.
  }
  return `${import.meta.env.BASE_URL}${imagem}`;
}

/**
 * O Sveltia passa o rascunho atualizado (`entry`) a cada mudança: a lista reflete selos e seções
 * cadastrados mais acima no mesmo rascunho, sem verificação periódica (que o Decap exigia).
 */
export class SeloControl extends Component<PropsWidget> {
  private lista(): ListaReferencia {
    return this.props.field?.get('lista') === 'secoes' ? 'secoes' : 'selos';
  }

  private valor(): string {
    return typeof this.props.value === 'string' ? this.props.value : '';
  }

  private aoTeclar = (e: KeyboardEvent<HTMLDivElement>, ids: string[]) => {
    const deslocamento = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!deslocamento) return;
    e.preventDefault();
    const atual = ids.indexOf(this.valor());
    const i = atual === -1 ? 0 : atual;
    const proximo = ids[(i + deslocamento + ids.length) % ids.length]!;
    this.props.onChange(proximo);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-selo="${proximo}"]`)?.focus();
  };

  render() {
    const qual = this.lista();
    const textos = TEXTOS[qual];
    const selos = opcoesDoRascunho(this.props.entry, qual);
    const valor = this.valor();
    const orfao = valor !== '' && !selos.some((s) => s.id === valor);
    const opcoes: OpcaoSelo[] = [{ id: '', nome: textos.nenhum }, ...selos];
    const ids = opcoes.map((o) => o.id);
    // Com selo órfão nenhuma opção fica marcada; o foco de teclado começa em "Nenhum".
    const focavel = orfao ? '' : valor;

    return (
      <div style={estilos.caixa}>
        {orfao && (
          <p role="alert" style={{ ...estilos.dica, color: '#a3271f', fontWeight: 600 }}>
            {textos.removido}
          </p>
        )}
        <div
          id={this.props.forID}
          role="radiogroup"
          aria-label={textos.rotulo}
          onKeyDown={(e) => this.aoTeclar(e, ids)}
          style={{ ...estilos.linha, gap: 6 }}
        >
          {opcoes.map((opcao) => {
            const selecionado = !orfao && opcao.id === valor;
            return (
              <button
                key={opcao.id || 'nenhum'}
                type="button"
                role="radio"
                aria-checked={selecionado}
                data-selo={opcao.id}
                tabIndex={opcao.id === focavel ? 0 : -1}
                onClick={() => this.props.onChange(opcao.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 10px',
                  border: `2px solid ${selecionado ? '#3a69c7' : '#dfdfe3'}`,
                  borderRadius: 6,
                  background: selecionado ? '#eef3fc' : '#fff',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                {opcao.imagem && (
                  <img
                    src={urlMiniatura(this.props.getAsset, opcao.imagem)}
                    alt=""
                    style={{ height: 24, width: 'auto', maxWidth: 96, objectFit: 'contain' }}
                  />
                )}
                {opcao.nome}
              </button>
            );
          })}
        </div>
        {selos.length === 0 && <p style={estilos.dica}>{textos.vazio}</p>}
      </div>
    );
  }
}
