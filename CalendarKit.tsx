import { useMemo, useState } from "react";
import { DateTime as D } from "luxon";
import { NextMoonQuarter, SearchMoonQuarter } from "astronomy-engine";
import { Solar } from "lunar-typescript";
import { z } from "zod";
import {
  Hourglass,
  CalendarSearch,
  Stamp,
  MoonStar,
  Trash2,
  Check,
  Plus,
} from "lucide-react";
import { forecast, labels, type Profile } from "./engine";
import "./kit.css";

const day = (s: string) => D.fromISO(s, { zone: "UTC" });
const iso = (d: D) => d.toISODate()!;
const dateSchema = z.iso
  .date()
  .refine((s) => s >= "1901-01-01" && s <= "2099-12-31");
const item = z.object({
  id: z.string(),
  title: z.string().trim().min(1).max(48),
});
export const kitSchema = z.object({
  events: z.array(item.extend({ date: dateSchema })),
  habits: z.array(item.extend({ days: z.array(dateSchema) })),
});
type Kit = z.infer<typeof kitSchema>;
const key = "pudding1kit";
export const readKit = (): Kit =>
  kitSchema.parse(
    JSON.parse(localStorage.getItem(key) || '{"events":[],"habits":[]}'),
  );
const phases = ["新月", "上弦月", "满月", "下弦月"];
export function skyMonth(month: string) {
  const first = D.fromISO(month + "-01", { zone: "Asia/Shanghai" });
  const sky: Record<number, { term?: string; moon?: number; time?: string }> =
    {};
  for (let i = 1; i <= first.daysInMonth!; i++) {
    const term = Solar.fromYmd(first.year, first.month, i)
      .getLunar()
      .getJieQi();
    if (term) sky[i] = { term };
  }
  for (
    let q = SearchMoonQuarter(first.toJSDate());
    +q.time.date < +first.plus({ months: 1 });
    q = NextMoonQuarter(q)
  ) {
    const t = D.fromJSDate(q.time.date, { zone: "Asia/Shanghai" });
    sky[t.day] = { ...sky[t.day], moon: q.quarter, time: t.toFormat("HH:mm") };
  }
  return sky;
}
type Sky = ReturnType<typeof skyMonth>;
export function SkyMark({ event }: { event?: Sky[number] }) {
  if (!event) return null;
  const m = event.moon;
  return (
    <span className="skyMark">
      {event.term}
      {m != null && (
        <svg width="12" height="12" viewBox="0 0 14 14" aria-label={phases[m]}>
          <circle
            cx="7"
            cy="7"
            r="6"
            stroke="#aa8043"
            strokeWidth="1"
            fill={m === 2 ? "#ffda80" : "#294268"}
          />
          {m % 2 === 1 && (
            <path
              d={m === 1 ? "M7 1a6 6 0 0 1 0 12Z" : "M7 1a6 6 0 0 0 0 12Z"}
              fill="#ffda80"
            />
          )}
        </svg>
      )}
    </span>
  );
}
export function streak(days: string[], today: string) {
  const set = new Set(days);
  let n = 0,
    d = day(today);
  if (!set.has(today)) d = d.minus({ days: 1 });
  while (set.has(iso(d))) {
    n++;
    d = d.minus({ days: 1 });
  }
  return n;
}
const tools = ["倒数日", "择日助手", "习惯打卡", "节气月相"];
const cats = ["综合", "学习考试", "约会", "理财整理", "出行", "放松休息"];
function guess(s: string) {
  return /考试|学|复习|论文|答辩|面试/.test(s)
    ? 1
    : /约|恋|告白|表白|见面/.test(s)
      ? 2
      : /钱|账|财/.test(s)
        ? 3
        : /旅行|出行|游|出发|搬家|出门/.test(s)
          ? 4
          : /休息|放松|睡/.test(s)
            ? 5
            : 0;
}
const rewards = [1, 3, 7, 14, 30];
export function CalendarKit({
  date,
  today,
  p,
  sky,
  go,
}: {
  date: string;
  today: string;
  p: Profile | null;
  sky: Sky;
  go: (s: string, id?: number) => void;
}) {
  const [kit, K] = useState(readKit),
    [panel, B] = useState(-1),
    [title, T] = useState(""),
    [when, W] = useState(date),
    [habit, H] = useState(""),
    [what, Q] = useState(""),
    [cat, C] = useState(0),
    [weekend, E] = useState(false);
  const save = (next: Kit) => {
    try {
      localStorage.setItem(key, JSON.stringify(kitSchema.parse(next)));
      K(next);
      return true;
    } catch {
      alert("保存失败，请检查浏览器空间或输入内容。");
      return false;
    }
  };
  const events = [...kit.events].sort((a, b) => a.date.localeCompare(b.date));
  const nearest = events.find((x) => x.date >= today);
  const remain = (d: string) =>
    Math.round(day(d).diff(day(today), "days").days);
  const countText = (d: string) =>
    remain(d) > 0
      ? "还有 " + remain(d) + " 天"
      : d === today
        ? "就是今天"
        : "已过 " + -remain(d) + " 天";
  const options = useMemo(
    () =>
      panel !== 1
        ? []
        : Array.from({ length: 30 }, (_, i) => day(today).plus({ days: i }))
            .filter((t) => (!weekend || t.weekday >= 6) && t.year <= 2099)
            .map((t) => ({ t, score: forecast(iso(t), p).scores[cat] }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 3),
    [cat, weekend, p, today, panel],
  );
  const select = (s: string, id?: number) => {
    go(s, id);
    requestAnimationFrame(() =>
      document.querySelector(".week")?.scrollIntoView({ block: "center" }),
    );
  };
  const week = Array.from({ length: 7 }, (_, i) =>
    iso(day(today).minus({ days: 6 - i })),
  );
  return (
    <section className="kit">
      <div className="kbuttons">
        {[Hourglass, CalendarSearch, Stamp, MoonStar].map((I, i) => (
          <button
            key={i}
            aria-pressed={panel === i}
            onClick={() => {
              B(panel === i ? -1 : i);
              if (i === 0 && !title) W(date);
            }}
          >
            <I size={19} />
            {tools[i]}
          </button>
        ))}
      </div>
      {panel === -1 && nearest && (
        <button className="krow" onClick={() => B(0)}>
          <b>{nearest.title}</b>
          <span>{countText(nearest.date)} ›</span>
        </button>
      )}
      {panel === 0 && (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                title.trim() &&
                save({
                  ...kit,
                  events: [
                    ...kit.events,
                    {
                      title: title.trim(),
                      date: when,
                      id: crypto.randomUUID(),
                    },
                  ],
                })
              )
                T("");
            }}
          >
            <input
              aria-label="倒数日名称"
              placeholder="考试、生日、纪念日…"
              maxLength={48}
              required
              value={title}
              onChange={(e) => T(e.target.value)}
            />
            <div className="krow">
              <input
                aria-label="倒数日日期"
                type="date"
                min="1901-01-01"
                max="2099-12-31"
                required
                value={when}
                onChange={(e) => W(e.target.value)}
              />
              <button className="kadd">
                <Plus size={15} />
                添加倒数日
              </button>
            </div>
          </form>
          {[
            ...events.filter((x) => x.date >= today),
            ...events.filter((x) => x.date < today).reverse(),
          ].map((x) => (
            <div className="krow" key={x.id}>
              <button className="kname" onClick={() => select(x.date)}>
                <b>{x.title}</b>
                <small>{x.date}</small>
              </button>
              <strong>{countText(x.date)}</strong>
              <button
                aria-label={"删除倒数日" + x.title}
                onClick={() =>
                  confirm("删除这条倒数日？") &&
                  save({ ...kit, events: events.filter((y) => y.id !== x.id) })
                }
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </>
      )}
      {panel === 1 && (
        <>
          <input
            aria-label="想做的事"
            placeholder="想做什么？例如期末复习、约会、旅行"
            value={what}
            maxLength={48}
            onChange={(e) => {
              Q(e.target.value);
              C(guess(e.target.value));
            }}
          />
          <div className="krow">
            <select
              aria-label="择日类别"
              value={cat}
              onChange={(e) => C(+e.target.value)}
            >
              {cats.map((n, i) => (
                <option key={n} value={i}>
                  {n}
                </option>
              ))}
            </select>
            <label>
              <input
                type="checkbox"
                checked={weekend}
                onChange={(e) => E(e.target.checked)}
              />
              只看周末
            </label>
          </div>
          <small>
            从今天起 30 天 · 按{p ? "个人" : "访客"}
            {labels[cat]}排序，同分优先近期。点日期查看，评分仅供娱乐。
          </small>
          {options.map(({ t, score }, i) => (
            <button
              key={iso(t)}
              className="krow"
              onClick={() => select(iso(t), cat)}
            >
              <b>
                {i + 1}　{t.toFormat("M 月 d 日")} · 周
                {"一二三四五六日"[t.weekday - 1]}
              </b>
              <strong>{score} 分 ›</strong>
            </button>
          ))}
        </>
      )}
      {panel === 2 && (
        <>
          <form
            className="krow"
            onSubmit={(e) => {
              e.preventDefault();
              if (!habit.trim()) return;
              if (kit.habits.some((x) => x.title === habit.trim()))
                return alert("已有这个习惯");
              if (
                save({
                  ...kit,
                  habits: [
                    ...kit.habits,
                    { title: habit.trim(), id: crypto.randomUUID(), days: [] },
                  ],
                })
              )
                H("");
            }}
          >
            <input
              aria-label="新习惯"
              required
              maxLength={48}
              value={habit}
              onChange={(e) => H(e.target.value)}
              placeholder="早睡、背单词、喝水…"
            />
            <button className="kadd">添加习惯</button>
          </form>
          <small>
            点日期打卡或取消，可补记最近 7 天。连续打卡解锁布丁贴纸。
          </small>
          {kit.habits.map((x) => {
            const run = streak(x.days, today),
              days = [...x.days].sort();
            let best = 0,
              n = 0;
            days.forEach((s, i) => {
              n =
                i && iso(day(days[i - 1]).plus({ days: 1 })) === s ? n + 1 : 1;
              best = Math.max(best, n);
            });
            return (
              <div className="kh" key={x.id}>
                <div className="krow">
                  <b>{x.title}</b>
                  <small>
                    连续 {run} 天 · 最长 {best} 天
                  </small>
                  <button
                    aria-label={"删除习惯" + x.title}
                    onClick={() =>
                      confirm("删除习惯和它的全部打卡记录？") &&
                      save({
                        ...kit,
                        habits: kit.habits.filter((y) => y.id !== x.id),
                      })
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="kweek">
                  {week.map((s) => (
                    <button
                      key={s}
                      aria-label={s + x.title}
                      aria-pressed={days.includes(s)}
                      onClick={() =>
                        save({
                          ...kit,
                          habits: kit.habits.map((y) =>
                            y.id === x.id
                              ? {
                                  ...y,
                                  days: days.includes(s)
                                    ? days.filter((d) => s !== d)
                                    : [...days, s],
                                }
                              : y,
                          ),
                        })
                      }
                    >
                      {s === today ? "今天" : day(s).toFormat("M/d")}
                      <span>
                        {days.includes(s) ? <Check size={16} /> : "·"}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="krewards">
                  {rewards.map((r, j) => (
                    <span
                      key={r}
                      className={best >= r ? "won" : ""}
                      aria-label={r + "天" + (best >= r ? "已获得" : "未解锁")}
                    >
                      <svg
                        viewBox="0 0 42 36"
                        width="37"
                        height="32"
                        aria-hidden="true"
                      >
                        <path
                          d="M5 15L6 3 16 9Q21 7 26 9L36 3 37 16Q43 33 21 33T5 15Z"
                          fill={
                            [
                              "#ffdda0",
                              "#fcb9b9",
                              "#acdccf",
                              "#c4c6ff",
                              "#ffd064",
                            ][j]
                          }
                          stroke="#694536"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M13 18v2m16-2v2m-12 3q2 3 4 0 2 3 4 0"
                          stroke="#664330"
                          strokeWidth="2"
                          strokeLinecap="round"
                          fill="none"
                        />
                        <text
                          x="21"
                          y="16"
                          fontSize="10"
                          textAnchor="middle"
                          fill="#815034"
                        >
                          {"✦♥☾✿♛"[j]}
                        </text>
                      </svg>
                      {r} 天
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </>
      )}
      {panel === 3 && (
        <>
          <small>
            {date.slice(0, 7)} ·
            北京时间，点下方日期定位。使用日历上方箭头切换月份。
          </small>
          {Object.entries(sky).map(([i, x]) => (
            <button
              className="krow"
              key={i}
              onClick={() => select(date.slice(0, 8) + i.padStart(2, "0"))}
            >
              <b>
                {i} 日　{x.term} {x.moon != null && phases[x.moon]}
              </b>
              <span>
                {x.time} <SkyMark event={{ moon: x.moon }} /> ›
              </span>
            </button>
          ))}
        </>
      )}
    </section>
  );
}
