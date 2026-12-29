import type { EditionId } from "@/lib/wish";

/** Événement émis par les cartes « écrins » pour pré-remplir le composeur sans recharger la page. */
export const SELECT_EDITION_EVENT = "bonana:select-edition";

export interface SelectEditionDetail {
  edition: EditionId;
}

export function requestEditionSelection(edition: EditionId): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<SelectEditionDetail>(SELECT_EDITION_EVENT, { detail: { edition } }),
  );
}
