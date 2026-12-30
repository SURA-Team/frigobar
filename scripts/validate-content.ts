/**
 * Gate de conteúdo do build e do CI: schema, existência e tamanho dos arquivos. Contraste de
 * cores só gera aviso no log, sem falhar (constituição v2.0.0, feature 006). Ícone próprio de
 * categoria ausente ou acima de 200 KB também só avisa: a categoria usa o ícone da lista
 * (feature 007, FR-026).
 * Uso: `npm run validate` (lê FRIGOBAR_CONTENT_DIR e FRIGOBAR_UPLOADS_DIR).
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { avisosContrasteSecoes } from '../src/content/derive';
import { listarMidias } from '../src/content/media';
import {
  descreverErro,
  errosDoZod,
  LIMITES,
  NOMES_ARQUIVO,
  PREFIXO_UPLOADS,
  SCHEMAS,
  type ArquivoConteudo,
  type Catalogo,
  type ErroConteudo,
  type Site,
  type Tema,
} from '../src/content/schema';
import { validarContrasteTema } from '../src/theme/contrast';

export interface OpcoesValidacao {
  dirConteudo: string;
  dirUploads: string;
}

function formatarMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/** Resolve `uploads/x.jpg` para o arquivo dentro da pasta de uploads. */
export function resolverUpload(dirUploads: string, caminho: string): string {
  return path.join(dirUploads, caminho.slice(PREFIXO_UPLOADS.length));
}

export interface ProblemaIcone {
  categoria: string;
  caminho: string;
  motivo: 'ausente' | 'grande';
}

/** Ícones próprios de categoria cujo arquivo falta ou passa de 200 KB (feature 007). */
export function problemasIconesProprios(
  catalogo: Pick<Catalogo, 'categorias'>,
  dirUploads: string,
): ProblemaIcone[] {
  return catalogo.categorias.flatMap((categoria): ProblemaIcone[] => {
    const caminho = categoria.iconeArquivo;
    if (!caminho) return [];
    const arquivo = resolverUpload(dirUploads, caminho);
    if (!existsSync(arquivo)) return [{ categoria: categoria.nome, caminho, motivo: 'ausente' }];
    if (statSync(arquivo).size > LIMITES.iconeBytes) {
      return [{ categoria: categoria.nome, caminho, motivo: 'grande' }];
    }
    return [];
  });
}

export function mensagemProblemaIcone(problema: ProblemaIcone): string {
  const motivo = problema.motivo === 'ausente' ? 'não encontrado' : 'maior que 200 KB';
  return `Ícone próprio de "${problema.categoria}" ${motivo} ("${problema.caminho}"); usando o ícone da lista.`;
}

/** Retira do catálogo os ícones próprios com problema: a categoria usa o `icone` da lista. */
export function semIconesInvalidos<C extends Pick<Catalogo, 'categorias'>>(
  catalogo: C,
  dirUploads: string,
): C {
  const invalidos = new Set(problemasIconesProprios(catalogo, dirUploads).map((p) => p.caminho));
  if (invalidos.size === 0) return catalogo;
  return {
    ...catalogo,
    categorias: catalogo.categorias.map(({ iconeArquivo, ...categoria }) =>
      iconeArquivo && !invalidos.has(iconeArquivo) ? { ...categoria, iconeArquivo } : categoria,
    ),
  };
}

export interface ResultadoValidacao {
  erros: ErroConteudo[];
  /** Contraste abaixo do mínimo: não impede publicar. */
  avisos: string[];
}

export function validarConteudo(opcoes: OpcoesValidacao): ErroConteudo[] {
  return analisarConteudo(opcoes).erros;
}

export function analisarConteudo({ dirConteudo, dirUploads }: OpcoesValidacao): ResultadoValidacao {
  const erros: ErroConteudo[] = [];
  const avisos: string[] = [];
  const validos: { site?: Site; tema?: Tema; catalogo?: Catalogo } = {};

  for (const chave of Object.keys(NOMES_ARQUIVO) as ArquivoConteudo[]) {
    const nome = NOMES_ARQUIVO[chave];
    const caminho = path.join(dirConteudo, nome);
    let dados: unknown;
    try {
      dados = JSON.parse(readFileSync(caminho, 'utf8'));
    } catch (e) {
      const motivo = existsSync(caminho) ? 'JSON inválido' : 'arquivo não encontrado';
      erros.push({ arquivo: nome, campo: '', mensagem: `${motivo} (${(e as Error).message}).` });
      continue;
    }
    const resultado = SCHEMAS[chave].safeParse(dados);
    if (resultado.success) {
      (validos as Record<string, unknown>)[chave] = resultado.data;
    } else {
      erros.push(...errosDoZod(resultado.error, nome));
    }
  }

  if (validos.tema) {
    for (const violacao of validarContrasteTema(validos.tema.cores)) {
      avisos.push(`Aviso de contraste (theme.json): ${violacao.mensagem ?? ''}`);
    }
    if (validos.catalogo) {
      for (const aviso of avisosContrasteSecoes(validos.catalogo.secoes, validos.tema.cores)) {
        avisos.push(
          `Aviso de contraste (catalog.json): seção "${aviso.nome}": texto sobre a cor ${formatarRazao(aviso.razao)}, nome da seção sobre o fundo ${formatarRazao(aviso.razaoRotulo)}; mínimo 4,50:1.`,
        );
      }
    }
  }

  if (validos.catalogo) {
    for (const problema of problemasIconesProprios(validos.catalogo, dirUploads)) {
      avisos.push(`Aviso (catalog.json): ${mensagemProblemaIcone(problema)}`);
    }
  }

  for (const ref of listarMidias(validos)) {
    // Ícone próprio com problema já virou aviso acima (FR-026).
    if (ref.tipo === 'iconeCategoria') continue;
    const arquivo = resolverUpload(dirUploads, ref.caminho);
    if (!existsSync(arquivo)) {
      erros.push({
        arquivo: ref.arquivo,
        campo: ref.campo,
        mensagem: `O arquivo "${ref.caminho}" não foi encontrado. Envie-o novamente pelo painel.`,
      });
      continue;
    }
    const tamanho = statSync(arquivo).size;
    const limite = ref.tipo === 'fonte' ? LIMITES.fonteBytes : LIMITES.imagemBytes;
    if (tamanho > limite) {
      erros.push({
        arquivo: ref.arquivo,
        campo: ref.campo,
        mensagem: `"${ref.caminho}" tem ${formatarMB(tamanho)}; o limite é ${formatarMB(limite)}.`,
      });
    }
  }

  return { erros, avisos };
}

function formatarRazao(razao: number): string {
  return `${razao.toFixed(2).replace('.', ',')}:1`;
}

function executarCli(): void {
  const dirConteudo = path.resolve(process.env.FRIGOBAR_CONTENT_DIR ?? 'content');
  const dirUploads = path.resolve(process.env.FRIGOBAR_UPLOADS_DIR ?? 'public/uploads');
  const { erros, avisos } = analisarConteudo({ dirConteudo, dirUploads });
  for (const aviso of avisos) console.warn(aviso);
  if (erros.length === 0) {
    console.log(`Conteúdo válido (${path.relative(process.cwd(), dirConteudo) || '.'}).`);
    return;
  }
  console.error(`Conteúdo inválido — ${erros.length} problema(s):`);
  for (const erro of erros) console.error(`  - ${descreverErro(erro)}`);
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  executarCli();
}
