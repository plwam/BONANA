import test from "node:test";
import assert from "node:assert/strict";
import {
  FILL_MESSAGE_EVENT,
  SELECT_EDITION_EVENT,
  requestEditionSelection,
  requestMessageFill,
} from "../lib/events.ts";

function withFakeWindow(fn) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const events = [];
  const fakeWindow = {
    dispatchEvent(event) {
      events.push(event);
      return true;
    },
  };
  Object.defineProperty(globalThis, "window", {
    value: fakeWindow,
    configurable: true,
    writable: true,
  });
  try {
    fn(events);
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else delete globalThis.window;
  }
}

test("requestEditionSelection emet l'evenement attendu avec l'ecrin", () => {
  withFakeWindow((events) => {
    requestEditionSelection("minuit");
    assert.equal(events.length, 1);
    assert.equal(events[0].type, SELECT_EDITION_EVENT);
    assert.deepEqual(events[0].detail, { edition: "minuit" });
  });
});

test("requestMessageFill ignore les messages vides et emet les autres", () => {
  withFakeWindow((events) => {
    requestMessageFill("");
    requestMessageFill("   \n  ");
    assert.equal(events.length, 0);
    requestMessageFill("Un mot juste");
    assert.equal(events.length, 1);
    assert.equal(events[0].type, FILL_MESSAGE_EVENT);
    assert.deepEqual(events[0].detail, { message: "Un mot juste" });
  });
});

test("les evenements ne levent rien hors navigateur", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  delete globalThis.window;
  try {
    assert.doesNotThrow(() => requestEditionSelection("ivoire"));
    assert.doesNotThrow(() => requestMessageFill("Coucou"));
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
  }
});
