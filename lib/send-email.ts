// Envoi anonyme d'e-mails : BONANA expédie le lien du vœu depuis sa propre
// adresse, via Resend ou Brevo (API HTTP, sans dépendance). Le message ne
// contient aucune coordonnée de l'expéditeur.
import {
  ANONYMOUS_EMAIL_SUBJECT,
  buildAnonymousInvitationHtml,
  buildAnonymousInvitationText,
} from "./delivery.ts";
import { isValidEmail } from "./wish.ts";

export type EmailProvider = "resend" | "brevo";

export interface EmailConfig {
  provider: EmailProvider;
  apiKey: string;
  from: string;
  fromName: string;
}

export interface ProviderResult {
  ok: boolean;
  provider: string;
  error?: string;
}

/** Sépare « BONANA <voeux@exemple.com> » ou « voeux@exemple.com » en nom + adresse. */
export function parseMailFrom(value: string | undefined): { name: string; email: string } | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(.*)<([^<>]+)>$/);
  if (match) {
    const name = match[1].trim().replace(/^"|"$/g, "").trim() || "BONANA";
    const email = match[2].trim();
    return isValidEmail(email) ? { name, email } : null;
  }
  return isValidEmail(trimmed) ? { name: "BONANA", email: trimmed } : null;
}

/** Renvoie la configuration d'envoi si une clé et une adresse expéditrice sont fournies. */
export function getEmailConfig(env: Record<string, string | undefined> = process.env): EmailConfig | null {
  const sender = parseMailFrom(env.BONANA_MAIL_FROM);
  if (!sender) return null;
  const resendKey = env.RESEND_API_KEY?.trim();
  if (resendKey) {
    return {
      provider: "resend",
      apiKey: resendKey,
      from: `${sender.name} <${sender.email}>`,
      fromName: sender.name,
    };
  }
  const brevoKey = env.BREVO_API_KEY?.trim();
  if (brevoKey) {
    return {
      provider: "brevo",
      apiKey: brevoKey,
      from: sender.email,
      fromName: sender.name,
    };
  }
  return null;
}

export function isEmailConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return getEmailConfig(env) !== null;
}

/** Charge utile Resend : expéditeur BONANA, destinataire unique, texte + HTML. */
export function buildResendPayload(config: EmailConfig, to: string, url: string) {
  return {
    from: config.from,
    to: [to],
    subject: ANONYMOUS_EMAIL_SUBJECT,
    text: buildAnonymousInvitationText(url),
    html: buildAnonymousInvitationHtml(url),
  };
}

/** Charge utile Brevo : expéditeur nommé, destinataire unique, texte + HTML. */
export function buildBrevoPayload(config: EmailConfig, to: string, url: string) {
  return {
    sender: { name: config.fromName, email: config.from },
    to: [{ email: to }],
    subject: ANONYMOUS_EMAIL_SUBJECT,
    textContent: buildAnonymousInvitationText(url),
    htmlContent: buildAnonymousInvitationHtml(url),
  };
}

function friendlyEmailError(status: number): string {
  if (status === 401 || status === 403) {
    return "Le service d’envoi d’e-mails n’est pas encore autorisé. Copiez votre lien en attendant.";
  }
  if (status === 429) {
    return "Le service d’envoi d’e-mails est momentanément saturé. Réessayez dans un instant.";
  }
  return "L’e-mail n’a pas pu être envoyé. Réessayez ou copiez votre lien.";
}

export interface SendEmailOptions {
  to: string;
  url: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

/** Expédie l'e-mail anonyme via le fournisseur configuré. */
export async function sendAnonymousEmail({
  to,
  url,
  env = process.env,
  fetchImpl = fetch,
}: SendEmailOptions): Promise<ProviderResult> {
  const config = getEmailConfig(env);
  if (!config) {
    return {
      ok: false,
      provider: "none",
      error: "L’envoi anonyme d’e-mails n’est pas encore activé sur cette installation.",
    };
  }

  const endpoint =
    config.provider === "resend"
      ? "https://api.resend.com/emails"
      : "https://api.brevo.com/v3/smtp/email";
  const headers: Record<string, string> =
    config.provider === "resend"
      ? { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" }
      : { "api-key": config.apiKey, "Content-Type": "application/json", Accept: "application/json" };
  const body =
    config.provider === "resend"
      ? buildResendPayload(config, to, url)
      : buildBrevoPayload(config, to, url);

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) {
      return { ok: false, provider: config.provider, error: friendlyEmailError(response.status) };
    }
    return { ok: true, provider: config.provider };
  } catch {
    return {
      ok: false,
      provider: config.provider,
      error: "L’e-mail n’a pas pu être envoyé. Réessayez ou copiez votre lien.",
    };
  }
}
