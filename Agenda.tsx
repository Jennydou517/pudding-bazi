import { useState } from "react";
import { z } from "zod";
import { CalendarCheck, Check, Plus, PenLine, Trash2 } from "lucide-react";
import "./agenda.css";
export const planSchema = z.array(
  z.object({
    id: z.string(),
    date: z.iso
      .date()
      .min(10)
      .refine((s) => s >= "1901-01-01" && s <= "2099-12-31"),
    time: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
    title: z.string().trim().min(1).max(100),
    done: z.boolean(),
  }),
);
type Plans = z.infer<typeof planSchema>;
const key = "pudding1plans";
export function readPlans(): Plans {
  return planSchema.parse(JSON.parse(localStorage.getItem(key) || "[]"));
}
export function Agenda({
  compact = false,
  date,
  today,
  plans,
  setPlans,
  go,
}: {
  compact?: boolean;
  date: string;
  today: string;
  plans: Plans;
  setPlans: (p: Plans) => void;
  go: (d: string) => void;
}) {
  const [month, M] = useState(false),
    [pending, P] = useState(false),
    [draft, D] = useState<Plans[number] | null>(null);
  const all = plans
    .filter((x) => x.date.slice(0, 7) === date.slice(0, 7))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const rows = all.filter(
    (x) => (month || x.date === date) && (!(pending || compact) || !x.done),
  );
  if (compact && !rows.length) return null;
  const save = (next: Plans) => {
    try {
      localStorage.setItem(key, JSON.stringify(planSchema.parse(next)));
      setPlans(next);
      return true;
    } catch {
      alert("保存失败，请检查内容或浏览器存储空间。");
      return false;
    }
  };
  const short = (d: string) =>
    Number(d.slice(5, 7)) + "月" + Number(d.slice(8)) + "日";
  return (
    <section className={compact ? "agenda compactPlan" : "agenda"}>
      <div className="row">
        <strong>
          <CalendarCheck size={18} />{" "}
          {compact
            ? "今日待办"
            : month
              ? Number(date.slice(5, 7)) + "月安排"
              : short(date) + (date === today ? " · 今天" : "")}
        </strong>
        {compact ? (
          <button onClick={() => go(today)}>日历管理 ›</button>
        ) : (
          <button
            className="addPlan"
            onClick={() =>
              D({
                id: crypto.randomUUID(),
                date,
                title: "",
                time: "",
                done: false,
              })
            }
          >
            <Plus size={16} />
            加日程
          </button>
        )}
      </div>
      {!compact && (
        <div className="row afilter">
          <button aria-pressed={!month} onClick={() => M(false)}>
            当天
          </button>
          <button aria-pressed={month} onClick={() => M(true)}>
            本月 {all.filter((x) => x.done).length}/{all.length}
          </button>
          <button aria-pressed={pending} onClick={() => P(!pending)}>
            {pending ? "✓ " : ""}只看待办
          </button>
        </div>
      )}
      {draft && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.title.trim()) return;
            const item = { ...draft, title: draft.title.trim() };
            if (save([...plans.filter((x) => x.id !== draft.id), item])) {
              D(null);
              if (!compact || item.date !== today) go(item.date);
              M(false);
              P(false);
            }
          }}
        >
          <input
            autoFocus
            aria-label="日程内容"
            required
            maxLength={100}
            placeholder="例如：交实验报告、和朋友吃饭"
            value={draft.title}
            onChange={(e) => D({ ...draft, title: e.target.value })}
          />
          <div className="row">
            <input
              type="date"
              aria-label="日程日期"
              min="1901-01-01"
              max="2099-12-31"
              required
              value={draft.date}
              onChange={(e) => D({ ...draft, date: e.target.value })}
            />
            <input
              type="time"
              aria-label="时间（可选）"
              value={draft.time}
              onChange={(e) => D({ ...draft, time: e.target.value })}
            />
          </div>
          <div className="row">
            <small>不填时间即全天</small>
            <button type="button" onClick={() => D(null)}>
              取消
            </button>
            <button className="addPlan" disabled={!draft.title.trim()}>
              保存
            </button>
          </div>
        </form>
      )}
      {!rows.length && !draft && (
        <p>
          {pending
            ? "没有待办事项"
            : month
              ? "这个月还没有安排。"
              : "这天还空着，记一件想做的事吧。"}
        </p>
      )}
      {rows.map((x) => (
        <div className="atask" key={x.id}>
          <button
            className="tick"
            aria-label={(x.done ? "取消完成" : "完成") + x.title}
            aria-pressed={x.done}
            onClick={() =>
              save(
                plans.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)),
              )
            }
          >
            {x.done && <Check size={15} />}
          </button>
          <button
            className="atext"
            onClick={() => {
              go(x.date);
              M(false);
            }}
          >
            <small>
              {month ? short(x.date) + " · " : ""}
              {x.time || "全天"}
              {!x.done && x.date < today ? " · 已过期" : ""}
            </small>
            <span>{x.title}</span>
          </button>
          {!compact && (
            <>
              <button aria-label={"编辑" + x.title} onClick={() => D(x)}>
                <PenLine size={16} />
              </button>
              <button
                aria-label={"删除" + x.title}
                onClick={() => {
                  if (
                    confirm("删除这条日程？") &&
                    save(plans.filter((y) => y.id !== x.id)) &&
                    draft?.id === x.id
                  )
                    D(null);
                }}
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      ))}
      {!compact && (
        <small>仅保存在当前浏览器，不发送提醒。可在「我的」备份。</small>
      )}
    </section>
  );
}
