import {
  isEditionId,
  isRelationId,
  type EditionId,
  type RelationId,
} from "@/lib/wish";

export interface HomeParams {
  relation: RelationId | "";
  edition: EditionId;
  fromWish: boolean;
}

type RawSearchParams = Record<string, string | string[] | undefined> | undefined;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/** Lit les paramètres d’URL qui pré-remplissent le composeur (relation, écrin, retour d’un vœu). */
export function parseHomeParams(raw: RawSearchParams): HomeParams {
  const relation = firstValue(raw?.relation);
  const edition = firstValue(raw?.edition);
  const ref = firstValue(raw?.ref);
  return {
    relation: isRelationId(relation) ? relation : "",
    edition: isEditionId(edition) ? edition : "ivoire",
    fromWish: ref === "voeu",
  };
}
