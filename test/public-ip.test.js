const { test } = require("node:test");
const assert = require("node:assert/strict");

require("../public-ip.js");
const { lookup } = globalThis.lumatekPublicIp;

test("looks up and trims the IP, country, and city returned by the service", async () => {
  let request;
  const result = await lookup("", async (...args) => {
    request = args;
    return {
      ok: true,
      json: async () => ({
        success: true,
        ip: "  203.0.113.8  ",
        country: " Taiwan ",
        city: " Taipei "
      })
    };
  });

  assert.deepEqual(result, { ip: "203.0.113.8", country: "Taiwan", city: "Taipei" });
  assert.equal(request[0], "https://ipwho.is/");
  assert.equal(request[1].cache, "no-store");
  assert.ok(request[1].signal instanceof AbortSignal);
});

test("looks up specified IPv4 and IPv6 addresses with safely encoded URLs", async () => {
  const requestUrls = [];
  const response = {
    ok: true,
    json: async () => ({ success: true, ip: "8.8.8.8", country: "United States", city: "Mountain View" })
  };
  for (const ip of ["  8.8.8.8  ", "  2001:4860:4860::8888  "]) {
    await lookup(ip, async (url) => {
      requestUrls.push(url);
      return response;
    });
  }

  assert.deepEqual(requestUrls, [
    "https://ipwho.is/8.8.8.8",
    "https://ipwho.is/2001%3A4860%3A4860%3A%3A8888"
  ]);
});

test("reports unsuccessful responses and invalid service data", async () => {
  await assert.rejects(
    lookup("", async () => ({ ok: false, status: 503 })),
    /HTTP 503/
  );
  await assert.rejects(
    lookup("", async () => ({ ok: true, json: async () => ({}) })),
    /服務失敗/
  );
  await assert.rejects(
    lookup("", async () => ({ ok: true, json: async () => ({ success: true }) })),
    /回傳格式不正確/
  );
});
