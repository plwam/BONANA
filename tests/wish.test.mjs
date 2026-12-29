import test from "node:test";
import assert from "node:assert/strict";
import {
  EDITION_IDS,
  RELATION_IDS,
  WISH_LIMITS,
  buildEmailBody,
  buildEmailSubject,
  buildInvitationText,
  buildMailtoUrl,
  buildWhatsAppUrl,
  buildWishUrl,
  cleanMessage,
  cleanSingleLine,
  decodeWish,
  draftToInput,
  encodeWish,
  formatWishDate,
  hasErrors,
  isValidEmail,
  normalizeDate,
  normalizePhone,
  senderLabel,
  todayIso,
  truncateText,
  validateDraft,
} from "../lib/wish.ts";

const baseDraft = {
  relation: "crush",
  message: "Tu rends mes journées plus lumineuses sans même essayer.",
  sender: "Paterne",
  anonymous: false,
  recipient: "Awa",
  edition: "ivoire",
  date: "2026-12-29",
};

test("encodeWish puis decodeWish : aller-retour complet avec accents et emoji", () => {
  const token = encodeWish({
    ...baseDraft,
    message: "Bonne année 2027 ✨\nQue chaque jour soit une victoire douce.",
  });
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  const decoded = decodeWish(token);
  assert.ok(decoded);
  assert.equal(decoded.relation, "crush");
  assert.equal(decoded.edition, "ivoire");
  assert.equal(decoded.sender, "Paterne");
  assert.equal(decoded.anonymous, false);
  assert.equal(decoded.recipient, "Awa");
  assert.equal(decoded.date, "2026-12-29");
  assert.equal(decoded.message, "Bonne année 2027 ✨\nQue chaque jour soit une victoire douce.");
});

test("encodeWish anonyme : le nom n'est pas inclus et le décodage le marque anonyme", () => {
  const token = encodeWish({ ...baseDraft, anonymous: true, sender: "Ne doit pas fuiter" });
  const decoded = decodeWish(token);
  assert.ok(decoded);
  assert.equal(decoded.anonymous, true);
  assert.equal(decoded.sender, null);
  assert.ok(!token.includes("fuiter"));
});

test("encodeWish marque un voeu de groupe comme public et reste compatible", () => {
  const groupToken = encodeWish({
    relation: "groupe",
    edition: "aurore",
    message: "Bonjour à tous et bonne année !",
    sender: "Lina",
  });
  const raw = JSON.parse(Buffer.from(groupToken, "base64url").toString("utf8"));
  assert.equal(raw.t, "groupe");
  assert.equal(raw.p, 1);
  const decoded = decodeWish(groupToken);
  assert.equal(decoded?.isPublic, true);
  assert.equal(decoded?.relation, "groupe");

  const privateToken = encodeWish(baseDraft);
  assert.equal(decodeWish(privateToken)?.isPublic, false);
  assert.equal(
    decodeWish(encodeWish({ ...baseDraft, public: true }))?.isPublic,
    true,
  );

  // Un jeton « groupe » émis avant l’ajout du marqueur reste un vœu public.
  const legacy = Buffer.from(
    JSON.stringify({ v: 1, t: "groupe", e: "ivoire", m: "Coucou tout le monde", n: "Lina" }),
  ).toString("base64url");
  assert.equal(decodeWish(legacy)?.isPublic, true);
});

test("encodeWish sans destinataire ni date reste compact et valide", () => {
  const token = encodeWish({
    relation: "friend",
    edition: "minuit",
    message: "Merci d'être là, tout simplement.",
    sender: "Lina",
    anonymous: false,
  });
  const decoded = decodeWish(token);
  assert.ok(decoded);
  assert.equal(decoded.recipient, null);
  assert.equal(decoded.date, null);
  assert.equal(decoded.sender, "Lina");
});

test("decodeWish rejette les jetons vides, corrompus, trop longs ou mal formés", () => {
  assert.equal(decodeWish(""), null);
  assert.equal(decodeWish("!!!!"), null);
  assert.equal(decodeWish("a"), null);
  assert.equal(decodeWish("x".repeat(5000)), null);
  assert.equal(decodeWish("YWJjZA"), null);
  const longPayload = Buffer.from(JSON.stringify({ v: 1, t: "crush", e: "ivoire", m: "x".repeat(5000) })).toString("base64url");
  assert.equal(decodeWish(longPayload), null);
});

