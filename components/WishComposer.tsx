"use client";

// Le composeur de vœux : cinq étapes courtes, un aperçu vivant et un lien
// unique autoportant. Tout se passe dans le navigateur — rien n'est stocké.
import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowUpRight, FileText, Loader2, Sparkles } from "lucide-react";
import EditionField from "@/components/composer/EditionField";
import DeliveryField from "@/components/composer/DeliveryField";
import MessageField from "@/components/composer/MessageField";
import RelationPicker from "@/components/composer/RelationPicker";
import ShareResult, {
  type WishDeliveryState,
  type WishResult,
} from "@/components/composer/ShareResult";
import SignatureFields from "@/components/composer/SignatureFields";
import StepHeader from "@/components/composer/StepHeader";
import WishPreview from "@/components/composer/WishPreview";
import type { DeliveryCapabilities } from "@/lib/delivery";
import {
  clearStoredDraft,
  getServerDraftSnapshot,
  getStoredDraftSnapshot,
  isDraftWorthSaving,
  subscribeDraft,
  writeStoredDraft,
} from "@/lib/draft";
import { getEdition } from "@/lib/editions";
import {
  FILL_MESSAGE_EVENT,
  SELECT_EDITION_EVENT,
  type FillMessageDetail,
  type SelectEditionDetail,
} from "@/lib/events";
import {
  WISH_LIMITS,
  buildEmailBody,
  buildEmailSubject,
  buildInvitationText,
  buildMailtoUrl,
  buildWishUrl,
  buildWhatsAppUrl,
  cleanMessage,
  draftToInput,
  encodeWish,
  hasErrors,
  validateDraft,
  type DeliveryChannel,
  type EditionId,
  type RelationId,
  type ValidationErrors,
  type WishDraft,
} from "@/lib/wish";

interface WishComposerProps {
  initialRelation: RelationId | "";
  initialEdition: EditionId;
  fromWish: boolean;
  today: string;
  delivery: DeliveryCapabilities;
}

const FIELD_IDS: Record<keyof ValidationErrors, string> = {
  relation: "wish-relation-0",
  message: "wish-message",
  sender: "wish-sender",
  recipient: "wish-recipient",
  edition: "wish-edition-0",
  phone: "wish-phone",
  email: "wish-email",
};

