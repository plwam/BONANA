import {
  buildDeliveryUrl,
  isAllowedOrigin,
  parseSendRequest,
  resolveDeliveryOrigin,
  sendErrorResponse,
  type SendErrorCode,
} from "../../../lib/delivery.ts";
import {
  consumeDailyQuota,
  consumeRateLimit,
  pruneRateLimitStore,
  type DailyCounter,
} from "../../../lib/rate-limit.ts";
import { getEmailConfig, isEmailConfigured, sendAnonymousEmail } from "../../../lib/send-email.ts";
import {
  getWhatsAppConfig,
  isWhatsAppConfigured,
  sendAnonymousWhatsApp,
} from "../../../lib/send-whatsapp.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Compteurs en mémoire : protection par instance contre les rafales et les abus.
const burstStore = new Map<string, number[]>();
const sustainedStore = new Map<string, number[]>();
const dailyCounter: DailyCounter = { day: "", count: 0 };

const MINUTE = 60_000;
const TEN_MINUTES = 10 * MINUTE;
const BURST_LIMIT = 3;
const SUSTAINED_LIMIT = 8;

function dailyLimit(): number {
  const raw = Number.parseInt(process.env.BONANA_DAILY_SEND_LIMIT ?? "", 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 300;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function respond(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      ...extraHeaders,
    },
  });
}

function fail(code: SendErrorCode, error: string, status: number, extraHeaders?: Record<string, string>) {
  return respond(sendErrorResponse(code, error), status, extraHeaders);
}

const ALLOWED_METHODS = "POST, OPTIONS";

function methodNotAllowed() {
  return respond(
    { ok: false, code: "method_not_allowed", error: "Utilisez POST pour envoyer un vœu." },
    405,
    { Allow: ALLOWED_METHODS },
  );
}

/** Réponse CORS-preflight minimale : l'API n'accepte que la même origine. */
export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: ALLOWED_METHODS,
      "Cache-Control": "no-store",
    },
  });
}

export function GET() {
  return methodNotAllowed();
}

export function PUT() {
  return methodNotAllowed();
}

export function PATCH() {
  return methodNotAllowed();
}

export function DELETE() {
  return methodNotAllowed();
}

export async function POST(request: Request) {
  const origin = resolveDeliveryOrigin(request.url, process.env);

  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (!isAllowedOrigin(request.headers.get("origin"), host, origin)) {
    return fail("forbidden", "Origine non autorisée.", 403);
  }

  const contentLength = Number.parseInt(request.headers.get("content-length") ?? "0", 10);
  if (Number.isFinite(contentLength) && contentLength > 16_384) {
    return fail("invalid_payload", "Requête trop volumineuse.", 413);
  }

  const ip = clientIp(request);
  const burst = consumeRateLimit(burstStore, ip, BURST_LIMIT, MINUTE);
  if (!burst.allowed) {
    return fail(
      "rate_limited",
      "Trop d’envois en peu de temps. Réessayez dans un instant ou copiez votre lien.",
      429,
      {
        "Retry-After": String(burst.retryAfterSeconds),
        "X-RateLimit-Limit": String(BURST_LIMIT),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Window": String(MINUTE / 1000),
      },
    );
  }
  const sustained = consumeRateLimit(sustainedStore, ip, SUSTAINED_LIMIT, TEN_MINUTES);
  if (!sustained.allowed) {
    return fail(
      "rate_limited",
      "Trop d’envois en peu de temps. Réessayez dans quelques minutes ou copiez votre lien.",
      429,
      {
        "Retry-After": String(sustained.retryAfterSeconds),
        "X-RateLimit-Limit": String(SUSTAINED_LIMIT),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Window": String(TEN_MINUTES / 1000),
      },
    );
  }
  const rateHeaders = {
    "X-RateLimit-Limit": String(SUSTAINED_LIMIT),
    "X-RateLimit-Remaining": String(sustained.remaining),
    "X-RateLimit-Window": String(TEN_MINUTES / 1000),
  };

  if (burstStore.size > 500) pruneRateLimitStore(burstStore, MINUTE);
  if (sustainedStore.size > 500) pruneRateLimitStore(sustainedStore, TEN_MINUTES);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return fail("invalid_payload", "Requête invalide.", 400);
  }

  const parsed = parseSendRequest(payload);
  if (!parsed.ok) {
    const status = parsed.code === "honeypot" ? 400 : parsed.code === "invalid_payload" ? 400 : 422;
    return fail(parsed.code, parsed.error, status, rateHeaders);
  }

  const { channel, to, token } = parsed.value;
  const configured = channel === "whatsapp" ? isWhatsAppConfigured() : isEmailConfigured();
  if (!configured) {
    return fail(
      "not_configured",
      channel === "whatsapp"
        ? "L’envoi anonyme WhatsApp n’est pas encore activé sur cette installation."
        : "L’envoi anonyme d’e-mails n’est pas encore activé sur cette installation.",
      503,
      rateHeaders,
    );
  }

  const quota = consumeDailyQuota(dailyCounter, dailyLimit(), new Date().toISOString().slice(0, 10));
  if (!quota.allowed) {
    return fail(
      "global_limit",
      "La maison a beaucoup de vœux à livrer aujourd’hui. Réessayez demain ou copiez votre lien.",
      503,
      rateHeaders,
    );
  }

  const url = buildDeliveryUrl(origin, token);
  const result =
    channel === "whatsapp"
      ? await sendAnonymousWhatsApp({ to, url })
      : await sendAnonymousEmail({ to, url });

  if (!result.ok) {
    const providerName =
      channel === "whatsapp"
        ? getWhatsAppConfig()?.mode === "gateway"
          ? "whatsapp-gateway"
          : "whatsapp-cloud"
        : getEmailConfig()?.provider ?? "none";
    console.error(`[bonana][send] ${channel} via ${providerName} a échoué`);
    return fail(
      "provider_error",
      result.error ?? "L’envoi a échoué. Réessayez ou copiez votre lien.",
      502,
      rateHeaders,
    );
  }

  return respond({ ok: true, channel, provider: result.provider }, 200, rateHeaders);
}
