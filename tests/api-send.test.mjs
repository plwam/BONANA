import test from "node:test";
import assert from "node:assert/strict";
import { DELETE, GET, OPTIONS, PATCH, POST, PUT } from "../app/api/send/route.ts";

const baseUrl = "http://localhost:3077/api/send";

const validWish = {
  channel: "whatsapp",
  phone: "+243 812 345 678",
  email: "",
  relation: "amour",
  edition: "rouge",
  message: "Un mot juste pour toi.",
  sender: "Paterne",
  anonymous: false,
  recipient: "Awa",
  date: "2027-01-01",
  website: "",
};

function postRequest(body, headers = {}) {
  return new Request(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost:3077", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function withEnv(overrides, fn) {
  const previous = new Map();
  for (const key of Object.keys(overrides)) {
    previous.set(key, process.env[key]);
    if (overrides[key] === undefined) delete process.env[key];
    else process.env[key] = overrides[key];
  }
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const [key, value] of previous) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    });
}

test("les methodes autres que POST renvoient 405 avec l'en-tete Allow", async () => {
  for (const handler of [GET, PUT, PATCH, DELETE]) {
    const response = handler();
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("allow"), "POST, OPTIONS");
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();
    assert.equal(body.ok, false);
    assert.equal(body.code, "method_not_allowed");
  }
  const preflight = OPTIONS();
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("allow"), "POST, OPTIONS");
});

test("POST refuse une origine etrangere, un JSON invalide et le honeypot", async () => {
  await withEnv({}, async () => {
    const foreign = await POST(postRequest(validWish, { Origin: "https://evil.example" }));
    assert.equal(foreign.status, 403);
    assert.equal((await foreign.json()).code, "forbidden");

    const broken = await POST(postRequest("{pas du json"));
    assert.equal(broken.status, 400);
    assert.equal((await broken.json()).code, "invalid_payload");

    const bot = await POST(postRequest({ ...validWish, website: "https://spam.example" }));
    assert.equal(bot.status, 400);
    assert.equal((await bot.json()).code, "honeypot");

    const tooBig = await POST(
      new Request(baseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "http://localhost:3077",
          "Content-Length": "20000",
        },
        body: JSON.stringify(validWish),
      }),
    );
    assert.equal(tooBig.status, 413);
    assert.equal((await tooBig.json()).code, "invalid_payload");
  });
});

test("POST renvoie 503 tant qu'aucun fournisseur n'est configure", async () => {
  await withEnv(
    {
      RESEND_API_KEY: undefined,
      BREVO_API_KEY: undefined,
      BONANA_MAIL_FROM: undefined,
      WHATSAPP_GATEWAY_URL: undefined,
      WHATSAPP_TOKEN: undefined,
      WHATSAPP_PHONE_NUMBER_ID: undefined,
    },
    async () => {
      const whatsapp = await POST(
        postRequest(validWish, { "X-Forwarded-For": "10.10.0.1" }),
      );
      assert.equal(whatsapp.status, 503);
      const waBody = await whatsapp.json();
      assert.equal(waBody.code, "not_configured");
      assert.match(waBody.error, /WhatsApp/);

      const email = await POST(
        postRequest(
          { ...validWish, channel: "email", email: "awa@exemple.com", phone: "" },
          { "X-Forwarded-For": "10.10.0.2" },
        ),
      );
      assert.equal(email.status, 503);
      assert.equal((await email.json()).code, "not_configured");
    },
  );
});

test("POST valide le contact avant de verifier la configuration", async () => {
  await withEnv({ WHATSAPP_GATEWAY_URL: undefined }, async () => {
    const response = await POST(
      postRequest({ ...validWish, phone: "0812" }, { "X-Forwarded-For": "10.10.0.3" }),
    );
    assert.equal(response.status, 422);
    assert.equal((await response.json()).code, "invalid_contact");
  });
});

