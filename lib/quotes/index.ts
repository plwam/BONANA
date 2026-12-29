import type { ToneId } from "@/lib/wish";
import type { Quote, QuoteTone } from "@/lib/quotes/types";
import { quotesAmour } from "@/lib/quotes/amour";
import { quotesMotivation } from "@/lib/quotes/motivation";
import { quotesAmitie } from "@/lib/quotes/amitie";
import { quotesFamille } from "@/lib/quotes/famille";

export type { Quote, QuoteTone } from "@/lib/quotes/types";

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
