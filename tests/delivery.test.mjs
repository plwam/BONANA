import test from "node:test";
import assert from "node:assert/strict";
import {
  ANONYMOUS_EMAIL_SUBJECT,
  buildAnonymousInvitationHtml,
  buildAnonymousInvitationText,
  buildAnonymousWhatsAppText,
  buildDeliveryUrl,
  escapeHtml,
  isAllowedOrigin,
  parseSendRequest,
  resolveDeliveryOrigin,
  sendErrorResponse,
} from "../lib/delivery.ts";
import { decodeWish } from "../lib/wish.ts";
import {
  consumeDailyQuota,
  consumeRateLimit,
  pruneRateLimitStore,
} from "../lib/rate-limit.ts";
import {
  buildBrevoPayload,
  buildResendPayload,
  getEmailConfig,
  isEmailConfigured,
  parseMailFrom,
  sendAnonymousEmail,
} from "../lib/send-email.ts";
import {
  buildWhatsAppCloudPayload,
  buildWhatsAppGatewayPayload,
  getWhatsAppConfig,
  isWhatsAppConfigured,
  sendAnonymousWhatsApp,
} from "../lib/send-whatsapp.ts";

const url = "https://bonanasky.vercel.app/w/eyJ2IjoxfQ";

const basePayload = {
  channel: "whatsapp",
  phone: "+243 812 345 678",
  email: "",
  relation: "amour",
  edition: "rouge",
  message: "Merci d’être là, tout simplement.",
  sender: "Paterne",
  anonymous: false,
  recipient: "Awa",
  date: "2027-01-01",
  website: "",
};

/* ----------------------------- Validation ----------------------------- */

test("parseSendRequest : WhatsApp valide, jeton reconstruit et numéro normalisé", () => {
  const result = parseSendRequest(basePayload);
  assert.equal(result.ok, true);
  assert.equal(result.value.channel, "whatsapp");
  assert.equal(result.value.to, "243812345678");
  const decoded = decodeWish(result.value.token);
  assert.equal(decoded.sender, "Paterne");
  assert.equal(decoded.recipient, "Awa");
  assert.equal(decoded.edition, "rouge");
  assert.equal(decoded.relation, "amour");
  assert.equal(decoded.date, "2027-01-01");
});

