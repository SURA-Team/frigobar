import {
  Bubbles,
  CandyOff,
  Coffee,
  Dumbbell,
  MapPin,
  MilkOff,
  PartyPopper,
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
  'festivo',
] as const;

export type EtiquetaId = (typeof ETIQUETA_IDS)[number];

export interface DefinicaoEtiqueta {
  rotulo: string;
  icone: LucideIcon;
  /**
   * Tipo de etiqueta (FR-010a da 002): `principal` = etiqueta especial ("Novo", "Festivo"),
   * ausente = etiqueta comum. Desde a feature 006 as cores vêm do tema: `--cor-etiqueta-especial`
   * e `--cor-etiqueta`, com o texto escolhido no painel ou automático.
   */
  cor?: 'principal' | 'destaque';
}

export const ETIQUETAS: Record<EtiquetaId, DefinicaoEtiqueta> = {
  alcoolico: { rotulo: 'Alcoólico', icone: Wine },
  'sem-gluten': { rotulo: 'Sem glúten', icone: WheatOff },
  'sem-lactose': { rotulo: 'Sem lactose', icone: MilkOff },
  vegano: { rotulo: 'Vegano', icone: Vegan },
  novo: { rotulo: 'Novo', icone: Sparkles, cor: 'principal' },
  'zero-acucar': { rotulo: 'Zero açúcar', icone: CandyOff },
  'com-gas': { rotulo: 'Com gás', icone: Bubbles },
  cafeina: { rotulo: 'Contém cafeína', icone: Coffee },
  proteico: { rotulo: 'Proteico', icone: Dumbbell },
  'algumas-unidades': { rotulo: 'Algumas unidades', icone: MapPin },
  festivo: { rotulo: 'Festivo', icone: PartyPopper, cor: 'principal' },
};

/** Aviso legal fixo exibido para itens alcoólicos (não editável). Só `alcoolico` gera aviso. */
export const AVISO_ALCOOL = 'Venda proibida para menores de 18 anos. Beba com moderação.';

/** Abertura do aviso na categoria que mistura itens alcoólicos e não alcoólicos. */
export const ALGUNS_ALCOOLICOS = 'Alguns itens são alcoólicos.';
