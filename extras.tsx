import { kitSchema, readKit } from "./CalendarKit";
import { planSchema, readPlans } from "./Agenda";
import { Owner, PrivateAI } from "./PrivateAI";
import { historyList, historySchema } from "./deck";
import { useState } from "react";
import { z } from "zod";
import { chart, forecast, labels, type Profile } from "./engine";
const moods = ["开心", "平静", "疲惫", "焦虑", "难过", "生气"] as const;
const entry = z.object({
  mood: z.enum(moods),
  body: z.string().max(4000),
  score: z.number().int().min(0).max(100),
  message: z.string().max(500),
});
const schema = z.object({
  version: z.literal(1),
  plans: planSchema.optional(),
  kit: kitSchema.optional(),
  tarot: historySchema.optional(),
  notes: z.record(z.iso.date(), entry),
  hide: z.array(z.number().int().min(0).max(9)),
  profile: z
    .object({
      date: z.iso.date().refine((v) => v >= "1901-01-01" && v <= "2099-12-31"),
      time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      zone: z.string().max(100),
      sex: z.enum(["女", "男", "未指定"]),
      place: z.string().min(1).max(500),
      trueSun: z.boolean(),
      late: z.boolean(),
      lon: z.number().min(-180).max(180).optional(),
      lat: z.number().min(-90).max(90).optional(),
    })
    .nullable(),
});
function notes(): Record<string, z.infer<typeof entry>> {
  return JSON.parse(localStorage.getItem("pudding1notes") || "{}");
}
type Props = { date: string; p: Profile | null };
export function Backup({ p, hide }: { p: Profile | null; hide: number[] }) {
  const all = notes();
  function download() {
    const blob = new Blob(
      [
        JSON.stringify({
          version: 1,
          plans: readPlans(),
          kit: readKit(),
          tarot: historyList(),
          profile: p,
          hide,
          notes: all,
        }),
      ],
      { type: "application/json" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "backup-pudding-" + Date.now() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  async function restore(file: File) {
    try {
      if (file.size > 20000000) throw Error();
      const data = schema.parse(JSON.parse(await file.text()));
      if (data.profile) {
        if (data.profile.trueSun && data.profile.lon == null) throw Error();
        chart(data.profile as Profile);
      }
      if (
        !confirm(
          "将替换当前档案、显示设置与手记，恢复 " +
            Object.keys(data.notes).length +
            " 条手记。" +
            (data.tarot
              ? "占卜记录将替换为备份中的 " + data.tarot.length + " 条。"
              : "将保留现有占卜记录。") +
            (data.plans
              ? "日程将替换为备份中的 " + data.plans.length + " 条。"
              : "保留现有日程。") +
            (data.kit
              ? "备份中的倒数日和习惯将覆盖当前记录。"
              : "保留当前倒数日和习惯。") +
            "建议先导出当前数据。继续？",
        )
      )
        return;
      const keys: ("notes" | "profile" | "hide" | "tarot" | "plans" | "kit")[] =
        ["notes", "profile", "hide"];
      if (data.kit) keys.push("kit");
      if (data.plans) keys.push("plans");
      if (data.tarot) keys.push("tarot");
      const previous = keys.map((k) => localStorage.getItem("pudding1" + k));
      try {
        for (const k of keys)
          localStorage.setItem("pudding1" + k, JSON.stringify(data[k]));
      } catch (e) {
        keys.forEach((k, i) => {
          const v = previous[i];
          if (v === null) localStorage.removeItem("pudding1" + k);
          else localStorage.setItem("pudding1" + k, v);
        });
        throw e;
      }
      location.reload();
    } catch {
      alert("无法恢复，请检查备份格式、大小和存储空间。");
    }
  }
  return (
    <>
      <Owner />
      <section>
        <b>本地数据</b>
        <p>
          <small>
            包含出生档案、日程、倒数日、习惯、显示设置及旧版记录（如有）。备份文件未加密，请妥善保管。
          </small>
        </p>
        <button onClick={download}>导出 JSON 备份</button>
        <label>
          恢复备份
          <input
            type="file"
            accept=".json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) restore(f);
              e.target.value = "";
            }}
          />
        </label>
      </section>
    </>
  );
}
export function Reading({ date, p }: Props) {
  const [text, T] = useState(""),
    [busy, W] = useState(false);
  async function run(copy = false) {
    if (!p) return;
    const c = chart(p),
      scores = forecast(date, p).scores.slice(0, 6);
    const prompt =
      "你是傲娇可爱的猫布丁。用中文结合四柱和给定娱乐分数，写两条具体的日常建议。不要推算新数据或预言，不要给投资、医疗决策。限150字。" +
      date +
      " " +
      c.cols.join(" ") +
      scores.map((s, i) => labels[i] + s).join(" ");
    if (copy) {
      try {
        await navigator.clipboard.writeText(prompt);
        T("已复制，可粘贴到你的 AI 对话中。");
      } catch {
        T(prompt);
      }
      return;
    }
    W(true);
    try {
      const lm = (window as any).LanguageModel;
      if (
        lm &&
        (await lm.availability({
          expectedOutputs: [{ type: "text", languages: ["zh"] }],
        })) === "available"
      ) {
        const session = await lm.create({
          expectedOutputs: [{ type: "text", languages: ["zh"] }],
        });
        try {
          T(await session.prompt(prompt));
        } finally {
          session.destroy();
        }
      } else {
        if (!["localhost", "127.0.0.1"].includes(location.hostname))
          throw Error();
        const r = await fetch("./api/reading", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date, pillars: c.cols, scores }),
          signal: AbortSignal.timeout(60000),
        });
        if (!r.ok) throw Error();
        const v = await r.json();
        if (!v.text) throw Error();
        T(v.text);
      }
    } catch {
      T("暂时无法生成。需要支持中文的浏览器内置模型，或已配置的私有 AI 服务。");
    } finally {
      W(false);
    }
  }
  return (
    <section>
      <b>布丁的 AI 解读</b>
      {p && (
        <PrivateAI
          context={[
            "日运",
            date,
            "四柱",
            ...chart(p).cols,
            ...forecast(date, p)
              .scores.slice(0, 6)
              .map((v, i) => labels[i] + v),
          ].join(" ")}
        />
      )}
      <p>
        <small>
          {p
            ? "下方本机生成优先使用浏览器内置中文模型。仅在电脑本机运行时可回退到自配模型服务。生成或复制的内容包含所选日期、四柱和六项分数。不会发送手记或出生地点。仅供娱乐。"
            : "请先建立档案。"}
        </small>
      </p>
      {p && (
        <button disabled={busy} onClick={() => run()}>
          {busy ? "正在解读…" : "本机生成解读"}
        </button>
      )}
      {p && <button onClick={() => run(true)}>复制解读问题</button>}
      {text && <p role="status">{text}</p>}
    </section>
  );
}