test("parseSendRequest : e-mail valide et expéditeur anonyme accepté", () => {
  const result = parseSendRequest({
    ...basePayload,
    channel: "email",
    email: "  awa@exemple.com ",
    phone: "",
    anonymous: true,
    sender: "",
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.to, "awa@exemple.com");
  const decoded = decodeWish(result.value.token);
  assert.equal(decoded.anonymous, true);
  assert.equal(decoded.sender, null);
});

test("parseSendRequest : refuse les charges invalides", () => {
  assert.equal(parseSendRequest(null).code, "invalid_payload");
  assert.equal(parseSendRequest({ ...basePayload, channel: "link" }).code, "invalid_payload");
  assert.equal(parseSendRequest({ ...basePayload, website: "https://spam.example" }).code, "honeypot");
  assert.equal(parseSendRequest({ ...basePayload, phone: "0812345678" }).code, "invalid_contact");
  assert.equal(
    parseSendRequest({ ...basePayload, channel: "email", email: "pas-un-email" }).code,
    "invalid_contact",
  );
  assert.equal(parseSendRequest({ ...basePayload, edition: "or" }).code, "invalid_wish");
  assert.equal(parseSendRequest({ ...basePayload, relation: "inconnu" }).code, "invalid_wish");
  assert.equal(
    parseSendRequest({ ...basePayload, anonymous: false, sender: "" }).code,
    "invalid_wish",
  );
  assert.equal(
    parseSendRequest({ ...basePayload, message: "x".repeat(281) }).code,
    "invalid_wish",
  );
});

test("parseSendRequest nettoie les formats de contact autour du champ", () => {
  const spaced = parseSendRequest({
    ...basePayload,
    channel: "email",
    email: "  awa@exemple.com  ",
    phone: "",
  });
  assert.equal(spaced.ok, true);
  assert.equal(spaced.value.to, "awa@exemple.com");

  const dashed = parseSendRequest({
    ...basePayload,
    phone: "+243 812-345-678",
  });
  assert.equal(dashed.ok, true);
  assert.equal(dashed.value.to, "243812345678");

  const missingDate = parseSendRequest({ ...basePayload, date: "" });
  assert.equal(missingDate.ok, true);
  const decoded = decodeWish(missingDate.value.token);
  assert.equal(decoded.date, null);
});

test("sendErrorResponse renvoie une erreur normalisee", () => {
  assert.deepEqual(sendErrorResponse("rate_limited", "Trop d’envois."), {
    ok: false,
    code: "rate_limited",
    error: "Trop d’envois.",
  });
});

test("parseSendRequest : n'accepte aucune URL ou identité injectée par le client", () => {
  const result = parseSendRequest({
    ...basePayload,
    url: "https://evil.example/phish",
    token: "eyJldmlsIjoxfQ",
    sender: "<script>alert(1)</script>",
  });
  assert.equal(result.ok, true);
  assert.notEqual(result.value.token, "eyJldmlsIjoxfQ");
  assert.equal(JSON.stringify(result.value.wish).includes("evil.example"), false);
});

/* ------------------------- Messages anonymes -------------------------- */

test("les messages anonymes ne contiennent que le lien, jamais l'expéditeur", () => {
  const text = buildAnonymousInvitationText(url);
  assert.match(text, /Un vœu vous attend sur BONANA/);
  assert.match(text, /Ouvrez-le ici :\nhttps:\/\/bonanasky\.vercel\.app\/w\/eyJ2IjoxfQ/);
  assert.doesNotMatch(text, /Paterne|Awa|243812|awa@/);

  const wa = buildAnonymousWhatsAppText(url);
  assert.match(wa, /Un vœu vous attend sur BONANA/);
  assert.ok(wa.includes(url));

  const html = buildAnonymousInvitationHtml(url);
  assert.ok(html.includes(`href="${escapeHtml(url)}"`));
  assert.match(html, /<!doctype html>/);
  assert.doesNotMatch(html, /Paterne|Awa/);
  assert.equal(ANONYMOUS_EMAIL_SUBJECT, "Un vœu vous attend sur BONANA");
});

test("escapeHtml neutralise les caractères sensibles", () => {
  assert.equal(
    escapeHtml(`<a href="x" onclick='y'>&</a>`),
    "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;",
  );
});

test("buildDeliveryUrl et resolveDeliveryOrigin choisissent la bonne origine", () => {
  assert.equal(buildDeliveryUrl("https://bonana.test/", "abc"), "https://bonana.test/w/abc");
  assert.equal(
    resolveDeliveryOrigin("http://localhost:3000/api/send", {
      NEXT_PUBLIC_SITE_URL: "https://bonanasky.vercel.app/",
    }),
    "https://bonanasky.vercel.app",
  );
  assert.equal(
    resolveDeliveryOrigin("http://localhost:3000/api/send", {
      VERCEL_PROJECT_PRODUCTION_URL: "bonanasky.vercel.app",
    }),
    "https://bonanasky.vercel.app",
  );
  assert.equal(
    resolveDeliveryOrigin("http://localhost:3077/api/send", {}),
    "http://localhost:3077",
  );
  assert.equal(
    resolveDeliveryOrigin("http://localhost:3077/api/send", {
      NEXT_PUBLIC_SITE_URL: "https://bonana.test/base/",
      VERCEL_PROJECT_PRODUCTION_URL: "bonanasky.vercel.app",
    }),
    "https://bonana.test/base",
  );
  assert.equal(
    resolveDeliveryOrigin("http://localhost:3077/api/send", {
      NEXT_PUBLIC_SITE_URL: "javascript:alert(1)",
      VERCEL_PROJECT_PRODUCTION_URL: "https://bonana-preview.vercel.app/",
    }),
    "https://bonana-preview.vercel.app",
  );
  assert.equal(
    resolveDeliveryOrigin("http://localhost:3077/api/send", {
      NEXT_PUBLIC_SITE_URL: "pas une url",
      VERCEL_PROJECT_PRODUCTION_URL: "ftp://interdit",
    }),
    "http://localhost:3077",
  );
});

test("isAllowedOrigin : accepte le même hôte et le domaine configuré, refuse le reste", () => {
  const site = "https://bonanasky.vercel.app";
  assert.equal(isAllowedOrigin(null, "localhost:3077", site), true);
  assert.equal(isAllowedOrigin("http://localhost:3077", "localhost:3077", site), true);
  assert.equal(isAllowedOrigin("https://bonanasky.vercel.app", "bonanasky.vercel.app", site), true);
  assert.equal(isAllowedOrigin("https://evil.example", "bonanasky.vercel.app", site), false);
  assert.equal(isAllowedOrigin("pas une url", "bonanasky.vercel.app", site), false);
});

/* ------------------------------ Débit -------------------------------- */

test("consumeRateLimit : autorise jusqu'à la limite puis bloque avec délai", () => {
  const store = new Map();
  const now = 1_000_000;
  assert.equal(consumeRateLimit(store, "ip", 3, 60_000, now).allowed, true);
  assert.equal(consumeRateLimit(store, "ip", 3, 60_000, now + 10).allowed, true);
  assert.equal(consumeRateLimit(store, "ip", 3, 60_000, now + 20).allowed, true);
  const blocked = consumeRateLimit(store, "ip", 3, 60_000, now + 30);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSeconds, 60);
  // Une autre clé n'est pas affectée.
  assert.equal(consumeRateLimit(store, "autre", 3, 60_000, now + 30).allowed, true);
  // Après expiration de la fenêtre, la clé est de nouveau autorisée.
  assert.equal(consumeRateLimit(store, "ip", 3, 60_000, now + 61_000).allowed, true);
});

