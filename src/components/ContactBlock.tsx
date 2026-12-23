import { Mail, MessageCircle, Phone, PhoneForwarded } from 'lucide-react';
import { linkEmail, linkTelefone, linkWhatsapp } from '../content/format';
import type { Contatos } from '../content/schema';
import { partesComMarcador } from '../content/textos';
import { useTextos } from './TextosContext';

const ICONE = { size: 18, 'aria-hidden': true, focusable: false } as const;

/** Contatos opcionais: só os preenchidos aparecem; sem nenhum, o bloco some (FR-008a). */
export function ContactBlock({ contatos }: { contatos: Contatos }) {
  const textos = useTextos();
  const { telefone, whatsapp, email, ramal } = contatos;
  if (!telefone && !whatsapp && !email && !ramal) return null;

  return (
    <section className="contatos" aria-labelledby="contatos-titulo">
      <h2 id="contatos-titulo" className="contatos__titulo">
        {textos.tituloContatos}
      </h2>
      <ul className="contatos__lista">
        {whatsapp && (
          <li>
            <a
              className="botao"
              href={linkWhatsapp(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle {...ICONE} />
              {textos.botaoWhatsapp}
            </a>
          </li>
        )}
        {telefone && (
          <li>
            <a className="botao" href={linkTelefone(telefone)}>
              <Phone {...ICONE} />
              {textos.botaoTelefone}
            </a>
          </li>
        )}
        {email && (
          <li>
            <a className="botao" href={linkEmail(email)}>
              <Mail {...ICONE} />
              {textos.botaoEmail}
            </a>
          </li>
        )}
        {ramal && (
          <li className="contatos__ramal">
            <PhoneForwarded {...ICONE} />
            <span>
              {/* O número do ramal fica em negrito onde o texto tiver {ramal}. */}
              {partesComMarcador(textos.textoRamal, 'ramal', ramal).map((parte, i) =>
                parte.marcador ? <strong key={i}>{parte.texto}</strong> : parte.texto,
              )}
            </span>
          </li>
        )}
      </ul>
    </section>
  );
}
