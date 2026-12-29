// Cœur fonctionnel de BONANA : un vœu est un petit objet JSON glissé dans
// l'URL (/w/<token>). Aucune base de données, aucun compte, aucun secret :
// le lien suffit pour que le destinataire découvre le message.

export const WISH_VERSION = 1 as const;
export const WISH_PATH_PREFIX = "/w/";

export const RELATION_IDS = [
  "crush",
  "amour",
  "famille",
  "friend",
  "bestfriend",
  "collegue",
  "fratrie",
  "groupe",
  "moi",
] as const;

export type RelationId = (typeof RELATION_IDS)[number];

export const EDITION_IDS = ["ivoire", "minuit", "rouge", "aurore"] as const;

export type EditionId = (typeof EDITION_IDS)[number];

export type DeliveryChannel = "link" | "whatsapp" | "email";

export type ToneId = "amour" | "motivation" | "amitie" | "famille";

export const WISH_LIMITS = {
  sender: 40,
  recipient: 40,
  message: 280,
} as const;

export interface WishDraft {
  relation: RelationId | "";
  message: string;
  sender: string;
  anonymous: boolean;
  recipient: string;
  edition: EditionId;
  date: string;
}

export interface WishInput {
  relation: RelationId;
  edition: EditionId;
  message: string;
  sender?: string;
  anonymous?: boolean;
  recipient?: string;
  date?: string;
  /** Vœu collectif : le lien est destiné à être partagé publiquement (groupe WhatsApp…). */
  public?: boolean;
}

/** Forme compacte sérialisée dans le lien : des clés d'une lettre pour limiter la longueur. */
export interface WishPayload {
  v: 1;
  t: RelationId;
  e: EditionId;
  m: string;
  n?: string;
  a?: 1;
  r?: string;
  d?: string;
  p?: 1;
}

export interface DecodedWish {
  message: string;
  relation: RelationId;
  edition: EditionId;
  sender: string | null;
  anonymous: boolean;
  recipient: string | null;
  date: string | null;
  isPublic: boolean;
}

export interface ContactDetails {
  phone?: string;
  email?: string;
}

export interface ValidationErrors {
  relation?: string;
  message?: string;
  sender?: string;
  recipient?: string;
  edition?: string;
  phone?: string;
  email?: string;
}

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isRelationId(value: unknown): value is RelationId {
  return typeof value === "string" && (RELATION_IDS as readonly string[]).includes(value);
}

export function isEditionId(value: unknown): value is EditionId {
  return typeof value === "string" && (EDITION_IDS as readonly string[]).includes(value);
}

