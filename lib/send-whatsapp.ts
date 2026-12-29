// Envoi anonyme WhatsApp : BONANA expédie le lien du vœu depuis son propre
// compte, via l'API WhatsApp Cloud (Meta) ou une passerelle HTTP configurée.
// Le destinataire ne voit ni le numéro ni le nom de l'expéditeur — juste le lien.
import { buildAnonymousWhatsAppText } from "./delivery.ts";
import type { ProviderResult } from "./send-email.ts";

export interface WhatsAppCloudConfig {
  mode: "cloud";
  token: string;
  phoneNumberId: string;
  templateName: string | null;
  templateLang: string;
  apiVersion: string;
}

export interface WhatsAppGatewayConfig {
  mode: "gateway";
  gatewayUrl: string;
  token: string | null;
}

export type WhatsAppConfig = WhatsAppCloudConfig | WhatsAppGatewayConfig;

const DEFAULT_API_VERSION = "v21.0";
const DEFAULT_TEMPLATE_LANG = "fr";

/** Seules les passerelles HTTPS sont acceptées, ou localhost en développement. */
export function isAllowedGatewayUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return true;
    if (url.protocol !== "http:") return false;
    return url.hostname === "localhost" || url.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

/** Configuration d'envoi : la passerelle générique prime, sinon l'API Cloud Meta. */
export function getWhatsAppConfig(
  env: Record<string, string | undefined> = process.env,
): WhatsAppConfig | null {
  const gatewayUrl = env.WHATSAPP_GATEWAY_URL?.trim();
  if (gatewayUrl && isAllowedGatewayUrl(gatewayUrl)) {
    return {
      mode: "gateway",
      gatewayUrl,
      token: env.WHATSAPP_GATEWAY_TOKEN?.trim() || null,
    };
  }
  const token = env.WHATSAPP_TOKEN?.trim();
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!token || !phoneNumberId) return null;
  return {
    mode: "cloud",
    token,
    phoneNumberId,
    templateName: env.WHATSAPP_TEMPLATE_NAME?.trim() || null,
    templateLang: env.WHATSAPP_TEMPLATE_LANG?.trim() || DEFAULT_TEMPLATE_LANG,
    apiVersion: env.WHATSAPP_API_VERSION?.trim() || DEFAULT_API_VERSION,
  };
}

export function isWhatsAppConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return getWhatsAppConfig(env) !== null;
}

/** Charge utile de l'API WhatsApp Cloud : modèle approuvé si fourni, texte sinon. */
export function buildWhatsAppCloudPayload(
  config: WhatsAppCloudConfig,
  to: string,
  url: string,
) {
  const base = {
    messaging_product: "whatsapp" as const,
    recipient_type: "individual" as const,
    to,
  };
  if (config.templateName) {
    return {
      ...base,
      type: "template" as const,
      template: {
        name: config.templateName,
        language: { code: config.templateLang },
        components: [
          {
            type: "body" as const,
            parameters: [{ type: "text" as const, text: url }],
          },
        ],
      },
    };
  }
  return {
    ...base,
    type: "text" as const,
    text: {
      preview_url: true,
      body: buildAnonymousWhatsAppText(url),
    },
  };
}

/** Charge utile de la passerelle générique (services d'envoi WhatsApp tiers). */
export function buildWhatsAppGatewayPayload(to: string, url: string) {
  return {
    channel: "whatsapp" as const,
    from: "BONANA",
    to,
    url,
    message: buildAnonymousWhatsAppText(url),
  };
}

function friendlyWhatsAppError(status: number): string {
  if (status === 401 || status === 403) {
    return "Le service WhatsApp de BONANA n’est pas encore autorisé. Copiez votre lien en attendant.";
  }
  if (status === 429) {
    return "WhatsApp limite momentanément les envois. Réessayez dans un instant.";
  }
  return "Le message WhatsApp n’a pas pu être envoyé. Réessayez ou copiez votre lien.";
}

export interface SendWhatsAppOptions {
  to: string;
  url: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

/** Expédie le message WhatsApp anonyme via le service configuré. */
export async function sendAnonymousWhatsApp({
  to,
  url,
  env = process.env,
  fetchImpl = fetch,
}: SendWhatsAppOptions): Promise<ProviderResult> {
  const config = getWhatsAppConfig(env);
  if (!config) {
    return {
      ok: false,
      provider: "none",
      error: "L’envoi anonyme WhatsApp n’est pas encore activé sur cette installation.",
    };
  }

  let endpoint: string;
  let headers: Record<string, string>;
  let body: unknown;
  let provider: string;

  if (config.mode === "cloud") {
    endpoint = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;
    headers = {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    };
    body = buildWhatsAppCloudPayload(config, to, url);
    provider = "whatsapp-cloud";
  } else {
    endpoint = config.gatewayUrl;
    headers = { "Content-Type": "application/json" };
    if (config.token) headers.Authorization = `Bearer ${config.token}`;
    body = buildWhatsAppGatewayPayload(to, url);
    provider = "whatsapp-gateway";
  }

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) {
      return { ok: false, provider, error: friendlyWhatsAppError(response.status) };
    }
    return { ok: true, provider };
  } catch {
    return {
      ok: false,
      provider,
      error: "Le message WhatsApp n’a pas pu être envoyé. Réessayez ou copiez votre lien.",
    };
  }
}
