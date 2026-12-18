import { useState, useSyncExternalStore } from "react";
let token = "",
  timer = 0,
  expires = 0;
const subscribers = new Set<() => void>();
function subscribe(fn: () => void) {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}
const current = () => token;
function unlock(value: string) {
  token = value;
  clearTimeout(timer);
  expires = Date.now() + 30 * 60 * 1000;
  if (value) timer = window.setTimeout(() => unlock(""), 30 * 60 * 1000);
  subscribers.forEach((fn) => fn());
}
async function request(key: string, data: object) {
  const response = await fetch("./api/private", {
    method: "POST",
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + key,
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(35000),
  });
  if (response.status === 401) {
    unlock("");
    throw "主人口令不匹配。";
  }
  if (response.status === 429)
    throw "今日次数或 Gemini 可用额度已用完，请稍后再试。";
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("application/json")
  )
    throw "此站点尚未配置私人服务，或服务暂不可用。";
  const result = await response.json();
  if (!result.text) throw Error();
  return result.text as string;
}
export function Owner() {
  const key = useSyncExternalStore(subscribe, current);
  const [msg, M] = useState(""),
    [busy, B] = useState(false);
  if (
    !location.hostname.endsWith(".workers.dev") &&
    !["localhost", "127.0.0.1"].includes(location.hostname)
  )
    return (
      <section>
        <b>布丁的主人认证</b>
        <p>当前为静态版。私人 AI 需在你自己的 Cloudflare Workers 站点解锁。</p>
      </section>
    );
  return (
    <section className="privateAI">
      <b>布丁的主人认证</b>
      {key ? (
        <>
          <p>已解锁 · 本次有效 30 分钟，刷新后锁定</p>
          <button onClick={() => unlock("")}>立即锁定</button>
        </>
      ) : (
        <>
          <p>
            仅在你自己部署的 Cloudflare 站点输入主人口令。请勿输入 Gemini
            密钥。未解锁时仍能看本地解读。
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const value = String(new FormData(form).get("owner")).trim();
              form.reset();
              if (
                !/^[-_a-zA-Z0-9]{32,128}$/.test(value) ||
                value.startsWith("AIza")
              )
                return M("请使用独立的 32–128 位主人口令。");
              B(true);
              M("");
              try {
                if ((await request(value, { check: true })) === "ok")
                  unlock(value);
              } catch (err) {
                M(typeof err === "string" ? err : "无法连接，请检查网络。");
              } finally {
                B(false);
              }
            }}
          >
            <input
              name="owner"
              type="password"
              aria-label="主人口令"
              placeholder="主人口令"
              required
              autoComplete="off"
            />
            <button disabled={busy}>{busy ? "验证中…" : "解锁私人 AI"}</button>
          </form>
          <small role="status">{msg}</small>
        </>
      )}
    </section>
  );
}
export function PrivateAI({ context }: { context: string }) {
  const key = useSyncExternalStore(subscribe, current);
  return key ? (
    <Chat context={context} />
  ) : (
    <small>私人 AI 尚未解锁 · 在「我的」验证主人口令</small>
  );
}
function Chat({ context }: { context: string }) {
  const [q, Q] = useState(""),
    [history, H] = useState<string[]>([]),
    [busy, B] = useState(false),
    [error, E] = useState("");
  const prompt = [
    context,
    ...history.slice(-2),
    q.trim() ? "提问：" + q.trim() : "请解读",
  ].join("\n");
  async function run() {
    if (!token || Date.now() >= expires) return unlock("");
    B(true);
    E("");
    try {
      const answer = await request(token, { prompt });
      H([
        ...history,
        "提问：" + (q.trim() || "请解读"),
        "布丁：" + answer.slice(0, 900),
      ]);
      Q("");
    } catch (err) {
      E(
        (typeof err === "string" ? err : "网络不可用。") +
          " 请继续查看本地解读。",
      );
    } finally {
      B(false);
    }
  }
  return (
    <div className="privateAI">
      <b>✧ 私人 AI · Gemini</b>
      {history.map((s, i) => (
        <p key={i}>{s}</p>
      ))}
      <textarea
        aria-label="问布丁"
        disabled={busy}
        maxLength={240}
        value={q}
        onChange={(e) => Q(e.target.value)}
        placeholder={history.length ? "继续追问…" : "想问布丁什么？可直接解读"}
      />
      <details>
        <summary>查看将发送的内容</summary>
        <p>{prompt}</p>
      </details>
      <small>
        发送至 Google，免费服务可能使用内容改进模型。请勿填写隐私信息。每天最多
        10 次，仅供娱乐。
      </small>
      <button disabled={busy || (!!history.length && !q.trim())} onClick={run}>
        {busy
          ? "布丁正在思考…"
          : history.length
            ? "同意发送追问"
            : "同意发送给 Gemini"}
      </button>
      <small role="status">{error}</small>
    </div>
  );
}
