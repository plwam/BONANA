"use client";

// Résultat du composeur : le lien unique est prêt. On propose la copie, le
// partage natif, WhatsApp ou l'e-mail selon le canal choisi, et l'aperçu du vœu.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  Pencil,
  RotateCcw,
  Share2,
} from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { buildWhatsAppShareUrl, type DeliveryChannel } from "@/lib/wish";

export interface WishResult {
  token: string;
  url: string;
  channel: DeliveryChannel;
  whatsappUrl: string | null;
  mailtoUrl: string | null;
  shareText: string;
}

interface ShareResultProps {
  result: WishResult;
  recipient: string;
  onReset: () => void;
  onEdit: () => void;
}

const subscribeNoop = () => () => {};

function getCanShare() {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export default function ShareResult({
  result,
  recipient,
  onReset,
  onEdit,
}: ShareResultProps) {
  const [copied, setCopied] = useState(false);
  const [textCopied, setTextCopied] = useState(false);
  const canShare = useSyncExternalStore(subscribeNoop, getCanShare, () => false);
  const [shareDone, setShareDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    panelRef.current?.focus({ preventScroll: true });
  }, [result.url]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (textTimer.current) clearTimeout(textTimer.current);
    },
    [],
  );

  async function handleCopy() {
    const ok = await copyToClipboard(result.url);
    if (!ok) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2400);
  }

  async function handleCopyText() {
    const ok = await copyToClipboard(result.shareText);
    if (!ok) return;
    setTextCopied(true);
    if (textTimer.current) clearTimeout(textTimer.current);
    textTimer.current = setTimeout(() => setTextCopied(false), 2400);
  }

  async function handleNativeShare() {
    try {
      await navigator.share({
        title: "Un vœu BONANA pour toi",
        text: result.shareText,
        url: result.url,
      });
      setShareDone(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setShareDone(false), 2400);
    } catch {
      /* partage annulé par l'utilisateur : rien à signaler */
    }
  }

  const previewLabel = recipient.trim() ? `Aperçu du vœu pour ${recipient.trim()}` : "Aperçu du vœu";

  return (
    <div
      className="bn-result"
      ref={panelRef}
      tabIndex={-1}
      role="region"
      aria-labelledby="result-title"
    >
      <div className="bn-result-head">
        <span className="bn-result-seal" aria-hidden="true">
          <Check size={22} />
        </span>
        <div>
          <p className="bn-eyebrow">Vœu scellé</p>
          <h3 id="result-title" className="bn-result-title">
            Votre lien est prêt <span className="ital">à s’envoler.</span>
          </h3>
          <p className="bn-result-text">
            {result.channel === "whatsapp"
              ? "WhatsApp s’ouvre avec le message et le lien. Vous pouvez aussi copier le lien ci-dessous."
              : result.channel === "email"
                ? "Votre messagerie s’ouvre avec l’objet et le texte prêts à envoyer. Le lien reste disponible ici."
                : "Un seul lien contient votre vœu. Copiez-le et partagez-le par le canal de votre choix."}
          </p>
        </div>
      </div>

      <div className="bn-result-link">
        <label htmlFor="wish-result-url" className="bn-visually-hidden">
          Lien unique du vœu
        </label>
        <input
          id="wish-result-url"
          type="text"
          readOnly
          value={result.url}
          className="bn-result-input"
          onFocus={(event) => event.currentTarget.select()}
        />
        <button
          type="button"
          className={`bn-btn bn-btn--sm ${copied ? "bn-btn--success" : ""}`}
          onClick={handleCopy}
        >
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
      </div>

      <div className="bn-result-actions">
        <button
          type="button"
          className="bn-btn bn-btn--ghost bn-btn--sm"
          onClick={handleCopyText}
        >
          {textCopied ? (
            <>
              Message copié
              <Check size={15} aria-hidden="true" />
            </>
          ) : (
            <>
              Copier le message
              <Copy size={15} aria-hidden="true" />
            </>
          )}
        </button>

        {result.channel === "whatsapp" && result.whatsappUrl ? (
          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bn-btn bn-btn--accent bn-btn--sm"
          >
            <MessageCircle size={15} aria-hidden="true" />
            Ouvrir WhatsApp
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        ) : null}

        {result.channel === "email" && result.mailtoUrl ? (
          <a href={result.mailtoUrl} className="bn-btn bn-btn--accent bn-btn--sm">
            <Mail size={15} aria-hidden="true" />
            Ouvrir l’e-mail
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        ) : null}

        {result.channel !== "whatsapp" ? (
          <a
            href={buildWhatsAppShareUrl(result.shareText)}
            target="_blank"
            rel="noopener noreferrer"
            className="bn-btn bn-btn--ghost bn-btn--sm"
          >
            <MessageCircle size={15} aria-hidden="true" />
            WhatsApp
          </a>
        ) : null}

        {canShare ? (
          <button
            type="button"
            className="bn-btn bn-btn--ghost bn-btn--sm"
            onClick={handleNativeShare}
          >
            {shareDone ? (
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

        <a
          href={`/w/${result.token}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bn-btn bn-btn--ghost bn-btn--sm"
        >
          {previewLabel}
          <ExternalLink size={14} aria-hidden="true" />
        </a>

        <button type="button" className="bn-result-edit" onClick={onEdit}>
          <Pencil size={13} aria-hidden="true" />
          Modifier mon vœu
        </button>

        <button
          type="button"
          className="bn-result-reset"
          onClick={onReset}
        >
          <RotateCcw size={13} aria-hidden="true" />
          Écrire un autre vœu
        </button>
      </div>

      <p className="bn-result-note">
        <span aria-hidden="true">✦</span>
        Ce lien est autoportant : aucune donnée n’est stockée sur nos serveurs. Ne le partagez
        qu’avec la personne concernée.
      </p>
    </div>
  );
}
