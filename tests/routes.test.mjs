import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import manifest from "../app/manifest.ts";
import robots from "../app/robots.ts";
import sitemap from "../app/sitemap.ts";
import {
  DEFAULT_SITE_URL,
  SITE_URL,
  normalizeSiteUrl,
} from "../lib/seo.ts";

test("normalizeSiteUrl retire slashs et espaces, refuse les schemas dangereux", () => {
  assert.equal(normalizeSiteUrl(" https://bonana.test/ "), "https://bonana.test");
  assert.equal(normalizeSiteUrl("https://bonana.test///"), "https://bonana.test");
  assert.equal(normalizeSiteUrl("https://bonana.test/sous/chemin/"), "https://bonana.test/sous/chemin");
  assert.equal(normalizeSiteUrl("http://localhost:3000/"), "http://localhost:3000");
  assert.equal(normalizeSiteUrl(undefined), DEFAULT_SITE_URL);
  assert.equal(normalizeSiteUrl("   "), DEFAULT_SITE_URL);
  assert.equal(normalizeSiteUrl("javascript:alert(1)"), DEFAULT_SITE_URL);
  assert.equal(normalizeSiteUrl("ftp://bonana.test"), DEFAULT_SITE_URL);
  assert.equal(normalizeSiteUrl("pas une url"), DEFAULT_SITE_URL);
  assert.equal(normalizeSiteUrl("https://bonana.test/", "https://secours.test"), "https://bonana.test");
  assert.equal(SITE_URL, SITE_URL.replace(/\/+$/, ""));
  assert.match(SITE_URL, /^https?:\/\//);
});

test("le manifeste PWA expose identite, icones et raccourcis valides", () => {
  const data = manifest();
  assert.equal(data.name, "BONANA — Le luxe d’un mot juste");
  assert.equal(data.short_name, "BONANA");
  assert.equal(data.start_url, "/");
  assert.equal(data.display, "standalone");
  assert.equal(data.lang, "fr-FR");
  assert.equal(data.theme_color, "#a51c3b");
  assert.equal(data.background_color, "#f5f0e8");
  assert.equal(data.icons.length, 3);
  assert.ok(data.icons.some((icon) => icon.purpose === "maskable"));
  assert.ok(data.icons.some((icon) => icon.sizes === "192x192"));
  assert.ok(data.icons.some((icon) => icon.sizes === "512x512"));
  assert.equal(data.shortcuts.length, 2);
  assert.equal(data.shortcuts[0].url, "/#composer");
  for (const icon of data.icons) {
    assert.ok(existsSync(join(process.cwd(), "public", icon.src)), icon.src);
  }
});

test("robots.txt bloque les voeux et l'API, sitemap et hote suivent SITE_URL", () => {
  const data = robots();
  assert.equal(data.rules.length, 1);
  assert.equal(data.rules[0].userAgent, "*");
  assert.equal(data.rules[0].allow, "/");
  assert.deepEqual(data.rules[0].disallow, ["/w/", "/api/"]);
  assert.equal(data.sitemap, `${SITE_URL}/sitemap.xml`);
  assert.equal(data.host, SITE_URL);
});

test("le sitemap ne liste que les pages publiques", () => {
  const entries = sitemap();
  assert.equal(entries.length, 2);
  const urls = entries.map((entry) => entry.url);
  assert.deepEqual(urls, [`${SITE_URL}/`, `${SITE_URL}/confidentialite`]);
  for (const entry of entries) {
    assert.ok(entry.lastModified instanceof Date);
    assert.equal(entry.url.includes("/w/"), false);
    assert.ok(entry.priority > 0 && entry.priority <= 1);
    assert.ok(entry.changeFrequency);
  }
});

test("les icones et images sociales de base existent dans public", () => {
  for (const file of [
    "public/icons/icon-192.png",
    "public/icons/icon-512.png",
    "public/icons/icon-maskable-512.png",
    "app/apple-icon.png",
    "assets/fonts/Manrope.woff",
    "assets/fonts/BodoniModa-Italic.woff",
  ]) {
    assert.ok(existsSync(join(process.cwd(), file)), file);
  }
  const icon = readFileSync(join(process.cwd(), "app", "icon.svg"), "utf8");
  assert.ok(icon.includes("<svg"));
  assert.equal(icon.includes("github.com"), false);
});
