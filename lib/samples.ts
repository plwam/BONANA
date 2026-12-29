import { encodeWish, type EditionId, type WishInput } from "@/lib/wish";

// Exemples de vœux, un par écrin : ils alimentent le lien « Voir un exemple »
// des cartes éditions et servent de vitrine sans aucune donnée serveur.
export const sampleWishes: Record<EditionId, WishInput> = {
  ivoire: {
    relation: "famille",
    edition: "ivoire",
    message:
      "Que cette année vous rende au centuple tout l’amour que vous donnez. Je vous aime, tout simplement.",
    sender: "Grâce",
    recipient: "Maman",
    date: "2027-01-01",
  },
  minuit: {
    relation: "crush",
    edition: "minuit",
    message:
      "Depuis que je te connais, les journées ordinaires ont un parfum de bonne nouvelle. Je voulais juste que tu le saches.",
    sender: "Paterne",
    anonymous: true,
    date: "2027-01-01",
  },
  rouge: {
    relation: "amour",
    edition: "rouge",
    message:
      "Merci d’être cette présence douce qui rend tout plus léger. Je t’aime simplement, fortement, chaque jour un peu plus.",
    sender: "Paterne",
    recipient: "Awa",
    date: "2027-01-01",
  },
  aurore: {
    relation: "moi",
    edition: "aurore",
    message:
      "Tu n’as pas besoin d’être parfaite pour être en chemin. Aujourd’hui, tu es exactement là où tu dois commencer.",
    sender: "Awa",
    date: "2027-01-01",
  },
};

/** Chemin relatif d'un exemple de vœu prêt à ouvrir. */
export function sampleWishPath(edition: EditionId): string {
  return `/w/${encodeWish(sampleWishes[edition])}`;
}