/** Nettoie un champ sur une ligne (nom, prénom, destinataire). */
export function cleanSingleLine(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFC")
    .replace(CONTROL_CHARS, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}

/** Nettoie un message en préservant les retours à la ligne utiles. */
export function cleanMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(CONTROL_CHARS, "")
    .split("\n")
    .map((line) => line.replace(/[ \t]{2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, WISH_LIMITS.message)
    .trim();
}

/** Normalise une date au format AAAA-MM-JJ, ou renvoie null si elle est invalide. */
export function normalizeDate(value: unknown): string | null {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return null;
  const parsed = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10) === value ? value : null;
}

/** Date du jour au format AAAA-MM-JJ (utilisée par le formulaire). */
export function todayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array | null {
  if (value.length === 0 || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  const padded =
    value.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (value.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    return null;
  }
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

/** Transforme un vœu en jeton URL-safe (base64url de JSON UTF-8 compact). */
export function encodeWish(input: WishInput): string {
  const anonymous = Boolean(input.anonymous);
  const sender = anonymous ? "" : cleanSingleLine(input.sender, WISH_LIMITS.sender);
  const payload: WishPayload = {
    v: WISH_VERSION,
    t: input.relation,
    e: input.edition,
    m: cleanMessage(input.message),
  };
  if (sender) payload.n = sender;
  if (anonymous) payload.a = 1;
  const recipient = cleanSingleLine(input.recipient, WISH_LIMITS.recipient);
  if (recipient) payload.r = recipient;
  const date = normalizeDate(input.date);
  if (date) payload.d = date;
  if (Boolean(input.public) || input.relation === "groupe") payload.p = 1;
  return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Décode et valide un jeton. Renvoie null pour tout jeton absent, corrompu,
 * trop long ou incohérent — la page destinataire affiche alors un écran de repli.
 */
export function decodeWish(token: string): DecodedWish | null {
  if (typeof token !== "string" || token.length === 0 || token.length > 4096) {
    return null;
  }

  const bytes = base64UrlToBytes(token);
  if (!bytes) return null;

  let rawText: string;
  try {
    rawText = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }

  let raw: unknown;
  try {
    raw = JSON.parse(rawText);
  } catch {
    return null;
  }

  if (!isRecord(raw) || raw.v !== WISH_VERSION) return null;
  if (!isRelationId(raw.t) || !isEditionId(raw.e) || typeof raw.m !== "string") {
    return null;
  }

  const message = cleanMessage(raw.m);
  if (message.length === 0) return null;

  const anonymous = raw.a === 1 || raw.a === true;
  let sender: string | null = null;
  if (!anonymous) {
    sender = cleanSingleLine(raw.n, WISH_LIMITS.sender);
    if (!sender) return null;
  }

  const recipientRaw =
    typeof raw.r === "string" ? cleanSingleLine(raw.r, WISH_LIMITS.recipient) : "";

  return {
    message,
    relation: raw.t,
    edition: raw.e,
    sender,
    anonymous,
    recipient: recipientRaw || null,
    date: normalizeDate(raw.d),
    isPublic: raw.p === 1 || raw.p === true || raw.t === "groupe",
  };
}

/** Valide le brouillon complet avant de fabriquer le lien ou d'ouvrir un partage. */
export function validateDraft(
  draft: WishDraft,
  channel: DeliveryChannel = "link",
  contact: ContactDetails = {},
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!draft.relation || !isRelationId(draft.relation)) {
    errors.relation = "Choisissez le lien qui vous unit.";
  }

  const message = cleanMessage(draft.message);
  if (message.length === 0) {
    errors.message = "Écrivez quelques mots pour commencer.";
  } else if (message.length < 3) {
    errors.message = "Un peu plus de mots, pour que le vœu prenne son envol.";
  } else if (draft.message.length > WISH_LIMITS.message) {
    errors.message = `Le message ne doit pas dépasser ${WISH_LIMITS.message} caractères.`;
  }

  if (!draft.anonymous) {
    const sender = cleanSingleLine(draft.sender, WISH_LIMITS.sender);
    if (sender.length === 0) {
      errors.sender = "Indiquez votre prénom, ou cochez « Anonyme ».";
    } else if (sender.length < 2) {
      errors.sender = "Votre prénom doit contenir au moins 2 caractères.";
    }
  }

  const recipient = cleanSingleLine(draft.recipient, WISH_LIMITS.recipient);
  if (draft.recipient.trim().length > 0 && recipient.length < 2) {
    errors.recipient = "Le prénom du destinataire doit contenir au moins 2 caractères.";
  }

  if (!isEditionId(draft.edition)) {
    errors.edition = "Choisissez un écrin pour votre vœu.";
  }

  if (channel === "whatsapp" && normalizePhone(contact.phone) === null) {
    errors.phone = "Entrez un numéro valide avec l'indicatif pays (ex. +243 812 345 678).";
  }

  if (channel === "email" && !isValidEmail(contact.email ?? "")) {
    errors.email = "Entrez une adresse e-mail valide (ex. nom@exemple.com).";
  }

  return errors;
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Object.values(errors).some(Boolean);
}

/** Retire les séparateurs et normalise un numéro international (sans le +). */
export function normalizePhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let raw = value.trim().replace(/[\s.\-()/]/g, "");
  if (raw.startsWith("+")) raw = raw.slice(1);
  else if (raw.startsWith("00")) raw = raw.slice(2);
  if (!/^\d+$/.test(raw)) return null;
  if (raw.startsWith("0")) return null;
  if (raw.length < 8 || raw.length > 15) return null;
  return raw;
}

export function isValidEmail(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const email = value.trim();
  if (email.length === 0 || email.length > 254 || /\s/.test(email)) return false;
  return /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(
    email,
  );
}

export function buildWishUrl(origin: string, token: string): string {
  const base = origin.replace(/\/+$/g, "");
  return `${base}${WISH_PATH_PREFIX}${token}`;
}

export function buildWhatsAppUrl(phone: unknown, text: string): string | null {
  const digits = normalizePhone(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Lien de partage WhatsApp générique (sans destinataire imposé) pour un texte donné. */
export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** Lien de partage e-mail générique (sans destinataire) pour un objet et un corps donnés. */
export function buildMailtoShareUrl(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildMailtoUrl(email: unknown, subject: string, body: string): string | null {
  if (!isValidEmail(email)) return null;
  return `mailto:${String(email).trim()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export interface ShareIdentity {
  sender: string | null;
  anonymous: boolean;
  recipient?: string | null;
  isPublic?: boolean;
}

export function senderLabel(identity: Pick<ShareIdentity, "sender" | "anonymous">): string {
  if (identity.anonymous || !identity.sender) return "Quelqu'un qui pense à toi";
  return identity.sender;
}

/** Texte prêt à coller dans WhatsApp ou dans le corps d'un e-mail. */
export function buildInvitationText(
  identity: ShareIdentity & { message: string },
  url: string,
): string {
  if (identity.isPublic) {
    return [
      "💌 Un vœu pour tout le groupe :",
      "",
      `« ${identity.message} »`,
      "",
      "Chaque membre peut l’ouvrir ici :",
      url,
    ].join("\n");
  }
  const signature = senderLabel(identity);
  return [
    `💌 ${signature} t'a laissé un vœu :`,
    "",
    `« ${identity.message} »`,
    "",
    "Découvre-le ici :",
    url,
  ].join("\n");
}

export function buildEmailSubject(
  identity: Pick<ShareIdentity, "sender" | "anonymous" | "isPublic">,
): string {
  if (identity.isPublic) return "Un vœu pour tout le groupe";
  if (identity.anonymous || !identity.sender) return "Un vœu rien que pour toi";
  return `${identity.sender} t'a écrit un vœu`;
}

export function buildEmailBody(
  identity: ShareIdentity & { message: string },
  url: string,
): string {
  const greeting = identity.recipient
    ? `Bonjour ${identity.recipient},`
    : identity.isPublic
      ? "Bonjour à tous,"
      : "Bonjour,";
  return [
    greeting,
    "",
    buildInvitationText(identity, url),
    "",
    "— BONANA, maison de vœux",
  ].join("\n");
}

/** Formate une date ISO en français lisible ; renvoie une chaîne vide si invalide. */
export function formatWishDate(value: string | null): string {
  const iso = normalizeDate(value);
  if (!iso) return "";
  const date = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function truncateText(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

export function draftToInput(draft: WishDraft): WishInput | null {
  if (!draft.relation || !isRelationId(draft.relation) || !isEditionId(draft.edition)) {
    return null;
  }
  return {
    relation: draft.relation,
    edition: draft.edition,
    message: draft.message,
    sender: draft.anonymous ? undefined : draft.sender,
    anonymous: draft.anonymous,
    recipient: draft.recipient,
    date: draft.date,
    public: draft.relation === "groupe",
  };
}
