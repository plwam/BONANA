import test from "node:test";
import assert from "node:assert/strict";
import {
  DRAFT_STORAGE_KEY,
  DRAFT_VERSION,
  clearStoredDraft,
  getServerDraftSnapshot,
  getStoredDraftSnapshot,
  isDraftWorthSaving,
  parseStoredDraft,
  serializeDraft,
  writeStoredDraft,
} from "../lib/draft.ts";

const entry = {
  relation: "amour",
  message: "Un mot juste\n\npour toi.",
  sender: "Paterne",
  anonymous: false,
  recipient: "Awa",
  edition: "rouge",
};

test("serializeDraft puis parseStoredDraft : aller-retour complet", () => {
  const raw = serializeDraft(entry, 1_800_000_000_000);
  const parsed = parseStoredDraft(raw);
  assert.deepEqual(parsed, {
    v: DRAFT_VERSION,
    relation: "amour",
    message: "Un mot juste\n\npour toi.",
    sender: "Paterne",
    anonymous: false,
    recipient: "Awa",
    edition: "rouge",
    savedAt: 1_800_000_000_000,
  });
});

test("serializeDraft nettoie les champs et borne les valeurs inconnues", () => {
  const raw = serializeDraft({
    relation: "inconnu",
    message: "x".repeat(400),
    sender: "  Paterne   Dupont  ",
    anonymous: true,
    recipient: "A".repeat(80),
    edition: "or",
  });
  const parsed = JSON.parse(raw);
  assert.equal(parsed.relation, "");
  assert.equal(parsed.message.length, 280);
  assert.equal(parsed.sender, "Paterne Dupont");
  assert.equal(parsed.anonymous, true);
  assert.equal(parsed.recipient.length, 40);
  assert.equal(parsed.edition, "ivoire");
});

test("parseStoredDraft rejette les données absentes, corrompues ou hors version", () => {
  assert.equal(parseStoredDraft(null), null);
  assert.equal(parseStoredDraft(""), null);
  assert.equal(parseStoredDraft("pas du json"), null);
  assert.equal(parseStoredDraft("[]"), null);
  assert.equal(parseStoredDraft(JSON.stringify({ ...JSON.parse(serializeDraft(entry)), v: 2 })), null);
  assert.equal(parseStoredDraft(JSON.stringify({ v: 1 })), null);
  assert.equal(parseStoredDraft("x".repeat(9000)), null);
  // Un brouillon partiel (juste une relation) reste valide.
  const partial = parseStoredDraft(JSON.stringify({ v: 1, relation: "crush", edition: "minuit" }));
  assert.equal(partial.relation, "crush");
  assert.equal(partial.edition, "minuit");
  assert.equal(partial.message, "");
});

test("isDraftWorthSaving détecte un formulaire vierge", () => {
  assert.equal(isDraftWorthSaving({}), false);
  assert.equal(
    isDraftWorthSaving({ relation: "", message: "  ", sender: "", recipient: "" }),
    false,
  );
  assert.equal(isDraftWorthSaving({ relation: "amour" }), true);
  assert.equal(isDraftWorthSaving({ message: "Coucou" }), true);
  assert.equal(isDraftWorthSaving({ recipient: "Awa" }), true);
});

test("le stockage navigateur est testé de bout en bout avec un faux localStorage", () => {
  const data = new Map();
  const fakeStorage = {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
  const listeners = new Map();
  let previousWindow;
  try {
    previousWindow = globalThis.window;
  } catch {
    previousWindow = undefined;
  }
  globalThis.window = {
    localStorage: fakeStorage,
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener: (type, fn) => listeners.get(type)?.delete(fn),
    dispatchEvent: (event) => {
      for (const fn of listeners.get(event.type) ?? []) fn(event);
      return true;
    },
  };
  try {
    assert.equal(getServerDraftSnapshot(), null);
    assert.equal(getStoredDraftSnapshot(), null);

    let notifications = 0;
    window.addEventListener("bonana-draft-change", () => {
      notifications += 1;
    });

    writeStoredDraft(entry, 42);
    assert.ok(data.get(DRAFT_STORAGE_KEY).includes('"edition":"rouge"'));
    const first = getStoredDraftSnapshot();
    assert.equal(first.savedAt, 42);
    assert.equal(first.relation, "amour");
    // Le snapshot est stable tant que le stockage ne change pas.
    assert.equal(getStoredDraftSnapshot(), first);
    assert.equal(notifications, 1);

    writeStoredDraft({ ...entry, message: "Autre mot" }, 43);
    const second = getStoredDraftSnapshot();
    assert.notEqual(second, first);
    assert.equal(second.message, "Autre mot");

    clearStoredDraft();
    assert.equal(getStoredDraftSnapshot(), null);
    assert.equal(data.has(DRAFT_STORAGE_KEY), false);
    assert.equal(notifications, 3);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
