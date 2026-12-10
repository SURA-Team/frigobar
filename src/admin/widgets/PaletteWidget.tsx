/**
 * Widget de paleta: as 5 cores do tema e, desde a feature 006, as cores de botões, etiquetas e
 * cabeçalho, com amostras e verificação de contraste WCAG. Contraste baixo só **avisa**: o
 * administrador pode salvar e publicar (constituição v2.0.0, Princípio V). Só formato inválido
 * impede salvar.
 */
import { Component, type ReactNode } from 'react';
import type { Cores } from '../../content/schema';
import { PADROES } from '../../content/schema';
import {
  INTENSIDADE_VEU_PADRAO,
  resolverCoresTema,
  verificarContrasteTema,
} from '../../theme/contrast';
import { erroDecap, estilos, paraObjeto, type PropsWidget } from './comum';

export const CHAVES_COR = ['principal', 'secundaria', 'fundo', 'texto', 'destaque'] as const;
type ChaveBase = (typeof CHAVES_COR)[number];

/** Cores opcionais (feature 006): vazias usam a cor de antes ou o texto automático. */
export const CHAVES_OPCIONAIS = [
  'botao',
  'textoBotao',
  'etiqueta',
  'textoEtiqueta',
  'etiquetaEspecial',
  'textoEtiquetaEspecial',
  'veu',
  'textoCabecalho',
] as const;
type ChaveOpcional = (typeof CHAVES_OPCIONAIS)[number];

const ROTULOS: Record<ChaveBase, string> = {
  principal: 'Principal',
  secundaria: 'Secundária',
  fundo: 'Fundo',
  texto: 'Texto',
  destaque: 'Destaque',
};

/** Rótulo e o que o campo vazio significa. */
const OPCIONAIS: Record<ChaveOpcional, { rotulo: string; vazio: string; texto: boolean }> = {
  botao: { rotulo: 'Cor dos botões', vazio: 'Igual à principal', texto: false },
  textoBotao: { rotulo: 'Texto dos botões', vazio: 'Automático', texto: true },
  etiqueta: { rotulo: 'Cor das etiquetas', vazio: 'Igual ao destaque', texto: false },
  textoEtiqueta: { rotulo: 'Texto das etiquetas', vazio: 'Automático', texto: true },
  etiquetaEspecial: {
    rotulo: 'Cor de "Novo" e "Festivo"',
    vazio: 'Igual à principal',
    texto: false,
  },
  textoEtiquetaEspecial: {
    rotulo: 'Texto de "Novo" e "Festivo"',
    vazio: 'Automático',
    texto: true,
  },
  veu: { rotulo: 'Cor do véu sobre a foto', vazio: 'Igual à principal', texto: false },
  textoCabecalho: { rotulo: 'Texto do cabeçalho', vazio: 'Automático', texto: true },
};

const GRUPOS: Array<{ titulo: string; chaves: ChaveOpcional[] }> = [
  { titulo: 'Botões', chaves: ['botao', 'textoBotao'] },
  { titulo: 'Etiquetas', chaves: ['etiqueta', 'textoEtiqueta'] },
  { titulo: 'Etiquetas "Novo" e "Festivo"', chaves: ['etiquetaEspecial', 'textoEtiquetaEspecial'] },
  { titulo: 'Cabeçalho', chaves: ['veu', 'textoCabecalho'] },
];

const PADRAO: Cores = {
  principal: '#1F3A5F',
  secundaria: '#C8A96A',
  fundo: '#FFFFFF',
  texto: '#1A1A1A',
  destaque: '#C8A96A',
};

function formatarRazao(razao: number): string {
  return `${razao.toFixed(2).replace('.', ',')}:1`;
}

const ehCor = (v: unknown): v is string => typeof v === 'string' && PADROES.corHex.test(v);
const vazio = (v: unknown) => v === undefined || v === null || v === '';

function intensidadeValida(v: unknown): boolean {
  if (vazio(v)) return true;
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 100;
}

type Valor = Partial<Record<keyof Cores, unknown>>;

export class PaletteControl extends Component<PropsWidget> {
  private valor(): Valor {
    return { ...PADRAO, ...paraObjeto<Valor>(this.props.value) };
  }