test("decodeWish rejette les versions, relations, éditions et messages invalides", () => {
  const make = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  assert.equal(decodeWish(make({ v: 2, t: "crush", e: "ivoire", m: "Coucou", n: "Lina" })), null);
  assert.equal(decodeWish(make({ v: 1, t: "inconnu", e: "ivoire", m: "Coucou", n: "Lina" })), null);
  assert.equal(decodeWish(make({ v: 1, t: "crush", e: "neon", m: "Coucou", n: "Lina" })), null);
  assert.equal(decodeWish(make({ v: 1, t: "crush", e: "ivoire", m: "   ", n: "Lina" })), null);
  assert.equal(decodeWish(make({ v: 1, t: "crush", e: "ivoire", m: "Coucou" })), null);
  assert.equal(decodeWish(make({ v: 1, t: "crush", e: "ivoire", m: "Coucou", n: "" })), null);
  assert.equal(decodeWish(make({ v: 1, t: "crush", e: "ivoire", m: "Coucou", a: true }))?.sender, null);
});

test("decodeWish accepte un jeton minimal anonyme et borne les champs", () => {
  const make = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const decoded = decodeWish(
    make({
      v: 1,
      t: "famille",
      e: "aurore",
      m: "  Bonjour\r\n\r\n\r\n\r\nBisous  ",
      a: true,
      r: "  Maman  ",
      d: "2026-13-99",
    }),
  );
  assert.ok(decoded);
  assert.equal(decoded.message, "Bonjour\n\nBisous");
  assert.equal(decoded.recipient, "Maman");
  assert.equal(decoded.date, null);
});

test("toutes les relations et éditions déclarées sont encodables", () => {
  for (const relation of RELATION_IDS) {
    for (const edition of EDITION_IDS) {
      const decoded = decodeWish(
        encodeWish({ relation, edition, message: "Un mot pour toi.", sender: "Lina" }),
      );
      assert.equal(decoded?.relation, relation);
      assert.equal(decoded?.edition, edition);
    }
  }
});

test("cleanSingleLine et cleanMessage nettoient sans trahir le sens", () => {
  assert.equal(cleanSingleLine("  Paterne   Lwanzopaterne  ", 40), "Paterne Lwanzopaterne");
  assert.equal(cleanSingleLine("Paterne", 4), "Pate");
  assert.equal(cleanSingleLine("a\u0000b", 40), "ab");
  assert.equal(cleanMessage("  Salut  \n\n\n\n  toi  "), "Salut\n\ntoi");
  assert.equal(cleanMessage("x".repeat(400)).length, WISH_LIMITS.message);
  assert.equal(cleanSingleLine(42, 40), "");
});

test("normalizePhone accepte les formats internationaux et rejette les numéros locaux", () => {
  assert.equal(normalizePhone("+243 812 345 678"), "243812345678");
  assert.equal(normalizePhone("00 33 6 12 34 56 78"), "33612345678");
  assert.equal(normalizePhone("(243) 812-345-678"), "243812345678");
  assert.equal(normalizePhone("0812345678"), null);
  assert.equal(normalizePhone("+123"), null);
  assert.equal(normalizePhone("abc"), null);
  assert.equal(normalizePhone("+2438123456789012345"), null);
  assert.equal(normalizePhone(undefined), null);
});

test("isValidEmail reconnaît les adresses usuelles et rejette les fantaisies", () => {
  assert.equal(isValidEmail("bonjour@bonana.app"), true);
  assert.equal(isValidEmail("prenom.nom+voix@exemple.co.uk"), true);
  assert.equal(isValidEmail("bonjour@bonana"), false);
  assert.equal(isValidEmail("bonjour bonana.app"), false);
  assert.equal(isValidEmail(""), false);
  assert.equal(isValidEmail("a@b.c"), false);
  assert.equal(isValidEmail(null), false);
});

test("validateDraft signale les champs manquants puis accepte un brouillon complet", () => {
  const empty = validateDraft({
    relation: "",
    message: "",
    sender: "",
    anonymous: false,
    recipient: "",
    edition: "ivoire",
    date: "2026-12-29",
  });
  assert.equal(hasErrors(empty), true);
  assert.ok(empty.relation);
  assert.ok(empty.message);
  assert.ok(empty.sender);

  assert.equal(hasErrors(validateDraft(baseDraft)), false);

  const errors = validateDraft({ ...baseDraft, message: "  ", recipient: "A" });
  assert.ok(errors.message);
  assert.ok(errors.recipient);

  const tooLong = validateDraft({ ...baseDraft, message: "a".repeat(281) });
  assert.ok(tooLong.message);
});

