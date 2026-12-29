// Logique partagée de l'envoi anonyme : BONANA expédie lui-même le lien du
// vœu par WhatsApp ou par e-mail, sans jamais révéler les coordonnées de
// l'expéditeur ni celles du destinataire. Le message envoyé ne contient que
// le lien — le vœu, lui, reste dans le jeton autoportant.
import {
  WISH_LIMITS,
  buildWishUrl,
  cleanMessage,
  cleanSingleLine,
  draftToInput,
  encodeWish,
  hasErrors,
  isEditionId,
  isRelationId,
  isValidEmail,
  normalizePhone,
  validateDraft,
  type EditionId,
  type WishDraft,
  type WishInput,
} from "./wish.ts";

export type SendChannel = "whatsapp" | "email";

export type SendErrorCode =
  | "invalid_payload"
  | "honeypot"
  | "invalid_wish"
  | "invalid_contact"
  | "forbidden"
  | "rate_limited"
  | "global_limit"
  | "not_configured"
  | "provider_error";

export interface DeliveryCapabilities {
  whatsapp: boolean;
  email: boolean;
}

export interface ParsedSendRequest {
  channel: SendChannel;
  /** Numéro international sans « + » pour WhatsApp, adresse e-mail sinon. */
  to: string;
  token: string;
  wish: WishInput;
}

export type ParseSendResult =
  | { ok: true; value: ParsedSendRequest }
  | { ok: false; code: SendErrorCode; error: string };

function fail(code: SendErrorCode, error: string): ParseSendResult {
  return { ok: false, code, error };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Valide la requête d'envoi côté serveur. Le jeton du vœu est toujours
 * reconstruit ici à partir des champs nettoyés : le client ne peut pas
 * injecter d'URL arbitraire dans le message expédié.
 */
export function parseSendRequest(payload: unknown): ParseSendResult {
  if (!isRecord(payload)) return fail("invalid_payload", "Requête invalide.");

  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return fail("honeypot", "Requête refusée.");
  }

  const channel = payload.channel;
  if (channel !== "whatsapp" && channel !== "email") {
    return fail("invalid_payload", "Choisissez WhatsApp ou l’e-mail pour l’envoi anonyme.");
  }

  if (!isEditionId(payload.edition)) {
    return fail("invalid_wish", "Choisissez un écrin pour votre vœu.");
  }

  const draft: WishDraft = {
    relation: isRelationId(payload.relation) ? payload.relation : "",
    message: typeof payload.message === "string" ? payload.message : "",
    sender: typeof payload.sender === "string" ? payload.sender : "",
    anonymous: payload.anonymous === true,
    recipient: typeof payload.recipient === "string" ? payload.recipient : "",
    edition: payload.edition as EditionId,
    date: typeof payload.date === "string" ? payload.date : "",
  };

  const phone = typeof payload.phone === "string" ? payload.phone : "";
  const email = typeof payload.email === "string" ? payload.email : "";

  const errors = validateDraft(draft, channel, { phone, email });
  if (hasErrors(errors)) {
    const first =
      errors.relation ??
      errors.message ??
      errors.sender ??
      errors.recipient ??
      errors.edition ??
      errors.phone ??
      errors.email;
    const contactInvalid = Boolean(errors.phone || errors.email);
    return fail(contactInvalid ? "invalid_contact" : "invalid_wish", first ?? "Vœu incomplet.");
  }

  const input = draftToInput(draft);
  if (!input) return fail("invalid_wish", "Vœu incomplet.");

  const message = cleanMessage(input.message);
  if (message.length === 0) return fail("invalid_wish", "Écrivez quelques mots pour commencer.");

  let to: string;
  if (channel === "whatsapp") {
    const digits = normalizePhone(phone);
    if (!digits) {
      return fail(
        "invalid_contact",
        "Entrez un numéro valide avec l’indicatif pays (ex. +243 812 345 678).",
      );
    }
    to = digits;
  } else {
    if (!isValidEmail(email)) {
      return fail("invalid_contact", "Entrez une adresse e-mail valide (ex. nom@exemple.com).");
    }
    to = email.trim();
  }

  const sender = draft.anonymous ? "" : cleanSingleLine(draft.sender, WISH_LIMITS.sender);
  const recipient = cleanSingleLine(draft.recipient, WISH_LIMITS.recipient);

  return {
    ok: true,
    value: {
      channel,
      to,
      token: encodeWish({
        ...input,
        message,
        sender: draft.anonymous ? undefined : sender,
        anonymous: draft.anonymous,
        recipient,
      }),
      wish: {
        ...input,
        message,
        sender: draft.anonymous ? undefined : sender,
        anonymous: draft.anonymous,
        recipient,
      },
    },
  };
}

export const ANONYMOUS_EMAIL_SUBJECT = "Un vœu vous attend sur BONANA";

/** Texte brut d'un e-mail anonyme : aucune identité ni coordonnée de l'expéditeur. */
export function buildAnonymousInvitationText(url: string): string {
  return [
    "Bonjour,",
    "",
    "Un vœu vous attend sur BONANA.",
    "",
    "Ouvrez-le ici :",
    url,
    "",
    "— BONANA, maison de vœux",
  ].join("\n");
}

