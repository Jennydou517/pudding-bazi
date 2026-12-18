import { Miniflare, Response } from "miniflare";
import assert from "node:assert/strict";
let calls = 0;
const key = crypto.randomUUID();
const mf = new Miniflare({
  modules: true,
  scriptPath: "worker.mjs",
  compatibilityDate: "2025-10-01",
  durableObjects: { LIMIT: { className: "Daily", useSQLite: true } },
  bindings: {
    GEMINI_KEY: "test-only",
    OWNER_TOKEN: key,
    FREE_ONLY: "confirmed",
  },
  outboundService: async (r) => {
    calls++;
    assert.equal(r.headers.get("x-goog-api-key"), "test-only");
    assert.ok(!JSON.stringify(await r.json()).includes(key));
    return Response.json({
      candidates: [
        { finishReason: "STOP", content: { parts: [{ text: "成功" }] } },
      ],
    });
  },
});
const send = async (v = key, data = { prompt: "测试" }) =>
  (
    await mf.dispatchFetch("https://example.com/api/private", {
      method: "POST",
      headers: {
        Origin: "https://example.com",
        "Content-Type": "application/json",
        Authorization: "Bearer " + v,
      },
      body: JSON.stringify(data),
    })
  ).status;
try {
  assert.equal(await send(crypto.randomUUID()), 401);
  assert.equal(await send(key, { check: true }), 200);
  assert.equal(await send(key, {}), 400);
  assert.equal(calls, 0);
  const statuses = await Promise.all(Array.from({ length: 14 }, () => send()));
  console.log(statuses, calls);
  assert.equal(statuses.filter((x) => x === 200).length, 10);
  assert.equal(statuses.filter((x) => x === 429).length, 4);
  assert.equal(calls, 10);
} finally {
  await mf.dispose();
}