test("validateDraft gère l'anonymat et les canaux WhatsApp et e-mail", () => {
  const anonymous = { ...baseDraft, anonymous: true, sender: "" };
  assert.equal(hasErrors(validateDraft(anonymous)), false);

  const waMissing = validateDraft(baseDraft, "whatsapp", { phone: "0812" });
  assert.ok(waMissing.phone);
  assert.equal(
    hasErrors(validateDraft(baseDraft, "whatsapp", { phone: "+243 812 345 678" })),
    false,
  );

  const mailMissing = validateDraft(baseDraft, "email", { email: "pas-un-email" });
  assert.ok(mailMissing.email);
  assert.equal(hasErrors(validateDraft(baseDraft, "email", { email: "awa@exemple.com" })), false);
});

test("draftToInput renvoie null si la relation manque et mappe les champs", () => {
  assert.equal(draftToInput({ ...baseDraft, relation: "" }), null);
  const input = draftToInput(baseDraft);
  assert.ok(input);
  assert.equal(input.relation, "crush");
  assert.equal(input.sender, "Paterne");
  assert.equal(input.public, false);
  assert.equal(draftToInput({ ...baseDraft, anonymous: true, sender: "Secret" })?.sender, undefined);
  const groupInput = draftToInput({ ...baseDraft, relation: "groupe", recipient: "" });
  assert.equal(groupInput?.public, true);
  assert.equal(groupInput?.relation, "groupe");
});

test("construction des liens de partage", () => {
  assert.equal(buildWishUrl("https://bonanasky.vercel.app/", "ABC"), "https://bonanasky.vercel.app/w/ABC");
  assert.equal(
    buildWhatsAppUrl("+243 812 345 678", "Bonjour Awa & cie"),
    "https://wa.me/243812345678?text=Bonjour%20Awa%20%26%20cie",
  );
  assert.equal(buildWhatsAppUrl("0812", "test"), null);
  const mailto = buildMailtoUrl("awa@exemple.com", "Un vœu", "Ligne 1\nLigne 2");
  assert.ok(mailto?.startsWith("mailto:awa@exemple.com?subject="));
  assert.ok(mailto?.includes("body=Ligne%201%0ALigne%202"));
  assert.equal(buildMailtoUrl("invalide", "x", "y"), null);
});

test("textes d'invitation, objet et corps d'e-mail", () => {
  const identity = { sender: "Paterne", anonymous: false, recipient: "Awa" };
  assert.equal(senderLabel(identity), "Paterne");
  assert.equal(senderLabel({ sender: null, anonymous: true }), "Quelqu'un qui pense à toi");
  assert.equal(buildEmailSubject(identity), "Paterne t'a écrit un vœu");
  assert.equal(buildEmailSubject({ sender: null, anonymous: true }), "Un vœu rien que pour toi");

  const text = buildInvitationText({ ...identity, message: "Bonne année !" }, "https://x.test/w/T");
  assert.ok(text.includes("Paterne t'a laissé un vœu"));
  assert.ok(text.includes("« Bonne année ! »"));
  assert.ok(text.includes("https://x.test/w/T"));

  const body = buildEmailBody({ ...identity, message: "Bonne année !" }, "https://x.test/w/T");
  assert.ok(body.startsWith("Bonjour Awa,"));
  assert.ok(body.endsWith("— BONANA, maison de vœux"));

  const groupIdentity = { sender: "Paterne", anonymous: false, recipient: "", isPublic: true };
  assert.equal(buildEmailSubject(groupIdentity), "Un vœu pour tout le groupe");
  const groupText = buildInvitationText(
    { ...groupIdentity, message: "Bonne année à vous tous !" },
    "https://x.test/w/G",
  );
  assert.ok(groupText.startsWith("💌 Un vœu pour tout le groupe :"));
  assert.ok(groupText.includes("Chaque membre peut l’ouvrir ici :"));
  assert.ok(groupText.includes("https://x.test/w/G"));
  const groupBody = buildEmailBody(
    { ...groupIdentity, message: "Bonne année à vous tous !" },
    "https://x.test/w/G",
  );
  assert.ok(groupBody.startsWith("Bonjour à tous,"));
});

test("formatage des dates et troncature des textes", () => {
  assert.equal(formatWishDate("2026-12-29"), "29 décembre 2026");
  assert.equal(formatWishDate("n'importe quoi"), "");
  assert.equal(formatWishDate(null), "");
  assert.equal(normalizeDate("2026-02-30"), null);
  assert.equal(todayIso(new Date(2027, 0, 5)), "2027-01-05");
  assert.equal(truncateText("Un message très long à couper", 12), "Un message…");
  assert.equal(truncateText("  Court   message ", 40), "Court message");
});
