import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import { z } from "zod";
import { labels } from "./engine";
function setup(server: PreviewServer | ViteDevServer) {
  server.middlewares.use("/api/reading", async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    const fail = (code: number) => {
      res.statusCode = code;
      res.end("{}");
    };
    const host = req.headers.host;
    if (
      req.method !== "POST" ||
      !host ||
      !/^(localhost|127\.0\.0\.1):\d+$/.test(host) ||
      req.headers.origin !== "http://" + host ||
      req.headers["content-type"] !== "application/json"
    )
      return fail(403);
    const model = process.env.PUDDING_MODEL;
    if (!model) return fail(503);
    try {
      let data = "";
      for await (const chunk of req) {
        data += chunk;
        if (data.length > 1000) return fail(413);
      }
      const { date, pillars, scores } = z
        .object({
          date: z.iso.date(),
          pillars: z
            .array(
              z
                .string()
                .regex(/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/),
            )
            .length(4),
          scores: z.array(z.number().int().min(0).max(100)).length(6),
        })
        .parse(JSON.parse(data));
      const key = process.env.PUDDING_API_KEY;
      const result = await fetch(
        key
          ? "https://api.openai.com/v1/chat/completions"
          : "http://127.0.0.1:11434/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(key ? { Authorization: "Bearer " + key } : {}),
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "system",
                content:
                  "你是傲娇可爱的猫布丁，根据四柱与娱乐评分给两条温柔的日常建议，中文150字以内。不要编造数据、断言未来、建议投资或医疗决策。",
              },
              {
                role: "user",
                content:
                  date +
                  " " +
                  pillars.join(" ") +
                  scores.map((n, i) => labels[i] + n).join(" "),
              },
            ],
          }),
          signal: AbortSignal.timeout(55000),
        },
      );
      if (!result.ok) return fail(502);
      const output = await result.json();
      res.end(JSON.stringify({ text: output.choices[0].message.content }));
    } catch {
      fail(400);
    }
  });
}
export const ai: Plugin = {
  name: "pudding-local",
  configureServer: setup,
  configurePreviewServer: setup,
};