/** Message WhatsApp anonyme envoyé depuis le compte BONANA : le lien, rien de plus. */
export function buildAnonymousWhatsAppText(url: string): string {
  return `💌 Un vœu vous attend sur BONANA. Ouvrez-le ici :\n${url}`;
}

/** Échappe les caractères sensibles avant injection dans le gabarit HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Gabarit HTML de l'e-mail anonyme : ivoire, encre et or, sans aucune donnée de l'expéditeur. */
export function buildAnonymousInvitationHtml(url: string): string {
  const safeUrl = escapeHtml(url);
  return [
    '<!doctype html>',
    '<html lang="fr">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>Un vœu vous attend sur BONANA</title>",
    "</head>",
    '<body style="margin:0;padding:0;background:#f5f0e8;color:#17120f;font-family:Arial,Helvetica,sans-serif;">',
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Un vœu vous attend sur BONANA — ouvrez-le en un clic.</div>',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0e8;">',
    "<tr><td align=\"center\" style=\"padding:32px 16px;\">",
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffaf4;border:1px solid #e2d6c7;">',
    "<tr><td style=\"padding:34px 36px 10px;\">",
    '<p style="margin:0;font-size:12px;font-weight:700;letter-spacing:0.28em;text-transform:uppercase;color:#ad844c;">BONANA — Maison de vœux</p>',
    '<h1 style="margin:18px 0 0;font-family:Georgia,\'Times New Roman\',serif;font-size:40px;line-height:1.06;font-weight:400;letter-spacing:-0.02em;color:#17120f;">Un vœu vous <em style="color:#a51c3b;">attend.</em></h1>',
    '<p style="margin:18px 0 0;font-size:15px;line-height:1.7;color:#6c5f56;">Quelqu’un vous a laissé des mots justes sur BONANA. Ouvrez le lien pour découvrir votre vœu — l’expéditeur reste dans le secret.</p>',
    "</td></tr>",
    "<tr><td style=\"padding:22px 36px 8px;\">",
    `<a href="${safeUrl}" style="display:inline-block;padding:15px 28px;background:#a51c3b;color:#fff8f2;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;text-decoration:none;">Ouvrir mon vœu</a>`,
    "</td></tr>",
    "<tr><td style=\"padding:12px 36px 30px;\">",
    '<p style="margin:0 0 6px;font-size:12px;color:#6c5f56;">Si le bouton ne fonctionne pas, copiez ce lien :</p>',
    `<p style="margin:0;font-size:12px;line-height:1.6;word-break:break-all;color:#a51c3b;"><a href="${safeUrl}" style="color:#a51c3b;">${safeUrl}</a></p>`,
    "</td></tr>",
    "<tr><td style=\"padding:18px 36px;border-top:1px solid #e2d6c7;\">",
    '<p style="margin:0;font-size:11px;line-height:1.6;color:#8a7c70;">Vous recevez cet e-mail car une personne vous a envoyé un vœu via BONANA. Aucune coordonnée de l’expéditeur ne vous est montrée et BONANA ne conserve ni votre adresse ni le contenu du vœu.</p>',
    "</td></tr>",
    "</table>",
    "</td></tr>",
    "</table>",
    "</body>",
    "</html>",
  ].join("");
}

/** Construit l'URL publique du vœu à partir de l'origine du site. */
export function buildDeliveryUrl(origin: string, token: string): string {
  return buildWishUrl(origin, token);
}

/** Ne garde qu'une URL http(s) absolue valide, sans slash final. */
function safeHttpBase(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname) return null;
    return `${url.origin}${url.pathname.replace(/\/+$/g, "")}`;
  } catch {
    return null;
  }
}

/**
 * Résout l'origine publique à utiliser dans les liens envoyés : le domaine
 * configuré prime, sinon celui de Vercel, sinon l'origine de la requête.
 * Une valeur mal formée est ignorée pour ne jamais expédier de lien cassé.
 */
export function resolveDeliveryOrigin(
  requestUrl: string,
  env: Record<string, string | undefined>,
): string {
  const configured = safeHttpBase(env.NEXT_PUBLIC_SITE_URL);
  if (configured) return configured;
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) {
    const candidate = /^https?:\/\//i.test(vercel)
      ? vercel
      : /^[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(vercel)
        ? `https://${vercel}`
        : null;
    const safe = candidate ? safeHttpBase(candidate) : null;
    if (safe) return safe;
  }
  return new URL(requestUrl).origin;
}

/** Refuse les appels venant d'un autre site quand l'en-tête Origin est présent. */
export function isAllowedOrigin(
  origin: string | null,
  host: string | null,
  siteUrl: string,
): boolean {
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    if (host && originHost === host) return true;
    if (originHost === new URL(siteUrl).host) return true;
    return false;
  } catch {
    return false;
  }
}

/** Réponse d'erreur normalisée de l'API d'envoi. */
export function sendErrorResponse(code: SendErrorCode, error: string) {
  return { ok: false as const, code, error };
}