test("consumeRateLimit : une limite nulle refuse tout", () => {
  const store = new Map();
  const result = consumeRateLimit(store, "ip", 0, 60_000, 1_000);
  assert.equal(result.allowed, false);
  assert.equal(result.remaining, 0);
});

test("pruneRateLimitStore supprime les clés expirées", () => {
  const store = new Map([
    ["ancienne", [1_000]],
    ["fraiche", [90_000]],
  ]);
  pruneRateLimitStore(store, 60_000, 120_000);
  assert.equal(store.has("ancienne"), false);
  assert.equal(store.has("fraiche"), true);
});

test("consumeDailyQuota : compte par jour et se remet à zéro", () => {
  const counter = { day: "", count: 0 };
  assert.equal(consumeDailyQuota(counter, 2, "2026-12-29").allowed, true);
  assert.equal(consumeDailyQuota(counter, 2, "2026-12-29").allowed, true);
  assert.equal(consumeDailyQuota(counter, 2, "2026-12-29").allowed, false);
  assert.equal(consumeDailyQuota(counter, 2, "2026-12-30").allowed, true);
  assert.equal(counter.count, 1);
});

/* ----------------------------- E-mail -------------------------------- */

test("parseMailFrom et getEmailConfig gèrent Resend, Brevo et l'absence de clé", () => {
  assert.deepEqual(parseMailFrom("BONANA <voeux@exemple.com>"), {
    name: "BONANA",
    email: "voeux@exemple.com",
  });
  assert.deepEqual(parseMailFrom("voeux@exemple.com"), {
    name: "BONANA",
    email: "voeux@exemple.com",
  });
  assert.equal(parseMailFrom("pas un email"), null);
  assert.equal(parseMailFrom(""), null);

  const resend = getEmailConfig({
    BONANA_MAIL_FROM: "BONANA <voeux@exemple.com>",
    RESEND_API_KEY: "re_test",
    BREVO_API_KEY: "xkeysib-test",
  });
  assert.equal(resend.provider, "resend");
  assert.equal(resend.apiKey, "re_test");

  const brevo = getEmailConfig({
    BONANA_MAIL_FROM: "voeux@exemple.com",
    BREVO_API_KEY: "xkeysib-test",
  });
  assert.equal(brevo.provider, "brevo");
  assert.equal(brevo.from, "voeux@exemple.com");

  assert.equal(isEmailConfigured({ BONANA_MAIL_FROM: "BONANA <voeux@exemple.com>" }), false);
  assert.equal(isEmailConfigured({ BONANA_MAIL_FROM: "invalide", RESEND_API_KEY: "re_test" }), false);
  assert.equal(
    isEmailConfigured({ BONANA_MAIL_FROM: "BONANA <voeux@exemple.com>", RESEND_API_KEY: "re_test" }),
    true,
  );
});

test("les charges utiles Resend et Brevo portent le message anonyme", () => {
  const config = {
    provider: "resend",
    apiKey: "re_test",
    from: "BONANA <voeux@exemple.com>",
    fromName: "BONANA",
  };
  const resend = buildResendPayload(config, "awa@exemple.com", url);
  assert.equal(resend.from, "BONANA <voeux@exemple.com>");
  assert.deepEqual(resend.to, ["awa@exemple.com"]);
  assert.equal(resend.subject, ANONYMOUS_EMAIL_SUBJECT);
  assert.ok(resend.text.includes(url));
  assert.ok(resend.html.includes(url));

  const brevo = buildBrevoPayload({ ...config, provider: "brevo", from: "voeux@exemple.com" }, "awa@exemple.com", url);
  assert.deepEqual(brevo.sender, { name: "BONANA", email: "voeux@exemple.com" });
  assert.deepEqual(brevo.to, [{ email: "awa@exemple.com" }]);
  assert.ok(brevo.htmlContent.includes(url));
  assert.equal(brevo.htmlContent.includes("Paterne"), false);
});

