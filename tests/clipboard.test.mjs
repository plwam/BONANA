import test from "node:test";
import assert from "node:assert/strict";
import { copyToClipboard } from "../lib/clipboard.ts";

function withGlobals({ navigator: nav, document: doc }, fn) {
  const previousNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const previousDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  if (nav === undefined) delete globalThis.navigator;
  else Object.defineProperty(globalThis, "navigator", { value: nav, configurable: true, writable: true });
  if (doc === undefined) delete globalThis.document;
  else Object.defineProperty(globalThis, "document", { value: doc, configurable: true, writable: true });
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      if (previousNavigator) Object.defineProperty(globalThis, "navigator", previousNavigator);
      else delete globalThis.navigator;
      if (previousDocument) Object.defineProperty(globalThis, "document", previousDocument);
      else delete globalThis.document;
    });
}

test("copyToClipboard utilise l'API moderne quand elle reussit", async () => {
  const written = [];
  await withGlobals(
    {
      navigator: { clipboard: { writeText: async (text) => written.push(text) } },
      document: undefined,
    },
    async () => {
      assert.equal(await copyToClipboard("bonjour"), true);
      assert.deepEqual(written, ["bonjour"]);
    },
  );
});

test("copyToClipboard bascule sur execCommand si l'API moderne echoue", async () => {
  const area = {
    value: "",
    style: {},
    setAttribute(name, value) {
      this.attribute = [name, value];
    },
    select() {
      this.selected = true;
    },
  };
  const appended = [];
  const removed = [];
  const commands = [];
  const fakeDocument = {
    createElement(tag) {
      assert.equal(tag, "textarea");
      return area;
    },
    body: {
      appendChild(node) {
        appended.push(node);
      },
      removeChild(node) {
        removed.push(node);
      },
    },
    execCommand(command) {
      commands.push(command);
      return true;
    },
  };
  await withGlobals(
    {
      navigator: {
        clipboard: {
          writeText: async () => {
            throw new Error("refusé");
          },
        },
      },
      document: fakeDocument,
    },
    async () => {
      assert.equal(await copyToClipboard("un vœu"), true);
    },
  );
  assert.equal(area.value, "un vœu");
  assert.deepEqual(area.attribute, ["readonly", ""]);
  assert.equal(area.selected, true);
  assert.equal(area.style.top, "-1000px");
  assert.equal(appended.length, 1);
  assert.equal(removed.length, 1);
  assert.deepEqual(commands, ["copy"]);
});

test("copyToClipboard renvoie false sans navigateur ou en cas d'echec", async () => {
  await withGlobals({ navigator: undefined, document: undefined }, async () => {
    assert.equal(await copyToClipboard("x"), false);
  });

  const failingDocument = {
    createElement: () => ({ style: {}, setAttribute() {}, select() {} }),
    body: { appendChild() {}, removeChild() {} },
    execCommand: () => false,
  };
  await withGlobals({ navigator: undefined, document: failingDocument }, async () => {
    assert.equal(await copyToClipboard("x"), false);
  });

  const throwingDocument = {
    createElement() {
      throw new Error("DOM indisponible");
    },
  };
  await withGlobals({ navigator: undefined, document: throwingDocument }, async () => {
    assert.equal(await copyToClipboard("x"), false);
  });
});
