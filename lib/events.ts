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

/** Événement émis par la bibliothèque de citations pour glisser un mot juste dans le message. */
export const FILL_MESSAGE_EVENT = "bonana:fill-message";

export interface FillMessageDetail {
  message: string;
}

export function requestMessageFill(message: string): void {
  if (typeof window === "undefined") return;
  if (!message.trim()) return;
  window.dispatchEvent(
    new CustomEvent<FillMessageDetail>(FILL_MESSAGE_EVENT, { detail: { message } }),
  );
}
