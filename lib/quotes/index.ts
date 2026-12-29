import type { ToneId } from "@/lib/wish";
import type { Quote, QuoteTone } from "./types.ts";
import { quotesAmour } from "./amour.ts";
import { quotesMotivation } from "./motivation.ts";
import { quotesAmitie } from "./amitie.ts";
import { quotesFamille } from "./famille.ts";

export type { Quote, QuoteTone } from "./types.ts";

export const quoteTones: QuoteTone[] = [
  {
    id: "amour",
    label: "Amour",
    kicker: "Dire je t’aime autrement",
    description: "Des déclarations qui prennent leur temps, pour un crush, un amour, une évidence.",
  },
  {
    id: "motivation",
    label: "Motivation",
    kicker: "Un peu d’élan",
    description: "Des phrases qui redressent la tête et rappellent que tout commence par un pas.",
  },
  {
    id: "amitie",
    label: "Amitié",
    kicker: "Les liens choisis",
    description: "Pour les amis de toujours, les fous rires et les silences qui se comprennent.",
  },
  {
    id: "famille",
    label: "Famille",
    kicker: "Le refuge",
    description: "Des mots pour les racines, les repas qui durent et les bras qui attendent.",
  },
];

export const quotes: Quote[] = [
  ...quotesAmour,
  ...quotesMotivation,
  ...quotesAmitie,
  ...quotesFamille,
];

export function getQuotesByTone(tone: ToneId): Quote[] {
  return quotes.filter((quote) => quote.tone === tone);
}

export function getTone(tone: ToneId): QuoteTone {
  return quoteTones.find((item) => item.id === tone) ?? quoteTones[0];
}

/**
 * Tire une citation au hasard dans un ton donné. `excludeId` permet d'éviter
 * de retomber sur la citation déjà affichée ; `random` est injectable pour
 * les tests (valeur dans [0, 1)).
 */
export function pickRandomQuote(
  tone: ToneId,
  excludeId?: string | null,
  random: () => number = Math.random,
): Quote {
  const all = getQuotesByTone(tone);
  if (all.length === 0) {
    return quotes[0];
  }
  const pool = excludeId ? all.filter((quote) => quote.id !== excludeId) : all;
  const candidates = pool.length > 0 ? pool : all;
  const raw = Number(random());
  if (!Number.isFinite(raw)) return candidates[0];
  const index = Math.min(candidates.length - 1, Math.max(0, Math.floor(raw * candidates.length)));
  return candidates[index];
}
