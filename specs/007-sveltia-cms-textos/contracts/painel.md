# Contrato: painel de administração no Sveltia CMS

## Entrada

`admin/index.html` → `src/admin/cms.tsx`, empacotado pelo Vite (entrada `admin` que já existe).
O botão "Gerar QR code" e o aviso de login não configurado continuam no HTML.

```ts
import CMS from '@sveltia/cms';
// registrar campos e pré-visualizações ANTES do init
CMS.init({ config: criarConfig({ local, urlAuth, identidade }) });
```

## Configuração (`criarConfig`)

| Chave              | Valor                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------- |
| `load_config_file` | `false`                                                                                |
| `backend`          | `github`, repo `SURA-Team/frigobar`, `branch: main`, `base_url` = `CMS_AUTH_URL`, `auth_endpoint: 'auth'` |
| `publish_mode`     | `editorial_workflow` (ou `simple`, se o teste R0 falhar; nesse caso a descrição de cada coleção avisa "Salvar publica na hora") |
| `media_folder`     | `public/uploads`                                                                       |
| `public_folder`    | `uploads`                                                                              |
| `logo`             | `{ src: <URL do logotipo do site.json>, show_in_header: true }`                        |
| `app_title`        | `Frigobar · <nomeHotel>`                                                               |
| `locale` / `local_backend` | removidos (o Sveltia os ignora)                                                |

## Coleções (arquivos)

| Coleção (rótulo)            | Arquivo              | O que muda                                                                                      |
| --------------------------- | -------------------- | ----------------------------------------------------------------------------------------------- |
| Catálogo                    | `content/catalog.json` | + lista "Avisos de pagamento" (avisos-padrão); `aviso` (widget `aviso`) em seções e itens; − título, descrição e pílula das seções; + "Ícone próprio" na categoria |
| Identidade visual           | `content/theme.json` | sem mudança de campos (o widget `fonte` passa a usar `pickFile`)                                |
| Textos, logotipo e contatos | `content/site.json`  | + grupo "Textos da página" (objeto `textos`, subgrupos da data-model) e + lista "Textos das seções" (`textosSecoes`, com `secao` = relation) |

A descrição de cada coleção explica onde ficam os textos. Ex.: "Os textos das faixas das seções
ficam em Textos, logotipo e contatos → Textos das seções".

Nos campos de `textos`: `maxlength` com o limite da data-model e, nos que exigem marcador,
`pattern` gerado de `MARCADORES_OBRIGATORIOS` (aceita vazio ou texto com o marcador), para o
painel não deixar salvar sem ele (FR-014). Se valer a exceção da FR-004, a descrição de cada
coleção começa com "Salvar publica na hora".

## Campos próprios (ilhas React)

Todos são registrados com `CMS.registerWidget(nome, comoIlha(Controle))`.

| Nome            | Controle                | Lê do rascunho (`entry`) | Arquivo (`pickFile`) |
| --------------- | ----------------------- | ------------------------ | -------------------- |
| `paleta`        | `PaletteControl`        | –                        | –                    |
| `fonte`         | `FontControl`           | –                        | `.woff2,.woff,.ttf,.otf` |
| `icone`         | `IconControl`           | –                        | –                    |
| `identificador` | `IdentificadorControl`  | –                        | –                    |
| `selo`          | `SeloControl`           | `selos`                  | –                    |
| `secao`         | `SeloControl` (`lista: secoes`) | `secoes`         | –                    |
| `aviso` (novo)  | `AvisoControl`          | `avisos`                 | –                    |

### Interface entre a ilha e o controle

O controle é um componente do **nosso** React e recebe:

```ts
interface PropsControle {
  value: unknown;
  onChange(valor: unknown): void;
  field: { get(chave: string): unknown };    // Immutable Map do Sveltia
  forID: string;
  entry?: { getIn(caminho: string[]): unknown };
  getAsset?(caminho: string): { url?: string } | null;
  pickFile?(opcoes: { kind?: 'file' | 'image'; accept?: string }): Promise<{ value: string; file?: File } | null>;
}
```

`isValid` fica no controle (classe ou `useImperativeHandle`). A ilha repassa a chamada e a
resposta, que é `true` ou `{ error: { message } }`.

## Pré-visualização

`CMS.registerPreviewTemplate(arquivo, comoIlhaPreview(PagePreview))` para `catalogo`,
`identidade-visual` e `textos-contatos`.

- **Documento**: a raiz do nosso React é criada no `document` do iframe, recebido por props.
- **Estilos**: os CSS (`global.css` e `preview.css`) entram por
  `CMS.registerPreviewStyle(css, { raw: true })`. As fontes da lista são copiadas para o iframe
  como hoje (`fontesPreview.ts`).
- **Conteúdo**: `mesclarConteudo` combina o arquivo em edição com o conteúdo publicado dos outros
  dois e aplica `aplicarTextosSecoes`.

## Edição local

`npm run cms:local` (= `vite`). Abra `http://localhost:5173/admin/`, escolha "Trabalhar com
repositório local" e selecione a pasta do projeto. Funciona em Chrome, Edge ou Brave.
