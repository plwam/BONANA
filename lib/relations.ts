import type { RelationId, ToneId } from "@/lib/wish";

export interface Relation {
  id: RelationId;
  /** Libellé court affiché sur les pastilles du composeur. */
  chip: string;
  /** Formule avec préposition, utilisée sur la page du vœu. */
  dative: string;
  /** Sous-titre éditorial façon magazine. */
  eyebrow: string;
  tagline: string;
  description: string;
  tone: ToneId;
  /** Clé d'icône résolue dans les composants (lucide-react). */
  icon: "sparkles" | "heart" | "home" | "users" | "star" | "briefcase" | "heart-handshake" | "sun";
}

export const relations: Relation[] = [
  {
    id: "crush",
    chip: "My crush",
    dative: "À mon crush",
    eyebrow: "L’aveu",
    tagline: "Un mot pour faire battre un cœur un peu plus vite.",
    description:
      "Pour dire ce que l’on n’ose pas toujours avouer à voix haute, avec assez de panache pour être relu.",
    tone: "amour",
    icon: "sparkles",
  },
  {
    id: "amour",
    chip: "Mon amour",
    dative: "À mon amour",
    eyebrow: "La déclaration",
    tagline: "Certains mots grandissent quand on les offre.",
    description:
      "Un vœu tendre pour celle ou celui qui partage déjà tes jours, tes rires et tes silences.",
    tone: "amour",
    icon: "heart",
  },
  {
    id: "famille",
    chip: "Ma famille",
    dative: "À ma famille",
    eyebrow: "Le lien",
    tagline: "Les racines, les rires, les repas qui durent.",
    description:
      "Un vœu chaleureux pour celles et ceux qui sont toujours là, dans les grands comme les petits moments.",
    tone: "famille",
    icon: "home",
  },
  {
    id: "friend",
    chip: "Friend",
    dative: "À un ami",
    eyebrow: "La complicité",
    tagline: "Les amis sont la famille que l’on choisit.",
    description:
      "Un clin d’œil à un ami précieux, sans chichi ni grandes phrases — juste l’essentiel.",
    tone: "amitie",
    icon: "users",
  },
  {
    id: "bestfriend",
    chip: "Best friend",
    dative: "À mon best friend",
    eyebrow: "Le duo",
    tagline: "Celle ou celui qui connaît toutes tes histoires.",
    description:
      "Un vœu complice pour ton binôme de toujours, celui qui rit avant même la chute.",
    tone: "amitie",
    icon: "star",
  },
  {
    id: "collegue",
    chip: "Un collègue",
    dative: "À un collègue",
    eyebrow: "Le soutien",
    tagline: "Un peu de lumière au bureau, sans en faire trop.",
    description:
      "Pour encourager, remercier ou souhaiter le meilleur à une personne avec qui l’on construit.",
    tone: "motivation",
    icon: "briefcase",
  },
  {
    id: "fratrie",
    chip: "Mon frère / ma sœur",
    dative: "À mon frère / ma sœur",
    eyebrow: "Le sang",
    tagline: "On se taquine, on se soutient, on s’aime.",
    description:
      "Un vœu pour la personne qui a grandi à côté de toi et qui connaît la maison par cœur.",
    tone: "famille",
    icon: "heart-handshake",
  },
  {
    id: "groupe",
    chip: "Un groupe",
    dative: "À vous tous",
    eyebrow: "Le collectif",
    tagline: "Un seul vœu pour toute la bande.",
    description:
      "Pour souhaiter le meilleur à un groupe WhatsApp, une équipe, une promo ou une bande d’amis : chaque membre ouvre le même lien.",
    tone: "amitie",
    icon: "users",
  },
  {
    id: "moi",
    chip: "Pour moi",
    dative: "À moi-même",
    eyebrow: "L’estime",
    tagline: "S’écrire d’abord à soi, avant d’écrire aux autres.",
    description:
      "Un rappel de ta propre lumière, à relire les jours où tu aurais besoin d’un peu de douceur.",
    tone: "motivation",
    icon: "sun",
  },
];

export function getRelation(id: RelationId): Relation {
  return relations.find((relation) => relation.id === id) ?? relations[0];
}
