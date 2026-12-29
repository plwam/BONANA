import test from "node:test";
import assert from "node:assert/strict";
import {
  getQuotesByTone,
  getTone,
  pickRandomQuote,
  quoteTones,
  quotes,
} from "../lib/quotes/index.ts";
import { getRelation, relations } from "../lib/relations.ts";
import { getTemplatesFor, templates } from "../lib/templates.ts";
import { parseHomeParams } from "../lib/home-params.ts";
import { sampleWishes, sampleWishPath } from "../lib/samples.ts";
import { decodeWish, EDITION_IDS, RELATION_IDS } from "../lib/wish.ts";
import {
  buildHomeJsonLd,
  faqJsonLd,
  organizationJsonLd,
  serializeJsonLd,
  webApplicationJsonLd,
  websiteJsonLd,
} from "../lib/structured-data.ts";
import { faq } from "../lib/faq.ts";

test("la bibliothèque compte 40 citations uniques réparties en 4 tons", () => {
  assert.equal(quoteTones.length, 4);
  assert.equal(quotes.length, 40);
  const ids = new Set(quotes.map((quote) => quote.id));
  assert.equal(ids.size, 40);
  for (const tone of quoteTones) {
    const list = getQuotesByTone(tone.id);
    assert.equal(list.length, 10, `ton ${tone.id}`);
    for (const quote of list) {
      assert.equal(quote.tone, tone.id);
      assert.ok(quote.text.trim().length > 10, quote.id);
      assert.ok(quote.author.trim().length > 0, quote.id);
    }
  }
});

test("getTone retombe sur le premier ton pour une valeur inconnue", () => {
  assert.equal(getTone("amour").id, "amour");
  assert.equal(getTone("inconnu").id, quoteTones[0].id);
});

test("pickRandomQuote respecte le ton, exclut l'identifiant et borne le hasard", () => {
  const first = getQuotesByTone("amour")[0];
  const picked = pickRandomQuote("amour", first.id, () => 0);
  assert.equal(picked.tone, "amour");
  assert.notEqual(picked.id, first.id);
  assert.equal(pickRandomQuote("amour", null, () => 0).id, first.id);
  const last = getQuotesByTone("amour").at(-1);
  assert.equal(pickRandomQuote("amour", null, () => 0.999999).id, last.id);
  assert.equal(pickRandomQuote("amour", null, () => 1.5).id, last.id);
  assert.equal(pickRandomQuote("amour", null, () => Number.NaN).id, first.id);
  // Même si l'exclusion vide le pool, une citation est toujours renvoyée.
  assert.equal(pickRandomQuote("amour", "toutes", () => 0).tone, "amour");
});

test("les huit relations et les quatre écrins sont cohérents", () => {
  assert.equal(relations.length, 8);
  assert.deepEqual(relations.map((r) => r.id).sort(), [...RELATION_IDS].sort());
  assert.equal(EDITION_IDS.length, 4);
  for (const relation of relations) {
    assert.ok(relation.chip.trim().length > 0);
    assert.ok(relation.dative.trim().length > 0);
    assert.ok(getTemplatesFor(relation.id).length >= 2, relation.id);
  }
  assert.equal(getRelation("inconnu").id, relations[0].id);
  assert.equal(templates.length, 24);
  assert.equal(new Set(templates.map((t) => t.id)).size, 24);
});

test("parseHomeParams valide relation, écrin et retour de vœu", () => {
  assert.deepEqual(parseHomeParams(undefined), {
    relation: "",
    edition: "ivoire",
    fromWish: false,
  });
  assert.deepEqual(parseHomeParams({ relation: "amour", edition: "rouge", ref: "voeu" }), {
    relation: "amour",
    edition: "rouge",
    fromWish: true,
  });
  assert.deepEqual(parseHomeParams({ relation: "inconnu", edition: "or", ref: "autre" }), {
    relation: "",
    edition: "ivoire",
    fromWish: false,
  });
  assert.deepEqual(parseHomeParams({ relation: ["crush", "amour"], edition: ["minuit"] }), {
    relation: "crush",
    edition: "minuit",
    fromWish: false,
  });
});

test("chaque écrin dispose d'un vœu d'exemple décodable", () => {
  for (const edition of EDITION_IDS) {
    const input = sampleWishes[edition];
    assert.equal(input.edition, edition);
    const path = sampleWishPath(edition);
    assert.ok(path.startsWith("/w/"));
    const decoded = decodeWish(path.slice(3));
    assert.ok(decoded, edition);
    assert.equal(decoded.edition, edition);
    assert.equal(decoded.relation, input.relation);
    assert.ok(decoded.message.length > 20);
  }
});

test("les données structurées décrivent le site, l'application et la FAQ", () => {
  const graph = buildHomeJsonLd();
  assert.equal(graph["@context"], "https://schema.org");
  assert.equal(graph["@graph"].length, 4);
  assert.equal(websiteJsonLd()["@type"], "WebSite");
  assert.equal(organizationJsonLd()["@type"], "Organization");
  assert.equal(webApplicationJsonLd()["@type"], "WebApplication");
  assert.equal(webApplicationJsonLd().offers.price, "0");
  const questions = faqJsonLd();
  assert.equal(questions["@type"], "FAQPage");
  assert.equal(questions.mainEntity.length, faq.items.length);
  for (const item of questions.mainEntity) {
    assert.equal(item["@type"], "Question");
    assert.ok(item.name.length > 5);
    assert.equal(item.acceptedAnswer["@type"], "Answer");
    assert.ok(item.acceptedAnswer.text.length > 20);
  }
});

test("serializeJsonLd neutralise les chevrons pour éviter toute fermeture de script", () => {
  const serialized = serializeJsonLd({ text: "</script><script>alert(1)</script>" });
  assert.equal(serialized.includes("</script>"), false);
  assert.ok(serialized.includes("\\u003c/script>"));
  assert.deepEqual(JSON.parse(serialized), {
    text: "</script><script>alert(1)</script>",
  });
});
