import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  parseStoredTheme,
  resolveTheme,
  themeScript,
} from "../lib/theme.ts";

test("parseStoredTheme n'accepte que light et dark", () => {
  assert.equal(parseStoredTheme("light"), "light");
  assert.equal(parseStoredTheme("dark"), "dark");
  assert.equal(parseStoredTheme(" DARK "), null);
  assert.equal(parseStoredTheme("system"), null);
  assert.equal(parseStoredTheme(null), null);
  assert.equal(parseStoredTheme(undefined), null);
});

test("resolveTheme privilégie la préférence enregistrée puis le système", () => {
  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme(null, true), "dark");
  assert.equal(resolveTheme(null, false), "light");
  assert.equal(resolveTheme("invalide", true), "dark");
});

test("le script de thème utilise la même clé de stockage et gère les erreurs", () => {
  const script = themeScript();
  assert.ok(script.includes(JSON.stringify(THEME_STORAGE_KEY)));
  assert.ok(script.includes("prefers-color-scheme: dark"));
  assert.ok(script.includes('setAttribute("data-theme"'));
  assert.ok(script.includes('style.colorScheme'));
  assert.ok(script.includes('classList.add("bn-js")'));
  assert.ok(script.includes("catch"));
  assert.equal(THEME_STORAGE_KEY, "bonana-theme");
  assert.equal(THEME_CHANGE_EVENT, "bonana-theme-change");
});
