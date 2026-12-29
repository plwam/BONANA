"use client";

// Actions discrètes de la page vœu : copier le lien reçu ou le partager tel
// quel, pour prolonger la chaîne sans jamais forcer la main.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";

const subscribeNoop = () => () => {};

function getCanShare() {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export default function WishActions() {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const canShare = useSyncExternalStore(subscribeNoop, getCanShare, () => false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function flash(setter: (value: boolean) => void) {
    setter(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setter(false), 2400);
  }

  async function handleCopy() {
    const ok = await copyToClipboard(window.location.href);
    if (ok) flash(setCopied);
  }

  async function handleShare() {
    try {
      await navigator.share({
        title: "Un vœu BONANA",
        text: "Quelqu'un t'a laissé un vœu sur BONANA.",
        url: window.location.href,
      });
      flash(setShared);
    } catch {
      /* partage annulé : on ne fait rien */
    }
  }

  return (
    <div className="wx-actions">
      <button type="button" className="wx-btn wx-btn--ghost" onClick={handleCopy}>
        {copied ? (
          <>
            Lien copié
            <Check size={15} aria-hidden="true" />
          </>
        ) : (
          <>
            Copier le lien
            <Copy size={15} aria-hidden="true" />
          </>
        )}
      </button>
      {canShare ? (
        <button type="button" className="wx-btn wx-btn--ghost" onClick={handleShare}>
          {shared ? (
            <>
              Partagé
              <Check size={15} aria-hidden="true" />
            </>
          ) : (
            <>
              Partager
              <Share2 size={15} aria-hidden="true" />
            </>
          )}
        </button>
      ) : null}
    </div>
  );
}