  /** Cores prontas para calcular contraste, ou null se algum formato estiver errado. */
  private coresValidas(): Cores | null {
    const v = this.valor();
    if (!CHAVES_COR.every((k) => ehCor(v[k]))) return null;
    if (!CHAVES_OPCIONAIS.every((k) => vazio(v[k]) || ehCor(v[k]))) return null;
    if (!intensidadeValida(v.intensidadeVeu)) return null;
    const cores: Record<string, unknown> = {};
    for (const [k, valor] of Object.entries(v)) {
      if (!vazio(valor)) cores[k] = k === 'intensidadeVeu' ? Number(valor) : valor;
    }
    return cores as unknown as Cores;
  }

  /** Chamado pelo Decap ao salvar: só formato inválido impede (contraste é aviso). */
  isValid = () => {
    if (this.coresValidas()) return true;
    const v = this.valor();
    if (!intensidadeValida(v.intensidadeVeu)) {
      return erroDecap('A intensidade do véu deve ser um número inteiro de 0 a 100.');
    }
    return erroDecap('Use cores no formato #RRGGBB, ex.: #1F3A5F.');
  };

  private alterar(chave: keyof Cores, valor: string | number | undefined) {
    const novo: Valor = { ...this.valor() };
    if (valor === undefined || valor === '') delete novo[chave];
    else novo[chave] = typeof valor === 'string' ? valor.trim().toUpperCase() : valor;
    this.props.onChange(novo);
  }

  private campoCor(
    id: string,
    rotulo: string,
    valor: unknown,
    aoMudar: (v: string) => void,
    rotuloDoCodigo?: string,
  ) {
    const ok = ehCor(valor);
    return (
      <>
        <input
          type="color"
          aria-label={`Escolher cor ${rotulo}`}
          value={ok ? valor.toLowerCase() : '#000000'}
          onChange={(e) => aoMudar(e.target.value)}
          style={{ width: 44, height: 32, padding: 0, border: 'none', background: 'none' }}
        />
        <input
          id={id}
          type="text"
          value={typeof valor === 'string' ? valor : ''}
          maxLength={7}
          aria-label={rotuloDoCodigo}
          aria-invalid={!ok}
          onChange={(e) => aoMudar(e.target.value)}
          style={{ ...estilos.input, width: 100, borderColor: ok ? '#c8ccd0' : '#b42318' }}
        />
      </>
    );
  }

  private linhaOpcional(chave: ChaveOpcional, valor: unknown, sugestao: string): ReactNode {
    const { rotulo, vazio: rotuloVazio } = OPCIONAIS[chave];
    const id = `${this.props.forID ?? 'paleta'}-${chave}`;
    const personalizado = !vazio(valor);
    return (
      <div key={chave} style={estilos.linha}>
        <label htmlFor={`${id}-modo`} style={estilos.rotulo}>
          {rotulo}
        </label>
        <select
          id={`${id}-modo`}
          value={personalizado ? 'cor' : 'padrao'}
          onChange={(e) => this.alterar(chave, e.target.value === 'cor' ? sugestao : undefined)}
          style={estilos.input}
        >
          <option value="padrao">{rotuloVazio}</option>
          <option value="cor">Escolher cor</option>
        </select>
        {personalizado &&
          this.campoCor(
            id,
            rotulo,
            valor,
            (v) => this.alterar(chave, v === '' ? '#' : v),
            `${rotulo}: código da cor`,
          )}
      </div>
    );
  }

