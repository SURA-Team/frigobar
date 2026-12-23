/**
 * Painel de administração (Sveltia CMS desde a feature 007) em /admin/. Ver
 * specs/007-sveltia-cms-textos/contracts/painel.md e docs/configuracao-cms.md.
 *
 * Os campos próprios e a pré-visualização são componentes do nosso React, montados como "ilhas"
 * dentro do React que vem com o Sveltia (`src/admin/ilha.ts`).
 */
import CMS from '@sveltia/cms';
import type { CustomFieldControl, CustomPreviewTemplate } from '@sveltia/cms';
import type { ComponentType } from 'react';
import { conteudoPublicado } from '../content/load';
import estiloSite from '../styles/global.css?inline';
import { criarConfig } from './config';
import { criarIlhas } from './ilha';
import { PagePreview } from './preview/PagePreview';
import estiloPreview from './preview/preview.css?inline';
import { AvisoControl } from './widgets/AvisoWidget';
import { FontControl } from './widgets/FontWidget';
import { IconControl } from './widgets/IconWidget';
import { IdentificadorControl } from './widgets/IdentificadorWidget';
import { PaletteControl } from './widgets/PaletteWidget';
import type { PropsWidget } from './widgets/comum';
import { SeloControl } from './widgets/SeloWidget';

const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const urlAuth = import.meta.env.VITE_CMS_AUTH_URL?.trim() || undefined;

function avisarLoginNaoConfigurado(): void {
  document.title = 'Painel não configurado';
  const aviso = document.createElement('main');
  aviso.className = 'aviso-config';
  aviso.innerHTML = `
    <h1>O login do painel ainda não foi configurado</h1>
    <p>Falta informar o endereço do serviço de login (variável <code>CMS_AUTH_URL</code> do
    repositório). Veja <code>docs/configuracao-cms.md</code>.</p>`;
  document.body.appendChild(aviso);
}

/**
 * Marca do hotel na tela de login e no topo do painel. O ícone da página vem primeiro: é
 * quadrado (formato que o painel espera) e feito para fundo claro e escuro. O logotipo costuma
 * ser claro, para o cabeçalho escuro da página, e sumiria no fundo claro do login.
 */
function urlDoLogo(): string | undefined {
  const { iconePagina, logo } = conteudoPublicado.site;
  const caminho = iconePagina ?? logo;
  return caminho
    ? new URL(`${import.meta.env.BASE_URL}${caminho}`, location.origin).href
    : undefined;
}

/**
 * O botão "Gerar QR code" fica nas listas do painel e some no editor de um arquivo (rota
 * `#/collections/<coleção>/entries/<arquivo>`), onde cobriria o rodapé do formulário.
 */
function acompanharEditor(): void {
  const atualizar = () =>
    document.body.toggleAttribute('data-editando', /\/entries\//.test(location.hash));
  window.addEventListener('hashchange', atualizar);
  atualizar();
}

if (!local && !urlAuth) {
  avisarLoginNaoConfigurado();
} else {
  // Sem edição local no navegador (Firefox, Safari), o próprio painel avisa e desativa o botão.
  acompanharEditor();
  const { comoIlha, comoIlhaPreview } = criarIlhas(CMS.React);
  const campo = (controle: ComponentType<PropsWidget>) =>
    comoIlha(controle) as unknown as CustomFieldControl;

  CMS.registerPreviewStyle(estiloSite, { raw: true });
  CMS.registerPreviewStyle(estiloPreview, { raw: true });
  CMS.registerWidget('paleta', campo(PaletteControl));
  CMS.registerWidget('fonte', campo(FontControl));
  CMS.registerWidget('icone', campo(IconControl));
  CMS.registerWidget('identificador', campo(IdentificadorControl));
  CMS.registerWidget('selo', campo(SeloControl));
  // Mesmo controle, lendo `secoes` do rascunho (opção de campo `lista`, feature 005).
  CMS.registerWidget('secao', campo(SeloControl));
  // Aviso de pagamento do item e da seção (feature 007), com os avisos-padrão do rascunho.
  CMS.registerWidget('aviso', campo(AvisoControl));
  const preview = comoIlhaPreview(PagePreview) as unknown as CustomPreviewTemplate;
  for (const arquivo of ['catalogo', 'identidade-visual', 'textos-contatos']) {
    CMS.registerPreviewTemplate(arquivo, preview);
  }
  void CMS.init({
    config: criarConfig({
      urlAuth,
      identidade: { nomeHotel: conteudoPublicado.site.nomeHotel, logo: urlDoLogo() },
    }),
  });
}
