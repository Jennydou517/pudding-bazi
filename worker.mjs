// One SQLite-backed object per deployment. No prompts or answers are persisted.
export class Daily {
  constructor(ctx) {
    this.store = ctx.storage;
  }
  async fetch() {
    const day = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
    const allowed = await this.store.transaction(async (tx) => {
      const old = await tx.get("usage");
      const count = old?.day === day ? old.count : 0;
      if (count >= 10) return false;
      await tx.put("usage", { day, count: count + 1 });
      return true;
    });
    return new Response(null, { status: allowed ? 204 : 429 });
  }
}
const reply = (status, text = "") =>
  Response.json(
    { text },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method !== "POST" || url.pathname !== "/api/private")
      return reply(404);
    if (
      req.headers.get("Origin") !== url.origin ||
      req.headers.get("Content-Type") !== "application/json"
    )
      return reply(403);
    if (
      env.FREE_ONLY !== "confirmed" ||
      !env.GEMINI_KEY ||
      !env.LIMIT ||
      !/^[-_a-zA-Z0-9]{32,128}$/.test(env.OWNER_TOKEN || "")
    )
      return reply(503);
    const enc = new TextEncoder();
    const secret = enc.encode("Bearer " + env.OWNER_TOKEN);
    const supplied = enc.encode(req.headers.get("Authorization") || "");
    if (
      secret.length !== supplied.length ||
      !crypto.subtle.timingSafeEqual(secret, supplied)
    )
      return reply(401);
    let input;
    try {
      const decoder = new TextDecoder();
      let raw = "",
        bytes = 0;
      for await (const chunk of req.body) {
        bytes += chunk.length;
        if (bytes > 16384) return reply(413);
        raw += decoder.decode(chunk, { stream: true });
      }
      input = JSON.parse(raw + decoder.decode());
    } catch {
      return reply(400);
    }
    if (input?.check === true) return reply(200, "ok");
    if (
      typeof input?.prompt !== "string" ||
      !input.prompt.trim() ||
      input.prompt.length > 5000
    )
      return reply(400);
    try {
      const limit = env.LIMIT.get(env.LIMIT.idFromName("owner"));
      if (!(await limit.fetch("https://quota.invalid/")).ok) return reply(429);
      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
        {
          method: "POST",
          redirect: "manual",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_KEY,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: "你是傲娇可爱的猫布丁。中文回答，限300字。仅根据给出的排盘或分数做娱乐性解释，区分事实与推测，给两条具体建议。以最新问题为主。不得编造数据、断言未来、给出医疗投资决策或更改评分。",
                },
              ],
            },
            contents: [{ role: "user", parts: [{ text: input.prompt }] }],
            generationConfig: { maxOutputTokens: 1200 },
          }),
          signal: AbortSignal.timeout(30000),
        },
      );
      if (!res.ok) return reply(res.status === 429 ? 429 : 502);
      const candidate = (await res.json()).candidates?.[0];
      const text = candidate?.content?.parts
        ?.filter((p) => !p.thought)
        .map((p) => p.text)
        .join("")
        .trim();
      return text && candidate.finishReason === "STOP"
        ? reply(200, text)
        : reply(502);
    } catch {
      return reply(502);
    }
  },
};
