"use client";

// Bouton « Essayer cet écrin » : pré-remplit le composeur sans recharger la page,
// puis laisse l'ancre #composer faire défiler jusqu'au formulaire.

import { ArrowUpRight } from "lucide-react";
import { requestEditionSelection } from "@/lib/events";
import type { EditionId } from "@/lib/wish";

interface EditionPickerProps {
  edition: EditionId;
  label?: string;
}

export default function EditionPicker({ edition, label = "Essayer cet écrin" }: EditionPickerProps) {
  return (
    <a
      href="#composer"
      className="bn-btn bn-btn--sm bn-btn--ghost bn-edition-picker"
      onClick={() => requestEditionSelection(edition)}
    >
      {label}
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}