export default function WishComposer({
  initialRelation,
  initialEdition,
  fromWish,
  today,
  delivery,
}: WishComposerProps) {
  const [relation, setRelation] = useState<RelationId | "">(initialRelation);
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);
  const [sender, setSender] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [edition, setEdition] = useState<EditionId>(initialEdition);
  const [channel, setChannel] = useState<DeliveryChannel>("link");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [result, setResult] = useState<WishResult | null>(null);
  const [sending, setSending] = useState(false);
  const [draftDismissed, setDraftDismissed] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);

  const storedDraft = useSyncExternalStore(
    subscribeDraft,
    getStoredDraftSnapshot,
    getServerDraftSnapshot,
  );
  const isDirty =
    relation !== initialRelation ||
    recipient.length > 0 ||
    message.length > 0 ||
    sender.length > 0 ||
    anonymous ||
    edition !== initialEdition;

  useEffect(() => {
    if (!isDirty || result) return;
    const entry = { relation, message, sender, anonymous, recipient, edition };
    if (isDraftWorthSaving(entry)) {
      writeStoredDraft(entry);
    }
  }, [isDirty, result, relation, message, sender, anonymous, recipient, edition]);

  useEffect(() => {
    const onSelectEdition = (event: Event) => {
      const detail = (event as CustomEvent<SelectEditionDetail>).detail;
      if (!detail?.edition) return;
      setEdition(detail.edition);
      setErrors((current) => ({ ...current, edition: undefined }));
    };
    window.addEventListener(SELECT_EDITION_EVENT, onSelectEdition);
    return () => window.removeEventListener(SELECT_EDITION_EVENT, onSelectEdition);
  }, []);

  useEffect(() => {
    const onFillMessage = (event: Event) => {
      const detail = (event as CustomEvent<FillMessageDetail>).detail;
      if (!detail?.message?.trim()) return;
      setMessage(detail.message.slice(0, WISH_LIMITS.message));
      setShowTemplates(false);
      setResult(null);
      setErrors((current) => (current.message ? { ...current, message: undefined } : current));
    };
    window.addEventListener(FILL_MESSAGE_EVENT, onFillMessage);
    return () => window.removeEventListener(FILL_MESSAGE_EVENT, onFillMessage);
  }, []);

  const isPublic = relation === "groupe";

  const draft: WishDraft = useMemo(
    () => ({
      relation,
      message,
      sender,
      anonymous,
      recipient,
      edition,
      date: today,
    }),
    [relation, message, sender, anonymous, recipient, edition, today],
  );

  function clearError(key: keyof ValidationErrors) {
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  }

  function handleRelationChange(next: RelationId) {
    setRelation(next);
    if (next === "groupe") {
      setChannel("link");
      setErrors((current) => ({
        ...current,
        relation: undefined,
        phone: undefined,
        email: undefined,
      }));
      return;
    }
    clearError("relation");
  }

  function handlePickTemplate(text: string) {
    setMessage(text.slice(0, WISH_LIMITS.message));
    setShowTemplates(false);
    clearError("message");
  }

  function handleChannelChange(next: DeliveryChannel) {
    setChannel(next);
    setErrors((current) => ({ ...current, phone: undefined, email: undefined }));
  }

  async function requestAnonymousSend(): Promise<WishDeliveryState> {
    const fallbackError =
      "L’envoi anonyme n’a pas abouti. Réessayez, ou utilisez les boutons pour envoyer le lien vous-même.";
    try {
      const response = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          phone,
          email,
          relation: draft.relation,
          edition: draft.edition,
          message,
          sender: anonymous ? "" : sender,
          anonymous,
          recipient,
          date: today,
          website: "",
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; provider?: string; error?: string }
        | null;
      if (response.ok && data?.ok) {
        return { attempted: true, sent: true, provider: data.provider };
      }
      return {
        attempted: true,
        sent: false,
        error: data?.error ?? fallbackError,
      };
    } catch {
      return {
        attempted: true,
        sent: false,
        error: "Connexion interrompue : l’envoi n’a pas abouti. Réessayez ou copiez votre lien.",
      };
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const nextErrors = validateDraft(draft, channel, { phone, email });
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      const firstKey = (Object.keys(FIELD_IDS) as Array<keyof ValidationErrors>).find(
        (key) => nextErrors[key],
      );
      if (firstKey) {
        requestAnimationFrame(() => {
          const target = document.getElementById(FIELD_IDS[firstKey]);
          target?.focus({ preventScroll: false });
        });
      }
      return;
    }

    const input = draftToInput(draft);
    if (!input) {
      setErrors({ relation: "Choisissez le lien qui vous unit à la personne." });
      return;
    }

    const token = encodeWish(input);
    const origin = window.location.origin;
    const url = buildWishUrl(origin, token);
    const identity = {
      sender: anonymous ? null : sender.trim(),
      anonymous,
      recipient: recipient.trim() || null,
      isPublic,
      message: cleanMessage(message),
    };
    const shareText = buildInvitationText(identity, url);
    const whatsappUrl = channel === "whatsapp" ? buildWhatsAppUrl(phone, shareText) : null;
    const mailtoUrl =
      channel === "email"
        ? buildMailtoUrl(email, buildEmailSubject(identity), buildEmailBody(identity, url))
        : null;

    setErrors({});
    clearStoredDraft();

    // Envoi anonyme par BONANA : le message part du site, sans aucune
    // coordonnée de l'expéditeur. Sinon, on retombe sur le partage classique.
    const canSendAnonymously =
      (channel === "whatsapp" && delivery.whatsapp) || (channel === "email" && delivery.email);

    if (canSendAnonymously) {
      setSending(true);
      const deliveryState = await requestAnonymousSend();
      setSending(false);
      setResult({
        token,
        url,
        channel,
        whatsappUrl,
        mailtoUrl,
        shareText,
        isPublic,
        delivery: deliveryState,
      });
      return;
    }

    setResult({
      token,
      url,
      channel,
      whatsappUrl,
      mailtoUrl,
      shareText,
      isPublic,
      delivery: { attempted: false, sent: false },
    });

    // Ouvre immédiatement le canal choisi, dans un nouvel onglet pour WhatsApp.
    if (whatsappUrl) {
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    } else if (mailtoUrl) {
      window.location.href = mailtoUrl;
    }
  }

  function handleRestoreDraft() {
    if (!storedDraft) return;
    setRelation(storedDraft.relation);
    setRecipient(storedDraft.recipient);
    setMessage(storedDraft.message);
    setSender(storedDraft.sender);
    setAnonymous(storedDraft.anonymous);
    setEdition(storedDraft.edition);
    setShowTemplates(false);
    setErrors({});
    setDraftRestored(true);
    setDraftDismissed(true);
  }

  function handleDismissDraft() {
    clearStoredDraft();
    setDraftDismissed(true);
  }

  function handleReset() {
    clearStoredDraft();
    setResult(null);
    setSending(false);
    setDraftRestored(false);
    setDraftDismissed(false);
    setRelation("");
    setRecipient("");
    setMessage("");
    setShowTemplates(false);
    setSender("");
    setAnonymous(false);
    setChannel("link");
    setPhone("");
    setEmail("");
    setErrors({});
  }

  return (
    <section className="bn-section bn-composer" id="composer" aria-labelledby="composer-title">
      <div className="bn-wrap">
        <div className="bn-section-head">
          <p className="bn-eyebrow">Le composeur</p>
          <h2 className="bn-title" id="composer-title">
            Trois lignes, <span className="ital">un écrin, et c’est parti.</span>
          </h2>
          <p className="bn-section-intro">
            Dites à qui vous pensez, écrivez le mot juste, choisissez la lumière. BONANA transforme
            votre message en un lien unique — à envoyer par WhatsApp, par e-mail ou à copier.
          </p>
        </div>

        {fromWish ? (
          <p className="bn-composer-return" role="status">
            <Sparkles size={15} aria-hidden="true" />
            <span>
              <strong>Quelqu’un vous a offert un vœu.</strong> À votre tour de faire tourner la
              chaîne : écrivez quelques mots à quelqu’un qui compte.
            </span>
          </p>
        ) : null}

        {storedDraft && !isDirty && !result && !draftDismissed && !draftRestored ? (
          <div className="bn-composer-draft" role="status">
            <FileText size={15} aria-hidden="true" />
            <span>
              <strong>Un brouillon vous attend.</strong> Votre dernier vœu en cours a été conservé
              sur cet appareil, sans ses coordonnées.
            </span>
            <span className="bn-composer-draft-actions">
              <button type="button" className="bn-btn bn-btn--sm" onClick={handleRestoreDraft}>
                Reprendre
              </button>
              <button
                type="button"
                className="bn-btn bn-btn--sm bn-btn--ghost"
                onClick={handleDismissDraft}
              >
                Effacer
              </button>
            </span>
          </div>
        ) : null}

        <div className="bn-composer-grid">
          <div className="bn-composer-main">
            {result ? (
              <ShareResult
                result={result}
                recipient={recipient}
                onReset={handleReset}
                onEdit={() => setResult(null)}
              />
            ) : (
              <form className="bn-form" onSubmit={handleSubmit} noValidate aria-busy={sending}>
                <fieldset className="bn-step">
                  <legend className="bn-visually-hidden">Étape 1 — le lien</legend>
                  <StepHeader
                    index="01"
                    title="À qui pensez-vous ?"
                    hint={
                      isPublic
                        ? "Un groupe, une équipe, une bande d’amis : chaque membre pourra ouvrir le même vœu."
                        : "Choisissez le lien qui vous unit. Le ton de la page s’y adaptera."
                    }
                  />
                  <RelationPicker
                    value={relation}
                    recipient={recipient}
                    errors={errors}
                    onRelationChange={handleRelationChange}
                    onRecipientChange={(value) => {
                      setRecipient(value);
                      clearError("recipient");
                    }}
                  />
                </fieldset>

                <fieldset className="bn-step">
                  <legend className="bn-visually-hidden">Étape 2 — le mot juste</legend>
                  <StepHeader
                    index="02"
                    title="Votre petite phrase"
                    hint="Une confidence, un souhait, un souvenir — ce que vous diriez à voix basse."
                  />
                  <MessageField
                    value={message}
                    relation={relation}
                    showTemplates={showTemplates}
                    error={errors.message}
                    onChange={(value) => {
                      setMessage(value);
                      clearError("message");
                    }}
                    onToggleTemplates={() => setShowTemplates((value) => !value)}
                    onPickTemplate={handlePickTemplate}
                  />
                </fieldset>

                <fieldset className="bn-step">
                  <legend className="bn-visually-hidden">Étape 3 — la signature</legend>
                  <StepHeader
                    index="03"
                    title="Qui l’envoie ?"
                    hint="Votre prénom en signature, ou l’élégance du mystère."
                  />
                  <SignatureFields
                    sender={sender}
                    anonymous={anonymous}
                    error={errors.sender}
                    onSenderChange={(value) => {
                      setSender(value);
                      clearError("sender");
                    }}
                    onAnonymousChange={(value) => {
                      setAnonymous(value);
                      clearError("sender");
                    }}
                  />
                </fieldset>

                <fieldset className="bn-step">
                  <legend className="bn-visually-hidden">Étape 4 — l’écrin</legend>
                  <StepHeader
                    index="04"
                    title="Choisissez l’écrin"
                    hint="Quatre ambiances, une même attention. Changez-en à tout moment."
                  />
                  <EditionField
                    value={edition}
                    error={errors.edition}
                    onChange={(next) => {
                      setEdition(next);
                      clearError("edition");
                    }}
                  />
                </fieldset>

                <fieldset className="bn-step">
                  <legend className="bn-visually-hidden">Étape 5 — l’envoi</legend>
                  <StepHeader
                    index="05"
                    title="Comment l’envoyer ?"
                    hint={
                      isPublic
                        ? "Gardez « Lien public » : partagez-le dans votre groupe WhatsApp, chaque membre pourra cliquer."
                        : delivery.whatsapp || delivery.email
                          ? "Un lien unique, ou un envoi anonyme par WhatsApp ou par e-mail."
                          : "Un lien unique, un message WhatsApp ou un e-mail déjà rédigé."
                    }
                  />
                  <DeliveryField
                    channel={channel}
                    phone={phone}
                    email={email}
                    errors={errors}
                    delivery={delivery}
                    onChannelChange={handleChannelChange}
                    onPhoneChange={(value) => {
                      setPhone(value);
                      clearError("phone");
                    }}
                    onEmailChange={(value) => {
                      setEmail(value);
                      clearError("email");
                    }}
                  />
                </fieldset>

                <div className="bn-form-foot">
                  <p className="bn-form-privacy">
                    <span aria-hidden="true">✦</span>
                    Aucune inscription, aucun stockage : votre vœu voyage dans le lien.
                  </p>
                  <button
                    type="submit"
                    className="bn-btn bn-btn--accent bn-form-submit"
                    disabled={sending}
                  >
                    {sending ? (
                      <>
                        Envoi en cours…
                        <Loader2 className="bn-spin" size={17} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        {channel === "whatsapp"
                          ? delivery.whatsapp
                            ? "Envoyer anonymement"
                            : "Préparer sur WhatsApp"
                          : channel === "email"
                            ? delivery.email
                              ? "Envoyer anonymement"
                              : "Préparer l’e-mail"
                            : isPublic
                              ? "Créer mon lien public"
                              : "Créer mon lien de vœu"}
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="bn-composer-aside" aria-label="Aperçu du vœu">
            <div className="bn-composer-aside-label">
              <span>Aperçu en direct</span>
              <span aria-hidden="true">01 — 04</span>
            </div>
            <WishPreview
              relation={relation}
              edition={edition}
              message={message}
              sender={sender}
              anonymous={anonymous}
              recipient={recipient}
              date={today}
            />
            <p className="bn-composer-aside-note">
              L’écrin {getEdition(edition).name} est inclus, comme les trois autres. Vous pourrez
              relire votre vœu autant de fois que vous voudrez.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
