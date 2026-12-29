"use client";

// Aperçu en direct du vœu : reprend la palette de l'écrin choisi et se met à
// jour à chaque frappe, comme une carte que l'on retournerait entre ses mains.
import { useEffect, useRef, type CSSProperties } from "react";
import { Heart } from "lucide-react";
import { editionCssVars, getEdition } from "@/lib/editions";
import { getRelation } from "@/lib/relations";
import {
  formatWishDate,
  senderLabel,
  truncateText,
  type EditionId,
  type RelationId,
} from "@/lib/wish";

interface WishPreviewProps {
  relation: RelationId | "";
  edition: EditionId;
  message: string;
  sender: string;
  anonymous: boolean;
  recipient: string;
  date: string;
}

export default function WishPreview({
  relation,
  edition,
  message,
  sender,
  anonymous,
  recipient,
  date,
}: WishPreviewProps) {
  const selected = getEdition(edition);
  const relationInfo = relation ? getRelation(relation) : null;
  const cleanRecipient = recipient.trim();
  const cleanMessage = message.trim();
  const formattedDate = formatWishDate(date);
  const signature = senderLabel({ sender: sender.trim(), anonymous });
  const cardRef = useRef<HTMLDivElement>(null);

  // Petite animation de « retournement » à chaque changement d'écrin.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.remove("is-flipping");
    // Force le navigateur à redémarrer l'animation.
    void el.offsetWidth;
    el.classList.add("is-flipping");
  }, [edition]);

  return (
    <div
      className="bn-preview"
      style={editionCssVars(selected) as CSSProperties}
      data-mode={selected.mode}
      ref={cardRef}
    >
      <div className="bn-preview-top">
        <span className="bn-preview-brand">
          <Heart size={12} aria-hidden="true" />
          BONANA
        </span>
        <span className="bn-preview-edition">
          Écrin {selected.name} · {selected.number}
        </span>
      </div>

      <div className="bn-preview-head">
        <span className="bn-preview-eyebrow">
          {relationInfo ? relationInfo.eyebrow : "Votre vœu"}
        </span>
        <p className="bn-preview-dative">
          {cleanRecipient ? `Pour ${cleanRecipient},` : relationInfo ? relationInfo.dative : "À vous,"}
        </p>
        {relation === "groupe" ? (
          <span className="bn-preview-public">Vœu collectif · lien public</span>
        ) : null}
      </div>

      <p
        className={`bn-preview-message${cleanMessage ? "" : " is-empty"}`}
        aria-live="polite"
      >
        {cleanMessage
          ? truncateText(cleanMessage, 320)
          : "Votre petite phrase apparaîtra ici, comme sur une carte que l’on garde."}
      </p>

      <div className="bn-preview-foot">
        <div className="bn-preview-sign">
          <span>Signé</span>
          <strong>{signature}</strong>
        </div>
        {formattedDate ? <span className="bn-preview-date">{formattedDate}</span> : null}
      </div>
    </div>
  );
}
