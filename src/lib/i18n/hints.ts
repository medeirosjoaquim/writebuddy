import type { Locale } from './messages';

/**
 * Translations for the hand-authored stroke hints (latin-print.ts). The
 * English string is the source of truth inside the stroke data; the UI looks
 * up the localized hint by that English string and falls back to it.
 */
export const HINT_TRANSLATIONS: Record<string, Partial<Record<Locale, string>>> = {
  'straight down': { 'pt-BR': 'reto para baixo' },
  'down to the left': { 'pt-BR': 'descendo para a esquerda' },
  'down to the right': { 'pt-BR': 'descendo para a direita' },
  'down the left': { 'pt-BR': 'desça o lado esquerdo' },
  'down the right': { 'pt-BR': 'desça o lado direito' },
  'across the middle': { 'pt-BR': 'atravessando o meio' },
  'across the top': { 'pt-BR': 'atravessando o topo' },
  'across the bottom': { 'pt-BR': 'atravessando a base' },
  'across, down, across': { 'pt-BR': 'atravessa, desce, atravessa' },
  'across, then down': { 'pt-BR': 'atravessa e depois desce' },
  'across, down, around': { 'pt-BR': 'atravessa, desce e contorna' },
  'around the top': { 'pt-BR': 'contornando o topo' },
  'around the bottom': { 'pt-BR': 'contornando a base' },
  'around the top, around the bottom': { 'pt-BR': 'contorna o topo e a base' },
  'around the bottom, around the top': { 'pt-BR': 'contorna a base e o topo' },
  'around the top, down': { 'pt-BR': 'contorna o topo e desce' },
  'around the top, down and across': { 'pt-BR': 'contorna o topo, desce e atravessa' },
  'around the bump': { 'pt-BR': 'contornando a barriga' },
  'around, then up': { 'pt-BR': 'contorna e depois sobe' },
  'around, then down and tail': { 'pt-BR': 'contorna, desce e faz a rabanada' },
  'start at the top, curve around': { 'pt-BR': 'comece no topo e contorne' },
  'start at the top, curve around, stop': { 'pt-BR': 'comece no topo, contorne e pare' },
  'start at the top and go around': { 'pt-BR': 'comece no topo e dê a volta' },
  'curve around, then across': { 'pt-BR': 'contorne e depois atravesse' },
  'curve top, curve bottom': { 'pt-BR': 'curva em cima, curva embaixo' },
  'across, around the bottom': { 'pt-BR': 'atravessa e contorna a base' },
  'down and up': { 'pt-BR': 'desce e sobe' },
  'down, up, down, up, down': { 'pt-BR': 'desce, sobe, desce, sobe, desce' },
  'down, around, up': { 'pt-BR': 'desce, contorna e sobe' },
  'down, across, down': { 'pt-BR': 'desce, atravessa e desce' },
  'down, up, down': { 'pt-BR': 'desce, sobe e desce' },
  'down and hook left': { 'pt-BR': 'desce e curva para a esquerda' },
  'down and hook': { 'pt-BR': 'desce e faz o gancho' },
  'down and tail': { 'pt-BR': 'desce e faz a rabanada' },
  'down to the middle': { 'pt-BR': 'descendo até o meio' },
  'down to the middle and up': { 'pt-BR': 'desce até o meio e sobe' },
  'down, then around the bottom': { 'pt-BR': 'desce e contorna a base' },
  'down the leg': { 'pt-BR': 'desça a perna' },
  'up to the corner': { 'pt-BR': 'suba até o canto' },
  'up and around': { 'pt-BR': 'sobe e contorna' },
  'up and over a little': { 'pt-BR': 'sobe e passa um pouquinho' },
  'up, around, around, down': { 'pt-BR': 'sobe, contorna, contorna e desce' },
  'up, then straight down': { 'pt-BR': 'sobe e depois reto para baixo' },
  'hook, then down': { 'pt-BR': 'faz o gancho e desce' },
  'go around like a circle': { 'pt-BR': 'dê a volta como um círculo' },
  'add the dot': { 'pt-BR': 'coloque o pontinho' },
  'add the tail': { 'pt-BR': 'faça o rabinho' },
};

export function localizeHint(enHint: string | undefined, locale: Locale): string | undefined {
  if (!enHint) return enHint;
  return HINT_TRANSLATIONS[enHint]?.[locale] ?? enHint;
}
