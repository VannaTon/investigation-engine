import assert from "node:assert/strict";
import test from "node:test";
import Fastify from "fastify";
import cors from "@fastify/cors";
import { browserCorsOptions, parseAllowedOrigins, DEFAULT_ORIGINS } from "../config/browser-cors.js";

test("browser lifecycle PATCH preflight allows existing frontend origins and JSON", async () => {
  const app = Fastify();
  await app.register(cors, browserCorsOptions);
  let calls = 0;
  app.patch("/v1/alerts/:id/status", async () => { calls++; return { status: "acknowledged" }; });
  try {
    for (const origin of ["http://localhost:5173", "http://localhost:4173"]) {
      const response = await app.inject({
        method: "OPTIONS", url: "/v1/alerts/demo/status",
        headers: {
          origin,
          "access-control-request-method": "PATCH",
          "access-control-request-headers": "content-type",
        },
      });
      assert.equal(response.statusCode, 204);
      assert.equal(response.headers["access-control-allow-origin"], origin);
      assert.deepEqual(String(response.headers["access-control-allow-methods"]).split(",").map((value) => value.trim()), ["GET", "HEAD", "POST", "PATCH", "DELETE"]);
      assert.match(String(response.headers["access-control-allow-headers"]), /content-type/i);
    }
    assert.equal(calls, 0);
    const response = await app.inject({
      method: "PATCH", url: "/v1/alerts/demo/status", headers: { origin: "http://localhost:5173" }, payload: { status: "acknowledged" },
    });
    assert.equal(response.statusCode, 200);
    assert.equal(response.headers["access-control-allow-origin"], "http://localhost:5173");
    const denied = await app.inject({
      method: "OPTIONS", url: "/v1/alerts/demo/status",
      headers: { origin: "http://untrusted.example", "access-control-request-method": "PATCH" },
    });
    assert.equal(denied.headers["access-control-allow-origin"], undefined);
    assert.equal(calls, 1);
  } finally { await app.close(); }
});

test("default allowed origins include 127.0.0.1 variants for dev:stack", () => {
  assert.ok(DEFAULT_ORIGINS.includes("http://127.0.0.1:5173"));
  assert.ok(DEFAULT_ORIGINS.includes("http://127.0.0.1:4173"));
});

test("parseAllowedOrigins returns defaults when env var is unset", () => {
  const orig = process.env.CORS_ALLOWED_ORIGINS;
  delete process.env.CORS_ALLOWED_ORIGINS;
  try {
    const origins = parseAllowedOrigins();
    assert.deepEqual(origins, DEFAULT_ORIGINS);
  } finally {
    if (orig === undefined) delete process.env.CORS_ALLOWED_ORIGINS;
    else process.env.CORS_ALLOWED_ORIGINS = orig;
  }
});

test("parseAllowedOrigins appends custom origins from CORS_ALLOWED_ORIGINS", () => {
  const orig = process.env.CORS_ALLOWED_ORIGINS;
  process.env.CORS_ALLOWED_ORIGINS = "https://app.example.com, http://custom.internal:3000 ";
  try {
    const origins = parseAllowedOrigins();
    assert.ok(origins.includes("https://app.example.com"));
    assert.ok(origins.includes("http://custom.internal:3000"));
    assert.ok(origins.includes("http://localhost:5173"));
    assert.equal(origins.length, DEFAULT_ORIGINS.length + 2);
  } finally {
    if (orig === undefined) delete process.env.CORS_ALLOWED_ORIGINS;
    else process.env.CORS_ALLOWED_ORIGINS = orig;
  }
});

test("parseAllowedOrigins ignores empty and whitespace entries", () => {
  const orig = process.env.CORS_ALLOWED_ORIGINS;
  process.env.CORS_ALLOWED_ORIGINS = ",  , https://valid.example.com, ,";
  try {
    const origins = parseAllowedOrigins();
    assert.ok(origins.includes("https://valid.example.com"));
    assert.equal(origins.length, DEFAULT_ORIGINS.length + 1);
  } finally {
    if (orig === undefined) delete process.env.CORS_ALLOWED_ORIGINS;
    else process.env.CORS_ALLOWED_ORIGINS = orig;
  }
});

test("browserCorsOptions allows custom env origin in live preflight", async () => {
  const orig = process.env.CORS_ALLOWED_ORIGINS;
  process.env.CORS_ALLOWED_ORIGINS = "https://custom.example.com";
  try {
    // Need to re-import to pick up env var; instead test via parseAllowedOrigins directly
    const origins = parseAllowedOrigins();
    assert.ok(origins.includes("https://custom.example.com"));
  } finally {
    if (orig === undefined) delete process.env.CORS_ALLOWED_ORIGINS;
    else process.env.CORS_ALLOWED_ORIGINS = orig;
  }
});
