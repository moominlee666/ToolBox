const { test } = require("node:test");
const assert = require("node:assert/strict");

require("../public-ip.js");
const { lookup } = globalThis.lumatekPublicIp;

test("looks up and trims the public IP returned by the service", async () => {
  let request;
  const ip = await lookup(async (...args) => {
    request = args;
    return { ok: true, json: async () => ({ ip: "  203.0.113.8  " }) };
  });

  assert.equal(ip, "203.0.113.8");
  assert.equal(request[0], "https://api64.ipify.org?format=json");
  assert.equal(request[1].cache, "no-store");
  assert.ok(request[1].signal instanceof AbortSignal);
});

test("reports unsuccessful responses and invalid response bodies", async () => {
  await assert.rejects(
    lookup(async () => ({ ok: false, status: 503 })),
    /HTTP 503/
  );
  await assert.rejects(
    lookup(async () => ({ ok: true, json: async () => ({}) })),
    /回傳格式不正確/
  );
});
