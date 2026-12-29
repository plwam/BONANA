import test from "node:test";
import assert from "node:assert/strict";
import { privacy } from "../lib/privacy.ts";
import { faq } from "../lib/faq.ts";

test("la politique de confidentialite couvre tous les traitements sans lien GitHub", () => {
  assert.ok(privacy.sections.length >= 5);
  const ids = privacy.sections.map((section) => section.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const section of privacy.sections) {
    assert.ok(section.title.trim().length > 5, section.id);
    assert.ok(section.paragraphs.length > 0, section.id);
    for (const paragraph of section.paragraphs) {
      assert.ok(paragraph.trim().length > 30, section.id);
    }
  }
  const text = JSON.stringify(privacy);
  assert.equal(text.includes("github.com"), false);
  assert.equal(/GitHub/i.test(text), false);
  assert.equal(privacy.contact, undefined);
  assert.match(text, /bonana-theme/);
  assert.match(text, /bonana-draft/);
  assert.match(text, /vœu collectif/);
  assert.match(text, /lien public/);
  assert.match(text, /Resend/);
  assert.match(text, /Brevo/);
  assert.match(text, /Meta/);
  assert.match(text, /limiteur de débit/);
});

test("la FAQ ne renvoie vers aucun depot et chaque question est unique", () => {
  assert.ok(faq.items.length >= 7);
  const questions = faq.items.map((item) => item.q);
  assert.equal(new Set(questions).size, questions.length);
  for (const item of faq.items) {
    assert.ok(item.q.trim().length > 8);
    assert.ok(item.a.trim().length > 40);
  }
  const text = JSON.stringify(faq);
  assert.equal(text.includes("github.com"), false);
  assert.match(text, /envoi anonyme/);
  assert.match(text, /Rester anonyme/);
  assert.match(text, /groupe WhatsApp/);
});
