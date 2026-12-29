import test from "node:test";
import assert from "node:assert/strict";
import {
  WISH_FALLBACK_DESCRIPTION,
  WISH_FALLBACK_TITLE,
  buildWishMetadata,
} from "../lib/wish-meta.ts";
import { encodeWish } from "../lib/wish.ts";

const baseWish = {
  relation: "amour",
  edition: "rouge",
  message: "Merci d’être cette présence douce qui rend tout plus léger.",
  sender: "Paterne",
  anonymous: false,
  recipient: "Awa",
  date: "2027-01-01",
};

test("buildWishMetadata personnalise le voeu signe et nominatif", () => {
  const token = encodeWish(baseWish);
  const meta = buildWishMetadata(token);
  assert.equal(meta.title, "Un vœu pour Awa");
  assert.deepEqual(meta.robots, { index: false, follow: false });
  assert.equal(meta.alternates.canonical, `/w/${token}`);
  assert.equal(meta.openGraph.title, "Un vœu pour Awa — BONANA");
  assert.equal(meta.openGraph.type, "article");
  assert.equal(meta.openGraph.url, `/w/${token}`);
  assert.equal(meta.openGraph.siteName, "BONANA");
  assert.equal(meta.openGraph.locale, "fr_FR");
  assert.equal(meta.twitter.card, "summary_large_image");
  assert.equal(meta.twitter.title, "Un vœu pour Awa — BONANA");
  assert.match(meta.description, /Paterne/);
  assert.match(meta.description, /Rouge/);
  assert.match(meta.description, /Merci d’être cette présence/);
});

test("buildWishMetadata gere un voeu anonyme sans destinataire", () => {
  const token = encodeWish({
    ...baseWish,
    recipient: "",
    sender: "",
    anonymous: true,
    edition: "minuit",
  });
  const meta = buildWishMetadata(token);
  assert.equal(meta.title, "Quelqu'un qui pense à toi t’a laissé un vœu");
  assert.match(meta.description, /Quelqu'un qui pense à toi/);
  assert.match(meta.description, /Minuit/);
  assert.equal(meta.description.includes("Paterne"), false);
});

test("buildWishMetadata gere un voeu collectif public", () => {
  const token = encodeWish({
    ...baseWish,
    relation: "groupe",
    recipient: "",
    edition: "aurore",
  });
  const meta = buildWishMetadata(token);
  assert.equal(meta.title, "Un vœu pour tout le groupe");
  assert.equal(meta.openGraph.title, "Un vœu pour tout le groupe — BONANA");
  assert.match(meta.description, /un vœu collectif signé Paterne/);
  assert.match(meta.description, /Aurore/);
  assert.deepEqual(meta.robots, { index: false, follow: false });

  const named = encodeWish({
    ...baseWish,
    relation: "groupe",
    recipient: "Les amis du quartier",
  });
  const namedMeta = buildWishMetadata(named);
  assert.equal(namedMeta.title, "Un vœu pour Les amis du quartier");
  assert.match(namedMeta.description, /un vœu collectif/);
});

test("buildWishMetadata tronque les messages tres longs dans les apercus", () => {
  const longMessage = "Des mots justes ".repeat(30).trim();
  const token = encodeWish({ ...baseWish, message: longMessage, recipient: "" });
  const meta = buildWishMetadata(token);
  assert.ok(meta.description.length < 260);
  assert.ok(meta.openGraph.description.length <= 151);
  assert.ok(meta.openGraph.description.endsWith("…"));
});

test("buildWishMetadata renvoie une page noindex pour un jeton invalide", () => {
  for (const token of ["", "pas-un-jeton", "eyJ2IjoyfQ", "x".repeat(5000)]) {
    const meta = buildWishMetadata(token);
    assert.equal(meta.title, WISH_FALLBACK_TITLE);
    assert.equal(meta.description, WISH_FALLBACK_DESCRIPTION);
    assert.deepEqual(meta.robots, { index: false, follow: false });
    assert.equal(meta.openGraph, undefined);
  }
});
