"use client";

// Résultat du composeur : le lien unique est prêt. On propose la copie, le
// partage natif, WhatsApp ou l'e-mail selon le canal choisi, et l'aperçu du vœu.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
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

export interface WishDeliveryState {
  /** true si l'envoi anonyme par BONANA a été tenté (canal direct configuré). */
  attempted: boolean;
  sent: boolean;
  /** Fournisseur ayant accepté l'envoi (resend, brevo, whatsapp-cloud, whatsapp-gateway). */
  provider?: string;
  error?: string;
}

export interface WishResult {
  token: string;
  url: string;
  channel: DeliveryChannel;
  whatsappUrl: string | null;
  mailtoUrl: string | null;
  shareText: string;
  /** Vœu collectif : le lien public peut être partagé à tout un groupe. */
  isPublic: boolean;
  delivery: WishDeliveryState;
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
        title: result.isPublic ? "Un vœu BONANA pour tout le groupe" : "Un vœu BONANA pour toi",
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

  const previewLabel = result.isPublic
    ? "Aperçu du vœu public"
    : recipient.trim()
      ? `Aperçu du vœu pour ${recipient.trim()}`
      : "Aperçu du vœu";
  const { delivery } = result;
  const sentAnonymously = delivery.attempted && delivery.sent;
  const sendFailed = delivery.attempted && !delivery.sent;
  const cleanRecipient = recipient.trim();
  const channelLabel = result.channel === "whatsapp" ? "WhatsApp" : "e-mail";

  const title = sentAnonymously ? (
    <>
      Votre vœu est parti, <span className="ital">en toute discrétion.</span>
    </>
  ) : sendFailed ? (
    <>
      Le lien est prêt, <span className="ital">même si l’envoi a échoué.</span>
    </>
  ) : result.isPublic ? (
    <>
      Votre lien public est prêt <span className="ital">à circuler.</span>
    </>
  ) : (
    <>
      Votre lien est prêt <span className="ital">à s’envoler.</span>
    </>
  );

  const description = sentAnonymously
    ? `${cleanRecipient ? `${cleanRecipient} a reçu` : "Le destinataire a reçu"} votre vœu par ${channelLabel}, envoyé anonymement par BONANA. Seul le lien apparaît : ni votre numéro, ni votre adresse e-mail, ni votre nom n’y figurent.`
    : sendFailed
      ? delivery.error ??
        "L’envoi anonyme n’a pas abouti. Réessayez, ou utilisez les boutons ci-dessous pour envoyer le lien vous-même."
      : result.isPublic
        ? `Partagez ce lien ${cleanRecipient ? `dans « ${cleanRecipient} »` : "dans votre groupe WhatsApp"} : chaque membre qui clique découvre le vœu, autant de fois qu’il le souhaite. WhatsApp s’ouvre avec le message déjà rédigé, il ne reste qu’à choisir le groupe.`
        : result.channel === "whatsapp"
          ? "WhatsApp s’ouvre avec le message et le lien. Vous pouvez aussi copier le lien ci-dessous."
          : result.channel === "email"
            ? "Votre messagerie s’ouvre avec l’objet et le texte prêts à envoyer. Le lien reste disponible ici."
            : "Un seul lien contient votre vœu. Copiez-le et partagez-le par le canal de votre choix.";

  return (
    <div
      className="bn-result"
      ref={panelRef}
      tabIndex={-1}
      role="region"
      aria-labelledby="result-title"
    >
      <div className="bn-result-head">
        <span
          className={`bn-result-seal${sendFailed ? " is-warn" : ""}`}
          aria-hidden="true"
        >
          {sendFailed ? <AlertTriangle size={22} /> : <Check size={22} />}
        </span>
        <div>
          <p className="bn-eyebrow">
            {sentAnonymously ? "Vœu envoyé" : sendFailed ? "Envoi interrompu" : "Vœu scellé"}
          </p>
          <h3 id="result-title" className="bn-result-title">
            {title}
          </h3>
          <p className="bn-result-text" role={sendFailed ? "alert" : undefined}>
            {description}
          </p>
        </div>
      </div>

      <div className="bn-result-link">
        <label htmlFor="wish-result-url" className="bn-visually-hidden">
          {result.isPublic ? "Lien public du vœu" : "Lien unique du vœu"}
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

        {!sentAnonymously && result.channel === "whatsapp" && result.whatsappUrl ? (
          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bn-btn bn-btn--accent bn-btn--sm"
          >
            <MessageCircle size={15} aria-hidden="true" />
            {sendFailed ? "Envoyer depuis mon WhatsApp" : "Ouvrir WhatsApp"}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        ) : null}

        {!sentAnonymously && result.channel === "email" && result.mailtoUrl ? (
          <a href={result.mailtoUrl} className="bn-btn bn-btn--accent bn-btn--sm">
            <Mail size={15} aria-hidden="true" />
            {sendFailed ? "Envoyer depuis ma messagerie" : "Ouvrir l’e-mail"}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        ) : null}

        {result.channel !== "whatsapp" ? (
          <a
            href={buildWhatsAppShareUrl(result.shareText)}
            target="_blank"
            rel="noopener noreferrer"
            className={`bn-btn bn-btn--sm ${
              result.isPublic ? "bn-btn--accent" : "bn-btn--ghost"
            }`}
          >
            <MessageCircle size={15} aria-hidden="true" />
            {result.isPublic ? "Partager dans WhatsApp" : "WhatsApp"}
            {result.isPublic ? <ArrowUpRight size={14} aria-hidden="true" /> : null}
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

      <span className="bn-visually-hidden" role="status" aria-live="polite">
        {copied
          ? "Lien copié dans le presse-papiers."
          : textCopied
            ? "Message copié dans le presse-papiers."
            : shareDone
              ? "Partage effectué."
              : ""}
      </span>

      <p className="bn-result-note">
        <span aria-hidden="true">✦</span>
        {sentAnonymously
          ? "Envoi anonyme assuré par BONANA : le destinataire n’a reçu que le lien, et aucune donnée n’est conservée sur nos serveurs."
          : result.isPublic
            ? "Ce lien est public : toute personne qui le possède peut ouvrir le vœu. Il n’est pas référencé sur les moteurs de recherche et aucune donnée n’est stockée sur nos serveurs."
            : "Ce lien est autoportant : aucune donnée n’est stockée sur nos serveurs. Ne le partagez qu’avec la personne concernée."}
      </p>
    </div>
  );
}