  render() {
    const valor = this.valor();
    const validas = this.coresValidas();
    const resolvidas = validas ? resolverCoresTema(validas) : null;
    const verificacoes = validas ? verificarContrasteTema(validas) : [];
    const idIntensidade = `${this.props.forID ?? 'paleta'}-intensidadeVeu`;
    const intensidade = vazio(valor.intensidadeVeu)
      ? INTENSIDADE_VEU_PADRAO
      : Number(valor.intensidadeVeu);

    return (
      <div style={estilos.caixa} id={this.props.forID}>
        <strong style={{ fontSize: 14 }}>Cores principais</strong>
        {CHAVES_COR.map((chave) => {
          const id = `${this.props.forID ?? 'paleta'}-${chave}`;
          return (
            <div key={chave} style={estilos.linha}>
              <label htmlFor={id} style={estilos.rotulo}>
                {ROTULOS[chave]}
              </label>
              {this.campoCor(id, ROTULOS[chave], valor[chave], (v) => this.alterar(chave, v))}
            </div>
          );
        })}

        <strong style={{ fontSize: 14 }}>Botões, etiquetas e cabeçalho</strong>
        <p style={estilos.dica}>
          Em branco, cada cor segue a de antes. &quot;Automático&quot; escolhe preto ou branco, o
          mais legível.
        </p>
        {GRUPOS.map((grupo) => (
          <fieldset
            key={grupo.titulo}
            style={{ border: '1px solid #dfdfe3', borderRadius: 5, padding: 8, margin: 0 }}
          >
            <legend style={{ fontSize: 13, fontWeight: 600 }}>{grupo.titulo}</legend>
            {grupo.chaves.map((chave) =>
              this.linhaOpcional(chave, valor[chave], resolvidas ? resolvidas[chave] : '#FFFFFF'),
            )}
            {grupo.titulo === 'Cabeçalho' && (
              <div style={estilos.linha}>
                <label htmlFor={idIntensidade} style={estilos.rotulo}>
                  Intensidade do véu (%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  aria-label="Ajustar intensidade do véu"
                  value={Number.isFinite(intensidade) ? intensidade : INTENSIDADE_VEU_PADRAO}
                  onChange={(e) => this.alterar('intensidadeVeu', Number(e.target.value))}
                />
                <input
                  id={idIntensidade}
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={vazio(valor.intensidadeVeu) ? '' : String(valor.intensidadeVeu)}
                  placeholder={String(INTENSIDADE_VEU_PADRAO)}
                  aria-invalid={!intensidadeValida(valor.intensidadeVeu)}
                  onChange={(e) =>
                    this.alterar(
                      'intensidadeVeu',
                      e.target.value === '' ? undefined : Number(e.target.value),
                    )
                  }
                  style={{ ...estilos.input, width: 70 }}
                />
              </div>
            )}
          </fieldset>
        ))}

        {resolvidas && (
          <div style={{ ...estilos.linha, gap: 6, flexWrap: 'wrap' }} aria-label="Amostras">
            {(
              [
                ['Texto sobre o fundo', resolvidas.fundo, resolvidas.texto],
                ['Botão', resolvidas.botao, resolvidas.textoBotao],
                ['Novo / Festivo', resolvidas.etiquetaEspecial, resolvidas.textoEtiquetaEspecial],
                ['Etiqueta', resolvidas.etiqueta, resolvidas.textoEtiqueta],
                ['Cabeçalho', resolvidas.veu, resolvidas.textoCabecalho],
              ] as const
            ).map(([rotulo, fundo, texto]) => (
              <span
                key={rotulo}
                style={{
                  padding: '6px 10px',
                  borderRadius: 6,
                  background: fundo,
                  color: texto,
                  border: '1px solid #dfdfe3',
                  fontSize: 13,
                }}
              >
                {rotulo}
              </span>
            ))}
          </div>
        )}

        <ul
          style={{ margin: 0, paddingLeft: 0, listStyle: 'none', fontSize: 13 }}
          aria-label="Verificação de contraste"
        >
          {verificacoes.map((v) => (
            <li
              key={v.regra}
              data-regra={v.regra}
              style={{ color: v.aprovado ? '#1b6b3a' : '#93370d' }}
            >
              {v.aprovado ? '✓' : '⚠'} {v.descricao}: {formatarRazao(v.razao)} (mínimo{' '}
              {formatarRazao(v.minimo)}){v.aprovado ? '' : ' — abaixo do mínimo de leitura'}
            </li>
          ))}
        </ul>
        <p style={estilos.dica}>
          ⚠ indica contraste abaixo do mínimo de leitura (WCAG AA): alguns hóspedes podem ter
          dificuldade para ler. Dá para salvar e publicar assim, se for a cor da marca.
        </p>
      </div>
    );
  }
}