test("sendAnonymousEmail : appel Resend conforme et gestion des erreurs", async () => {
  const env = {
    BONANA_MAIL_FROM: "BONANA <voeux@exemple.com>",
    RESEND_API_KEY: "re_test",
  };
  const calls = [];
  const fetchImpl = async (endpoint, init) => {
    calls.push({ endpoint, init });
    return new Response(JSON.stringify({ id: "msg_1" }), { status: 200 });
  };
  const ok = await sendAnonymousEmail({ to: "awa@exemple.com", url, env, fetchImpl });
  assert.equal(ok.ok, true);
  assert.equal(ok.provider, "resend");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].endpoint, "https://api.resend.com/emails");
  assert.equal(calls[0].init.headers.Authorization, "Bearer re_test");
  const body = JSON.parse(calls[0].init.body);
  assert.deepEqual(body.to, ["awa@exemple.com"]);
  assert.equal(body.from, "BONANA <voeux@exemple.com>");

  const denied = await sendAnonymousEmail({
    to: "awa@exemple.com",
    url,
    env,
    fetchImpl: async () => new Response("{}", { status: 401 }),
  });
  assert.equal(denied.ok, false);
  assert.match(denied.error, /autorisé/);

  const throttled = await sendAnonymousEmail({
    to: "awa@exemple.com",
    url,
    env,
    fetchImpl: async () => new Response("{}", { status: 429 }),
  });
  assert.equal(throttled.ok, false);
  assert.match(throttled.error, /saturé/);

  const network = await sendAnonymousEmail({
    to: "awa@exemple.com",
    url,
    env,
    fetchImpl: async () => {
      throw new Error("offline");
    },
  });
  assert.equal(network.ok, false);
  assert.match(network.error, /pas pu être envoyé/);

  const missing = await sendAnonymousEmail({ to: "awa@exemple.com", url, env: {} });
  assert.equal(missing.ok, false);
  assert.equal(missing.provider, "none");
});

test("sendAnonymousEmail : Brevo utilise l'en-tête api-key", async () => {
  const env = {
    BONANA_MAIL_FROM: "voeux@exemple.com",
    BREVO_API_KEY: "xkeysib-test",
  };
  let captured;
  const result = await sendAnonymousEmail({
    to: "awa@exemple.com",
    url,
    env,
    fetchImpl: async (endpoint, init) => {
      captured = { endpoint, init };
      return new Response("{}", { status: 201 });
    },
  });
  assert.equal(result.ok, true);
  assert.equal(result.provider, "brevo");
  assert.equal(captured.endpoint, "https://api.brevo.com/v3/smtp/email");
  assert.equal(captured.init.headers["api-key"], "xkeysib-test");
  assert.deepEqual(JSON.parse(captured.init.body).to, [{ email: "awa@exemple.com" }]);
});

/* ---------------------------- WhatsApp ------------------------------- */

test("getWhatsAppConfig : passerelle prioritaire, sinon Cloud, sinon null", () => {
  const gateway = getWhatsAppConfig({
    WHATSAPP_GATEWAY_URL: "https://gateway.example/send",
    WHATSAPP_TOKEN: "tok",
    WHATSAPP_PHONE_NUMBER_ID: "123",
  });
  assert.equal(gateway.mode, "gateway");

  const cloud = getWhatsAppConfig({
    WHATSAPP_TOKEN: "tok",
    WHATSAPP_PHONE_NUMBER_ID: "123",
    WHATSAPP_TEMPLATE_NAME: "bonana_voeu",
  });
  assert.equal(cloud.mode, "cloud");
  assert.equal(cloud.templateName, "bonana_voeu");
  assert.equal(cloud.templateLang, "fr");
  assert.equal(cloud.apiVersion, "v21.0");

  assert.equal(getWhatsAppConfig({ WHATSAPP_TOKEN: "tok" }), null);
  assert.equal(isWhatsAppConfigured({}), false);
  assert.equal(isWhatsAppConfigured({ WHATSAPP_GATEWAY_URL: "http://insecure.example" }), false);
  assert.equal(isWhatsAppConfigured({ WHATSAPP_GATEWAY_URL: "http://localhost:4099/send" }), true);
  assert.equal(isWhatsAppConfigured({ WHATSAPP_GATEWAY_URL: "ftp://gateway.example/send" }), false);
  assert.equal(isWhatsAppConfigured({ WHATSAPP_TOKEN: "tok", WHATSAPP_PHONE_NUMBER_ID: "1" }), true);
});

