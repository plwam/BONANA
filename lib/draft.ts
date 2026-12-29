// Brouillon local : le vœu en cours de rédaction est conservé dans le
// localStorage du navigateur (jamais sur un serveur) pour survivre à un
// rechargement ou à une fermeture d'onglet. Les coordonnées de livraison
// (téléphone, e-mail) ne sont jamais enregistrées.
import {
  WISH_LIMITS,
  cleanMessage,
  cleanSingleLine,
  isEditionId,
  isRelationId,
  type EditionId,
  type RelationId,
} from "./wish.ts";

export const DRAFT_STORAGE_KEY = "bonana-draft";
export const DRAFT_CHANGE_EVENT = "bonana-draft-change";
export const DRAFT_VERSION = 1 as const;

export interface DraftEntry {
  relation: RelationId | "";
  message: string;
  sender: string;
  anonymous: boolean;
  recipient: string;
  edition: EditionId;
}

export interface StoredDraft extends DraftEntry {
  v: typeof DRAFT_VERSION;
  savedAt: number;
}

export function isDraftWorthSaving(entry: Partial<DraftEntry>): boolean {
  const relation = entry.relation ?? "";
  const message = (entry.message ?? "").trim();
  const sender = (entry.sender ?? "").trim();
  const recipient = (entry.recipient ?? "").trim();
  return relation.length > 0 || message.length > 0 || sender.length > 0 || recipient.length > 0;
}

/** Sérialise un brouillon propre (borné aux limites du vœu) avec horodatage. */
export function serializeDraft(entry: DraftEntry, savedAt: number = Date.now()): string {
  const relation = entry.relation && isRelationId(entry.relation) ? entry.relation : "";
  const edition: EditionId = isEditionId(entry.edition) ? entry.edition : "ivoire";
  const stored: StoredDraft = {
    v: DRAFT_VERSION,
    relation,
    message: cleanMessage(entry.message),
    sender: cleanSingleLine(entry.sender, WISH_LIMITS.sender),
    anonymous: Boolean(entry.anonymous),
    recipient: cleanSingleLine(entry.recipient, WISH_LIMITS.recipient),
    edition,
    savedAt: Number.isFinite(savedAt) ? Math.trunc(savedAt) : Date.now(),
  };
  return JSON.stringify(stored);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Décode un brouillon stocké ; renvoie null si absent, corrompu ou hors version. */
export function parseStoredDraft(raw: string | null | undefined): StoredDraft | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 8192) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value) || value.v !== DRAFT_VERSION) return null;

  const relation =
    typeof value.relation === "string" && isRelationId(value.relation) ? value.relation : "";
  const edition: EditionId =
    typeof value.edition === "string" && isEditionId(value.edition) ? value.edition : "ivoire";
  const message = cleanMessage(typeof value.message === "string" ? value.message : "");
  const sender = cleanSingleLine(value.sender, WISH_LIMITS.sender);
  const recipient = cleanSingleLine(value.recipient, WISH_LIMITS.recipient);
  const anonymous = value.anonymous === true;
  const savedAt =
    typeof value.savedAt === "number" && Number.isFinite(value.savedAt)
      ? Math.trunc(value.savedAt)
      : 0;

  const draft: StoredDraft = {
    v: DRAFT_VERSION,
    relation,
    message,
    sender,
    anonymous,
    recipient,
    edition,
    savedAt,
  };
  return isDraftWorthSaving(draft) ? draft : null;
}

/* ----------------------- Accès navigateur ----------------------- */

let cachedRaw: string | null = null;
let cachedDraft: StoredDraft | null = null;

function localStorageOrNull(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Snapshot stable pour useSyncExternalStore : ne change que si le stockage change. */
export function getStoredDraftSnapshot(): StoredDraft | null {
  const storage = localStorageOrNull();
  if (!storage) return null;
  let raw: string | null = null;
  try {
    raw = storage.getItem(DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }
  if (raw === cachedRaw) return cachedDraft;
  cachedRaw = raw;
  cachedDraft = raw ? parseStoredDraft(raw) : null;
  return cachedDraft;
}

export const getServerDraftSnapshot = (): StoredDraft | null => null;

function notifyDraftChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(DRAFT_CHANGE_EVENT));
}

/** S'abonne aux changements du brouillon (même onglet et autres onglets). */
export function subscribeDraft(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === DRAFT_STORAGE_KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(DRAFT_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(DRAFT_CHANGE_EVENT, onChange);
  };
}

export function writeStoredDraft(entry: DraftEntry, savedAt: number = Date.now()): void {
  const storage = localStorageOrNull();
  if (!storage) return;
  try {
    storage.setItem(DRAFT_STORAGE_KEY, serializeDraft(entry, savedAt));
  } catch {
    /* stockage plein ou indisponible : le vœu reste dans le formulaire */
  }
  notifyDraftChange();
}

export function clearStoredDraft(): void {
  const storage = localStorageOrNull();
  if (!storage) return;
  try {
    storage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    /* rien à effacer */
  }
  notifyDraftChange();
}
