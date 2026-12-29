import test from "node:test";
import assert from "node:assert/strict";
import { loadOgFonts } from "../lib/og-fonts.ts";

test("loadOgFonts charge les deux polices statiques et les met en cache", async () => {
  const first = await loadOgFonts();
  assert.equal(first.length, 2);
  const manrope = first.find((font) => font.name === "Manrope");
  const bodoni = first.find((font) => font.name === "Bodoni");
  assert.ok(manrope);
  assert.ok(bodoni);
  assert.equal(manrope.weight, 400);
  assert.equal(manrope.style, "normal");
  assert.equal(bodoni.weight, 400);
  assert.equal(bodoni.style, "italic");
  for (const font of first) {
    assert.ok(font.data instanceof ArrayBuffer);
    assert.ok(font.data.byteLength > 5_000, font.name);
  }
  const second = await loadOgFonts();
  assert.equal(second, first);
});
