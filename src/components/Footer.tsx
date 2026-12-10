import type { Site } from '../content/schema';
import { ContactBlock } from './ContactBlock';
import { GeneralInfo } from './GeneralInfo';

/**
 * Bloco final em tom areia (feature 005): informações gerais, contatos da recepção e o texto do
 * rodapé. Sem nenhum dos três, o bloco não existe.
 */
export function Footer({ site }: { site: Site }) {
  const { informacoesGerais, contatos, rodape } = site;
  const temContato = Object.values(contatos).some(Boolean);
  if (!informacoesGerais?.trim() && !temContato && !rodape?.trim()) return null;
  return (
    <footer className="rodape">
      <div className="container rodape__conteudo">
        <GeneralInfo texto={informacoesGerais} />
        <ContactBlock contatos={contatos} />
        {rodape?.trim() && <p className="rodape__assinatura">{rodape}</p>}
      </div>
    </footer>
  );
}