test("buildWhatsAppCloudPayload : texte par défaut, modèle approuvé si configuré", () => {
  const textConfig = {
    mode: "cloud",
    token: "tok",
    phoneNumberId: "123",
    templateName: null,
    templateLang: "fr",
    apiVersion: "v21.0",
  };
  const text = buildWhatsAppCloudPayload(textConfig, "243812345678", url);
  assert.equal(text.type, "text");
  assert.equal(text.to, "243812345678");
  assert.equal(text.text.preview_url, true);
  assert.ok(text.text.body.includes(url));

  const template = buildWhatsAppCloudPayload(
    { ...textConfig, templateName: "bonana_voeu" },
    "243812345678",
    url,
  );
  assert.equal(template.type, "template");
  assert.equal(template.template.name, "bonana_voeu");
  assert.equal(template.template.language.code, "fr");
  assert.deepEqual(template.template.components[0].parameters, [{ type: "text", text: url }]);

  const gateway = buildWhatsAppGatewayPayload("243812345678", url);
  assert.equal(gateway.channel, "whatsapp");
  assert.equal(gateway.from, "BONANA");
  assert.ok(gateway.message.includes(url));
});

test("sendAnonymousWhatsApp : API Cloud, passerelle et erreurs", async () => {
  const cloudEnv = { WHATSAPP_TOKEN: "tok", WHATSAPP_PHONE_NUMBER_ID: "123" };
  const calls = [];
  const ok = await sendAnonymousWhatsApp({
    to: "243812345678",
    url,
    env: cloudEnv,
    fetchImpl: async (endpoint, init) => {
      calls.push({ endpoint, init });
      return new Response(JSON.stringify({ messages: [{ id: "wamid" }] }), { status: 200 });
    },
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.provider, "whatsapp-cloud");
  assert.equal(calls[0].endpoint, "https://graph.facebook.com/v21.0/123/messages");
  assert.equal(calls[0].init.headers.Authorization, "Bearer tok");
  const body = JSON.parse(calls[0].init.body);
  assert.equal(body.to, "243812345678");
  assert.equal(body.messaging_product, "whatsapp");

  const gatewayCalls = [];
  const viaGateway = await sendAnonymousWhatsApp({
    to: "243812345678",
    url,
    env: {
      WHATSAPP_GATEWAY_URL: "https://gateway.example/send",
      WHATSAPP_GATEWAY_TOKEN: "gw",
    },
    fetchImpl: async (endpoint, init) => {
      gatewayCalls.push({ endpoint, init });
      return new Response("{}", { status: 200 });
    },
  });
  assert.equal(viaGateway.ok, true);
  assert.equal(viaGateway.provider, "whatsapp-gateway");
  assert.equal(gatewayCalls[0].endpoint, "https://gateway.example/send");
  assert.equal(gatewayCalls[0].init.headers.Authorization, "Bearer gw");
  assert.equal(JSON.parse(gatewayCalls[0].init.body).to, "243812345678");

  const limited = await sendAnonymousWhatsApp({
    to: "243812345678",
    url,
    env: cloudEnv,
    fetchImpl: async () => new Response("{}", { status: 429 }),
  });
  assert.equal(limited.ok, false);
  assert.match(limited.error, /limite/);

  const unauthorized = await sendAnonymousWhatsApp({
    to: "243812345678",
    url,
    env: cloudEnv,
    fetchImpl: async () => new Response("{}", { status: 403 }),
  });
  assert.equal(unauthorized.ok, false);
  assert.match(unauthorized.error, /autorisé/);

  const network = await sendAnonymousWhatsApp({
    to: "243812345678",
    url,
    env: cloudEnv,
    fetchImpl: async () => {
      throw new Error("offline");
    },
  });
  assert.equal(network.ok, false);
  assert.match(network.error, /pas pu être envoyé/);

  const missing = await sendAnonymousWhatsApp({ to: "243812345678", url, env: {} });
  assert.equal(missing.ok, false);
  assert.equal(missing.provider, "none");
});
