import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(join(root, dir))) {
    const relative = join(dir, entry);
    if (statSync(join(root, relative)).isDirectory()) files.push(...walk(relative));
    else files.push(relative);
  }
  return files;
}

function envExampleKeys() {
  const content = readFileSync(join(root, ".env.example"), "utf8");
  const keys = new Set();
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^([A-Z][A-Z0-9_]*)=/);
    if (match) keys.add(match[1]);
  }
  return keys;
}

test("toutes les variables d'environnement du code figurent dans .env.example", () => {
  const documented = envExampleKeys();
  const used = new Set();
  const sourceFiles = [
    ...walk("lib").filter((file) => file.endsWith(".ts")),
    "app/layout.tsx",
    "app/(accueil)/page.tsx",
    "app/manifest.ts",
    "app/robots.ts",
    "app/sitemap.ts",
    "app/api/send/route.ts",
    "next.config.ts",
  ].filter((file) => existsSync(join(root, file)));
  for (const file of sourceFiles) {
    const content = readFileSync(join(root, file), "utf8");
    for (const match of content.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) {
      used.add(match[1]);
    }
  }
  const platformKeys = new Set(["VERCEL_PROJECT_PRODUCTION_URL", "NODE_ENV"]);
  for (const key of used) {
    if (platformKeys.has(key)) continue;
    assert.ok(documented.has(key), `${key} manque dans .env.example`);
  }
  for (const key of [
    "NEXT_PUBLIC_SITE_URL",
    "BONANA_MAIL_FROM",
    "RESEND_API_KEY",
    "BREVO_API_KEY",
    "WHATSAPP_TOKEN",
    "WHATSAPP_PHONE_NUMBER_ID",
    "WHATSAPP_TEMPLATE_NAME",
    "WHATSAPP_GATEWAY_URL",
    "BONANA_DAILY_SEND_LIMIT",
  ]) {
    assert.ok(documented.has(key), key);
  }
});

test(".env.example est en UTF-8 propre, sans mojibake", () => {
  const content = readFileSync(join(root, ".env.example"), "utf8");
  assert.equal(/Ã|Â|Ǹ|â€|ðŸ|\uFFFD/.test(content), false);
  assert.match(content, /vœu/);
  assert.ok(content.split(/\r?\n/).length > 25);
});

test("le guide d'envoi anonyme documente toutes les variables de livraison", () => {
  const path = join(root, "docs", "ENVOI-ANONYME.md");
  assert.ok(existsSync(path));
  const doc = readFileSync(path, "utf8");
  const deliveryKeys = [...envExampleKeys()].filter(
    (key) => key !== "GOOGLE_SITE_VERIFICATION",
  );
  for (const key of deliveryKeys) {
    assert.ok(doc.includes(key), `${key} absent du guide`);
  }
  assert.match(doc, /curl -i -X POST/);
  assert.match(doc, /\{\{1\}\}/);
  assert.match(doc, /Retry-After/);
  assert.match(doc, /BONANA_DAILY_SEND_LIMIT/);
  assert.equal(/github\.com/.test(doc), false);
});

test("le README et le guide de contribution sont coherents avec les scripts", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  assert.ok(readme.includes("docs/ENVOI-ANONYME.md"));
  assert.ok(readme.includes("CONTRIBUTING.md"));
  assert.ok(readme.includes(".env.example"));
  assert.equal(/github\.com/.test(readme.replace(/^- Dépôt :.*$/m, "")), false);
  assert.ok(readme.includes("Aucun Remotion ni Hyperframes"));

  const contributing = readFileSync(join(root, "CONTRIBUTING.md"), "utf8");
  assert.ok(contributing.includes("npm run check"));
  assert.ok(contributing.includes("npm run dev"));
  assert.equal(/github\.com/.test(contributing), false);

  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.ok(pkg.scripts.check.includes("typecheck"));
  assert.ok(pkg.scripts.check.includes("lint"));
  assert.ok(pkg.scripts.check.includes("test"));
  assert.ok(pkg.scripts.check.includes("build"));
  assert.equal(pkg.scripts.test, "node --test tests/*.test.mjs");
});
