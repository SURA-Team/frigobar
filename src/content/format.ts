export function somenteDigitos(texto: string): string {
  return texto.replace(/[^0-9]/g, '');
}

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
// Espaço não separável (U+00A0) e espaço estreito (U+202F) que o Intl usa após "R$".
const ESPACOS_ESPECIAIS = new RegExp(`[${String.fromCharCode(0xa0, 0x202f)}]`, 'g');

/**
 * Preço em reais no formato brasileiro; zero vira o texto de cortesia (FR-004; editável em
 * Textos desde a feature 007). Sem preço, não chame.
 */
export function formatarPreco(preco: number, textoCortesia: string): string {
  if (preco === 0) return textoCortesia;
  return moeda.format(preco).replace(ESPACOS_ESPECIAIS, ' ');
}

export function linkTelefone(telefone: string): string {
  return `tel:+55${somenteDigitos(telefone)}`;
}

export function linkWhatsapp(numero: string): string {
  return `https://wa.me/55${somenteDigitos(numero)}`;
}

export function linkEmail(email: string): string {
  return `mailto:${email.trim()}`;
}
