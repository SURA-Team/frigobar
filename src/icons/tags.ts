import {
  Bubbles,
  CandyOff,
  Coffee,
  Dumbbell,
  MapPin,
  MilkOff,
  Sparkles,
  Vegan,
  WheatOff,
  Wine,
  type LucideIcon,
} from 'lucide-react';

/**
 * Etiquetas fixas definidas pelo sistema (FR-004a da 001; ampliadas na 002). Criar etiquetas
 * novas pelo painel está fora do escopo.
 */
export const ETIQUETA_IDS = [
  'alcoolico',
  'sem-gluten',
  'sem-lactose',
  'vegano',
  'novo',
  'zero-acucar',
  'com-gas',
  'cafeina',
  'proteico',
  'algumas-unidades',
] as const;

export type EtiquetaId = (typeof ETIQUETA_IDS)[number];

export interface DefinicaoEtiqueta {
  rotulo: string;
  icone: LucideIcon;
}

export const ETIQUETAS: Record<EtiquetaId, DefinicaoEtiqueta> = {
  alcoolico: { rotulo: 'Alcoólico', icone: Wine },
  'sem-gluten': { rotulo: 'Sem glúten', icone: WheatOff },
  'sem-lactose': { rotulo: 'Sem lactose', icone: MilkOff },
  vegano: { rotulo: 'Vegano', icone: Vegan },
  novo: { rotulo: 'Novo', icone: Sparkles },
  'zero-acucar': { rotulo: 'Zero açúcar', icone: CandyOff },
  'com-gas': { rotulo: 'Com gás', icone: Bubbles },
  cafeina: { rotulo: 'Contém cafeína', icone: Coffee },
  proteico: { rotulo: 'Proteico', icone: Dumbbell },
  'algumas-unidades': { rotulo: 'Só em algumas unidades', icone: MapPin },
};

/** Aviso legal fixo exibido para itens alcoólicos (não editável). Só `alcoolico` gera aviso. */
export const AVISO_ALCOOL = 'Venda proibida para menores de 18 anos. Beba com moderação.';