test("POST expedie un voeu WhatsApp anonyme via la passerelle et signale les echecs fournisseur", async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (endpoint, init) => {
    calls.push({ endpoint, init });
    const body = JSON.parse(init.body);
    if (body.to === "243000000000") {
      return new Response("{}", { status: 500 });
    }
    return new Response('{"ok":true}', { status: 200 });
  };
  try {
    await withEnv(
      {
        WHATSAPP_GATEWAY_URL: "https://gateway.example/send",
        WHATSAPP_GATEWAY_TOKEN: "gw-secret",
        NEXT_PUBLIC_SITE_URL: "https://bonanasky.vercel.app/",
      },
      async () => {
        const response = await POST(
          postRequest(validWish, { "X-Forwarded-For": "10.10.0.10" }),
        );
        assert.equal(response.status, 200);
        assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
        assert.equal(response.headers.get("x-ratelimit-limit"), "8");
        assert.equal(response.headers.get("x-ratelimit-remaining"), "7");
        assert.equal(response.headers.get("x-ratelimit-window"), "600");
        const body = await response.json();
        assert.deepEqual(body, {
          ok: true,
          channel: "whatsapp",
          provider: "whatsapp-gateway",
        });

        assert.equal(calls.length, 1);
        assert.equal(calls[0].endpoint, "https://gateway.example/send");
        assert.equal(calls[0].init.headers.Authorization, "Bearer gw-secret");
        const sent = JSON.parse(calls[0].init.body);
        assert.equal(sent.to, "243812345678");
        assert.equal(sent.from, "BONANA");
        assert.match(sent.url, /^https:\/\/bonanasky\.vercel\.app\/w\//);
        assert.ok(sent.message.includes(sent.url));
        assert.equal(/Paterne|Awa|812/.test(sent.message), false);

        const failed = await POST(
          postRequest(
            { ...validWish, phone: "+243 000 000 000" },
            { "X-Forwarded-For": "10.10.0.11" },
          ),
        );
        assert.equal(failed.status, 502);
        assert.equal((await failed.json()).code, "provider_error");
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("POST expedie un e-mail anonyme via Brevo", async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (endpoint, init) => {
    calls.push({ endpoint, init });
    return new Response("{}", { status: 201 });
  };
  try {
    await withEnv(
      {
        WHATSAPP_GATEWAY_URL: undefined,
        RESEND_API_KEY: undefined,
        BREVO_API_KEY: "xkeysib-test",
        BONANA_MAIL_FROM: "BONANA <voeux@bonana.test>",
        NEXT_PUBLIC_SITE_URL: "https://bonanasky.vercel.app",
      },
      async () => {
        const response = await POST(
          postRequest(
            { ...validWish, channel: "email", email: "awa@exemple.com", phone: "" },
            { "X-Forwarded-For": "10.10.0.20" },
          ),
        );
        assert.equal(response.status, 200);
        const body = await response.json();
        assert.deepEqual(body, { ok: true, channel: "email", provider: "brevo" });
        assert.equal(calls.length, 1);
        assert.equal(calls[0].endpoint, "https://api.brevo.com/v3/smtp/email");
        assert.equal(calls[0].init.headers["api-key"], "xkeysib-test");
        const sent = JSON.parse(calls[0].init.body);
        assert.equal(sent.sender.name, "BONANA");
        assert.equal(sent.sender.email, "voeux@bonana.test");
        assert.deepEqual(sent.to, [{ email: "awa@exemple.com" }]);
        assert.ok(sent.htmlContent.includes("https://bonanasky.vercel.app/w/"));
        assert.equal(sent.htmlContent.includes("Paterne"), false);
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("POST limite les rafales par IP avec Retry-After", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("{}", { status: 200 });
  try {
    await withEnv(
      {
        WHATSAPP_GATEWAY_URL: "https://gateway.example/send",
        BONANA_DAILY_SEND_LIMIT: "300",
      },
      async () => {
        const headers = { "X-Forwarded-For": "10.20.30.40, 172.16.0.1" };
        const statuses = [];
        for (let i = 0; i < 4; i += 1) {
          const response = await POST(postRequest(validWish, headers));
          statuses.push(response.status);
          if (response.status === 429) {
            assert.ok(Number(response.headers.get("retry-after")) > 0);
            assert.equal(response.headers.get("x-ratelimit-remaining"), "0");
            assert.equal(response.headers.get("x-ratelimit-window"), "60");
            assert.equal((await response.json()).code, "rate_limited");
          }
        }
        assert.deepEqual(statuses, [200, 200, 200, 429]);
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("POST respecte le quota quotidien global", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("{}", { status: 200 });
  try {
    await withEnv(
      {
        WHATSAPP_GATEWAY_URL: "https://gateway.example/send",
        BONANA_DAILY_SEND_LIMIT: "1",
      },
      async () => {
        const response = await POST(
          postRequest(validWish, { "X-Forwarded-For": "10.99.99.99" }),
        );
        assert.equal(response.status, 503);
        assert.equal((await response.json()).code, "global_limit");
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
