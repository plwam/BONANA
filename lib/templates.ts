import type { RelationId } from "@/lib/wish";
import { getRelation } from "./relations.ts";

export interface WishTemplate {
  id: string;
  relation: RelationId;
  text: string;
}

/** Formules prêtes à adapter, une par intention, pour ne jamais rester devant la page blanche. */
export const templates: WishTemplate[] = [
  {
    id: "crush-1",
    relation: "crush",
    text: "Depuis que je te connais, les journées ordinaires ont un parfum de bonne nouvelle. Je voulais juste que tu le saches.",
  },
  {
    id: "crush-2",
    relation: "crush",
    text: "Je n’ai pas encore trouvé les mots parfaits, alors je commence par ceux-ci : tu me plais, beaucoup.",
  },
  {
    id: "crush-3",
    relation: "crush",
    text: "Si sourire était un sport, tu serais championne du monde. Et moi, spectateur comblé.",
  },
  {
    id: "amour-1",
    relation: "amour",
    text: "Merci d’être cette présence douce qui rend tout plus léger. Je t’aime simplement, fortement, chaque jour un peu plus.",
  },
  {
    id: "amour-2",
    relation: "amour",
    text: "Si je devais choisir une personne avec qui traverser les saisons, je te choisirais encore et encore.",
  },
  {
    id: "amour-3",
    relation: "amour",
    text: "Tu es mon endroit préféré, celui où je n’ai besoin ni de masque, ni de mode d’emploi.",
  },
  {
    id: "famille-1",
    relation: "famille",
    text: "Vous êtes mes racines et ma plus belle lumière. Merci pour tout ce que vous semez en moi, souvent sans le savoir.",
  },
  {
    id: "famille-2",
    relation: "famille",
    text: "Que cette année vous rende au centuple tout l’amour que vous donnez. Je vous aime, tout simplement.",
  },
  {
    id: "famille-3",
    relation: "famille",
    text: "Les repas qui durent, les rires qui débordent, les silences confortables : merci de faire de la maison un refuge.",
  },
  {
    id: "friend-1",
    relation: "friend",
    text: "Merci d’être ce pote sur qui on peut compter, dans les fous rires comme dans les coups durs.",
  },
  {
    id: "friend-2",
    relation: "friend",
    text: "Je ne te le dis pas assez : ta présence rend ma vie plus drôle et plus douce.",
  },
  {
    id: "friend-3",
    relation: "friend",
    text: "À tous les projets qu’on n’a pas encore commencés et à tous les souvenirs qu’il nous reste à fabriquer.",
  },
  {
    id: "bestfriend-1",
    relation: "bestfriend",
    text: "À mon binôme préféré : merci d’être là depuis toujours, sans jugement et avec un humour douteux assumé.",
  },
  {
    id: "bestfriend-2",
    relation: "bestfriend",
    text: "Les meilleures histoires de ma vie ont souvent commencé par « on fait quoi aujourd’hui ? » avec toi.",
  },
  {
    id: "bestfriend-3",
    relation: "bestfriend",
    text: "On peut se perdre de vue sans jamais se perdre de cœur. Merci d’être mon ami(e) pour la vie.",
  },
  {
    id: "collegue-1",
    relation: "collegue",
    text: "Merci pour ta précieuse collaboration et ta bonne humeur contagieuse. Le bureau est plus lumineux depuis que tu y es.",
  },
  {
    id: "collegue-2",
    relation: "collegue",
    text: "Je te souhaite une année pleine de réussites, de belles collaborations et de pauses café bien méritées.",
  },
  {
    id: "collegue-3",
    relation: "collegue",
    text: "Travailler à tes côtés, c’est avoir toujours quelqu’un sur qui compter. Merci pour ton engagement et ta gentillesse.",
  },
  {
    id: "fratrie-1",
    relation: "fratrie",
    text: "On se chamaille, on se taquine, mais je ne te donnerais pour rien au monde. Merci d’être toi.",
  },
  {
    id: "fratrie-2",
    relation: "fratrie",
    text: "Merci d’avoir été mon premier allié et mon témoin de toujours. Je te souhaite tout le bonheur que tu mérites.",
  },
  {
    id: "fratrie-3",
    relation: "fratrie",
    text: "Même à des kilomètres, une seule de tes voix suffit à me ramener à la maison. Je t’embrasse fort.",
  },
  {
    id: "groupe-1",
    relation: "groupe",
    text: "À toute la bande : que cette année vous garde soudés, joyeux et prêts pour de nouvelles aventures.",
  },
  {
    id: "groupe-2",
    relation: "groupe",
    text: "Merci d’être cette équipe qui transforme les jours ordinaires en bons souvenirs. Je vous souhaite le meilleur, à vous tous.",
  },
  {
    id: "groupe-3",
    relation: "groupe",
    text: "Un seul message pour vous tous : continuons de rire fort, de nous soutenir et de célébrer chaque victoire ensemble.",
  },
  {
    id: "moi-1",
    relation: "moi",
    text: "Je t’écris pour te rappeler que tu as déjà traversé des choses que tu croyais impossibles. Continue, tu es sur la bonne voie.",
  },
  {
    id: "moi-2",
    relation: "moi",
    text: "Prends soin de toi comme tu prends soin des autres. Tu mérites ta propre douceur.",
  },
  {
    id: "moi-3",
    relation: "moi",
    text: "Tu n’as pas besoin d’être parfaite pour être en chemin. Aujourd’hui, tu es exactement là où tu dois commencer.",
  },
];

/** Renvoie les formules associées à une relation ; pour « moi », on élargit aux formules d’élan. */
export function getTemplatesFor(relation: RelationId | ""): WishTemplate[] {
  if (!relation) return templates;
  const direct = templates.filter((template) => template.relation === relation);
  if (direct.length > 0) return direct;
  const tone = getRelation(relation).tone;
  return templates.filter((template) => getRelation(template.relation).tone === tone);
}

export function getTemplateById(id: string): WishTemplate | undefined {
  return templates.find((template) => template.id === id);
}
