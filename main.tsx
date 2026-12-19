import { CalendarKit, skyMonth, SkyMark } from "./CalendarKit";
import { Life } from "./Life";
import { Agenda, readPlans } from "./Agenda";
import { Ink } from "./CalendarInk";
import { Ziwei } from "./Ziwei";
import { Trend } from "./Trend";
import { Liuyao } from "./Liuyao";
import { Ritual, Lucky } from "./Today";
import { Layers } from "lucide-react";
import "./ritual.css";
import { summary, type Unit } from "./engine";
import { PeriodDetail, rangeLabel, unitNames } from "./PeriodDetail";
import { ScoreDetail } from "./ScoreDetail";
import { Insights } from "./Insights";
import { Birth } from "./Birth";
import { Charts } from "./charts";
import { Backup, Reading } from "./extras";
import { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import { DateTime as D } from "luxon";
import {
  MoonStar,
  Sun,
  CalendarDays,
  Orbit,
  UserRound,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
} from "lucide-react";
import { chart, forecast, labels, type Profile } from "./engine";
import { Companion } from "./Companion";
import "./style.css";
import { useSky } from "./Sky";
registerSW({
  onRegisteredSW(_, r) {
    if (r) {
      setInterval(() => r.update(), 3600000);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) r.update();
      });
    }
  },
});
function ScoreCharm({ id }: { id: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {
        [
          null,
          <g>
            <path
              fillOpacity=".22"
              d="M12 7Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 2Z"
            />
            <path d="M12 7v13M6 9l2 .5M16 9.5l2-.5" />
          </g>,
          <g>
            <path d="M12 21C8 18 2 14 2 8.5 2 3 9 2 12 7c3-5 10-4 10 1.5C22 14 16 18 12 21Z" />
            <path d="M5.5 9q0-2 2-2" fill="none" stroke="white" />
          </g>,
          <g>
            <circle cx="12" cy="12" r="9.5" fillOpacity=".25" />
            <path
              d="m12 6 1.8 4 4.2.5-3.2 3 .8 4.2-3.6-2-3.6 2 .8-4.2-3.2-3 4.2-.5Z"
              strokeWidth="1"
            />
          </g>,
          <g>
            <path d="M2 10 22 3l-6 18-5-7Z" fillOpacity=".28" />
            <path d="M11 14 22 3M11 14l-2 5" fill="none" />
          </g>,
          <g>
            <circle cx="12" cy="12" r="9.5" fillOpacity=".23" />
            <path d="M8.5 10v1m7-1v1M8 14q4 5 8 0" fill="none" />
          </g>,
        ][id]
      }
    </svg>
  );
}
const tabs = ["今日", "日历", "六爻", "命盘", "我的"];
const now = () => D.local().toISODate()!,
  fmt = (d: D) => d.toISODate()!,
  read = (k: string) =>
    JSON.parse(localStorage.getItem("pudding1" + k) || "null");
function save(k: string, v: unknown) {
  try {
    localStorage.setItem("pudding1" + k, JSON.stringify(v));
    return true;
  } catch {
    alert("本地保存失败，请检查存储空间和权限");
    return false;
  }
}
const min = "1901-01-01",
  max = "2099-12-31";
function App() {
  const skySettings = useSky();
  const [plans, setPlans] = useState(readPlans);
  const marks = useMemo(() => {
    const m = new Map<string, boolean>();
    for (const x of plans) m.set(x.date, (m.get(x.date) ?? true) && x.done);
    return m;
  }, [plans]);
  const [today, T] = useState(now),
    [tab, B] = useState(0),
    [slipDay, openSlip] = useState(""),
    [date, A] = useState(today),
    [offset, setOffset] = useState(0),
    [unit, U] = useState<Unit | null>(null),
    [p, P] = useState<Profile | null>(() => read("profile")),
    [hide, H] = useState<number[]>(() => read("hide") || []),
    [modal, M] = useState(-1),
    [filter, F] = useState(0),
    [days, N] = useState(7),
    [plain, L] = useState(false);
  useEffect(() => {
    const t = setInterval(() => T(now()), 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document
        .querySelectorAll("main > :not(header,nav,dialog,[hidden])")
        .forEach((el) =>
          el.animate(
            [
              { opacity: 0.45, translate: "0 5px" },
              { opacity: 1, translate: "0 0" },
            ],
            { duration: 220, easing: "ease-out" },
          ),
        );
    }
  }, [tab, today]);
  useEffect(() => {
    if (modal < 0) return;
    const el = document.querySelector("dialog")!;
    el.showModal();
    return () => el.close();
  }, [modal]);
  const c = useMemo(() => p && chart(p), [p]),
    anchor = D.fromISO(today, { zone: "UTC" }),
    day = tab === 1 ? date : fmt(anchor.plus({ days: offset })),
    d = D.fromISO(day, { zone: "UTC" }),
    f = forecast(day, p);
  const report = useMemo(
    () => (tab === 0 && unit ? summary(today, unit, p) : null),
    [tab, unit, today, p],
  );
  const display = report?.scores || f.scores;
  const show = (i: number) => (report ? display[i].toFixed(1) : display[i]);
  const change = (s: string) => {
    if (s >= min && s <= max && D.fromISO(s).isValid) A(s);
  };
  const detail = (i: number) => M(i);
  const list = (
    <>
      <div className="row">
        <h2>
          ✧　
          {report
            ? "本" + unitNames[report.unit]
            : day === today
              ? "今日"
              : d.toFormat("M月d日")}
          指引
        </h2>
        <button onClick={() => M(10)}>
          <SlidersHorizontal size={16} /> 自定义
        </button>
      </div>
      {tab === 0 && (
        <>
          {[0, 1, 2, 3, 4, 5].some((i) => !hide.includes(i)) && (
            <>
              <div className="horizons" role="group" aria-label="评分周期">
                {([null, "week", "month", "year"] as const).map((x) => (
                  <button
                    key={x || "daily"}
                    aria-pressed={unit === x}
                    onClick={() => {
                      U(x);
                      setOffset(0);
                    }}
                  >
                    {x
                      ? "本" + unitNames[x]
                      : offset && !unit
                        ? "当日"
                        : "今日"}
                  </button>
                ))}
              </div>
              {report && (
                <small className="rangeLabel">
                  {rangeLabel(report)} · {report.rows.length} 天日均
                </small>
              )}
              <section
                className={report ? "bars aggregate" : "bars"}
                aria-label={(report ? rangeLabel(report) : day) + "运势评分"}
              >
                {!hide.includes(0) && (
                  <button className="score" onClick={() => detail(0)}>
                    <span>综合分数</span>
                    <span>
                      <strong>{show(0)}</strong> 分
                    </span>
                  </button>
                )}
                {[2, 3, 1, 4, 5]
                  .filter((i) => !hide.includes(i))
                  .map((i) => (
                    <button
                      key={i}
                      className={"meter t" + i}
                      onClick={() => detail(i)}
                      aria-label={labels[i] + show(i) + "分"}
                    >
                      <span className="rail">
                        <i style={{ height: show(i) + "%" }} />
                      </span>
                      <b>{show(i)}</b>
                      <span>
                        {["", "学业", "桃花", "财运", "出行", "情绪"][i]}
                        <ScoreCharm id={i} />
                      </span>
                    </button>
                  ))}
              </section>
            </>
          )}
          {!report && !hide.includes(0) && (
            <button className="advice" onClick={() => detail(0)}>
              <Sparkles size={17} />
              <span>
                {f.pairs[0][0]}，{f.pairs[0][1]}
              </span>
              <ChevronRight size={15} />
            </button>
          )}
          {labels.every((_, i) => hide.includes(i)) && (
            <button onClick={() => M(10)}>选择要显示的指引</button>
          )}
        </>
      )}
      {report && (
        <small className="periodNote">
          以上为本{unitNames[report.unit]}均分，点分数看趋势。下方为今日内容。
        </small>
      )}
      {!tab && (
        <Ritual
          p={p}
          day={day}
          cast={() => B(2)}
          open={slipDay === day}
          toggle={() => openSlip(slipDay === day ? "" : day)}
        />
      )}
      {!tab && <Lucky key={"l" + day} day={day} p={p} hide={hide} />}
      {tab === 0 && (
        <Insights
          hide={hide}
          p={p}
          day={day}
          edit={() => B(4)}
          go={(s, i) => {
            A(s);
            F(i);
            B(1);
            window.scrollTo(0, 0);
          }}
        />
      )}
      <Reading key={"reading" + day + JSON.stringify(p)} date={day} p={p} />
      <footer>历法取自 lunar-typescript · 评分与解读仅供娱乐</footer>
    </>
  );
  const monthKey = date.slice(0, 7);
  const sky = useMemo(
    () => (tab === 1 ? skyMonth(monthKey) : {}),
    [monthKey, tab],
  );
  const data = useMemo(() => {
    if (tab !== 1) return;
    const start = D.fromISO(date, { zone: "UTC" }),
      first = start.startOf("month"),
      score = (day: D) => forecast(fmt(day), p).scores[filter];
    const rows = Array.from(
      { length: first.daysInMonth! },
      (_, i) => forecast(fmt(first.plus({ days: i })), p).scores,
    );
    const picks = [1, 2, 4]
      .filter((id) => !hide.includes(id))
      .map((id) => {
        const scores = rows.map((row) => row[id]),
          best = Math.max(...scores);
        const winners = scores.flatMap((s, i) => (s === best ? [i + 1] : []));
        return {
          id,
          name: id === 1 ? "学习" : id === 2 ? "约会" : "出行",
          best,
          winners,
          day:
            winners.find((n) => fmt(first.set({ day: n })) >= today) ??
            winners[0],
        };
      });
    return {
      first,
      picks,
      month: rows.map((row) => row[filter]),
      points: Array.from(
        {
          length: Math.min(
            days,
            1 + D.fromISO(max, { zone: "UTC" }).diff(start, "days").days,
          ),
        },
        (_, i) => score(start.plus({ days: i })),
      ),
    };
  }, [date, days, filter, p, tab, hide, today]);
  return (
    <main>
      <header>
        <MoonStar color="#b3884c" />
        <h1>
          {["布丁占星馆", "运势日历", "六爻起卦", "我的命盘", "我的"][tab]}
        </h1>
        <span aria-hidden="true" style={{ width: 24 }} />{" "}
      </header>
      {!tab && (
        <>
          <button
            className="date"
            onClick={() => {
              A(day);
              B(1);
            }}
          >
            {d.toFormat("yyyy 年 M 月 d 日")}　周
            {"一二三四五六日"[d.weekday - 1]} <i /> 农历{f.lunar.split(" ·")[0]}{" "}
            <ChevronRight size={14} />
          </button>
          <Companion
            key={day}
            day={day}
            birthday={p?.date}
            hidden={hide.includes(9)}
            message={f.msg}
            draw={() => {
              openSlip(day);
              requestAnimationFrame(() =>
                document.querySelector("#slip")?.scrollIntoView({
                  block: "center",
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                }),
              );
            }}
          />
          {!p && (
            <button className="guest" onClick={() => B(4)}>
              访客运势 · 去「我的」建立档案 <ChevronRight size={14} />
            </button>
          )}
          <div className="seven" role="group" aria-label="昨天、今天和未来五天">
            {Array.from({ length: 7 }, (_, i) => {
              const delta = i - 1,
                x = anchor.plus({ days: delta });
              return (
                <button
                  key={delta}
                  aria-pressed={offset === delta}
                  aria-label={fmt(x)}
                  onClick={() => {
                    setOffset(delta);
                    U(null);
                  }}
                >
                  <span>
                    {delta === 0
                      ? "今天"
                      : delta === -1
                        ? "昨天"
                        : "周" + "一二三四五六日"[x.weekday - 1]}
                  </span>
                  <b>{x.day}</b>
                </button>
              );
            })}
          </div>
          {list}
        </>
      )}
      {tab === 1 && data && (
        <>
          <div className="row">
            <button
              aria-label="上月"
              onClick={() => change(fmt(d.minus({ months: 1 })))}
            >
              <ChevronLeft />
            </button>
            <input
              aria-label="选择日期"
              type="date"
              min={min}
              max={max}
              value={date}
              onChange={(e) => change(e.target.value)}
            />
            <button
              aria-label="下月"
              onClick={() => change(fmt(d.plus({ months: 1 })))}
            >
              <ChevronRight />
            </button>
          </div>
          <CalendarKit
            date={date}
            today={today}
            p={p}
            sky={sky}
            go={(s, id) => {
              change(s);
              if (id !== undefined) F(id);
            }}
          />
          <section>
            <div className="row">
              <select value={filter} onChange={(e) => F(+e.target.value)}>
                {labels.map((v, i) => (
                  <option key={v} value={i}>
                    {v}
                  </option>
                ))}
              </select>
              <button onClick={() => A(today)}>回到今天</button>
            </div>
            <div className={"week" + (data.picks.length ? " stamped" : "")}>
              {Array.from("一二三四五六日").map((v) => (
                <small key={v}>{v}</small>
              ))}
              {data.month.map((s, i) => (
                <button
                  key={i}
                  aria-label={
                    fmt(d.set({ day: i + 1 })) +
                    " " +
                    labels[filter] +
                    s +
                    "分" +
                    data.picks
                      .filter((x) => x.winners.includes(i + 1))
                      .map((x) => " " + x.name + "推荐日")
                      .join("")
                  }
                  aria-pressed={d.day === i + 1}
                  aria-current={
                    today === fmt(d.set({ day: i + 1 })) ? "date" : undefined
                  }
                  style={{
                    gridColumn: i === 0 ? data.first.weekday : undefined,
                  }}
                  className={
                    (d.day === i + 1 ? "active " : "") +
                    (s === Math.max(...data.month) ? "peak" : "")
                  }
                  onClick={() => A(fmt(d.set({ day: i + 1 })))}
                >
                  {i + 1}
                  <SkyMark event={sky[i + 1]} />
                  {marks.has(fmt(d.set({ day: i + 1 }))) && (
                    <span
                      className={
                        marks.get(fmt(d.set({ day: i + 1 })))
                          ? "planmark done"
                          : "planmark"
                      }
                    />
                  )}
                  <small>{s}</small>
                  <span className="stamps">
                    {data.picks
                      .filter((x) => x.winners.includes(i + 1))
                      .map((x) => (
                        <Ink key={x.id} id={x.id} />
                      ))}
                  </span>
                </button>
              ))}
            </div>
            <small>
              {plans.length > 0 && "绿点待办 · 空心已完成 · "}金圈标记本月最高分
              · {p ? "个人" : "访客"}运势
            </small>
            {data.picks.length > 0 && (
              <div className="inklegend">
                {data.picks.map((x) => (
                  <span key={x.id}>
                    <Ink id={x.id} />
                    {x.name}
                  </span>
                ))}
                <small>各项月最高分</small>
              </div>
            )}{" "}
          </section>
          <Agenda
            date={date}
            today={today}
            plans={plans}
            setPlans={setPlans}
            go={change}
          />
          <Trend
            key={date + "-" + filter + "-" + days}
            date={d}
            label={labels[filter]}
            values={data.points}
            days={days}
            toggle={() => N(days === 7 ? 30 : 7)}
            detail={() => M(filter)}
            go={change}
            tip={f.pairs[filter][0]}
          />
          <footer>历法取自 lunar-typescript · 评分与解读仅供娱乐</footer>
        </>
      )}
      <div hidden={tab !== 2}>
        <Liuyao />
      </div>
      {tab === 3 && <Ziwei p={p} today={today} edit={() => B(4)} />}{" "}
      {tab === 3 &&
        (c && p ? (
          <>
            <section>
              <div className="row">
                <b>八字四柱</b>
                <button onClick={() => L(!plain)}>
                  {plain ? "专业版" : "白话版"} ⇄
                </button>
              </div>
              <p>
                {p.place} · {p.zone} {c.offset}
                <br />
                {p.trueSun ? "近似真太阳时" : "当地时间"} {c.clock}
              </p>
              {plain ? (
                <p>
                  你的日主是「{c.day}」，五行属{c.elements[2][0]}
                  。年、月、日、时各用两个字表示，上字是天干，下字是地支。藏干指地支所含的天干，十神描述其他天干和日主的关系。
                </p>
              ) : null}
              {[
                ["", "年柱", "月柱", "日柱", "时柱"],
                ["十神", ...c.gods],
                ["天干", ...c.cols.map((x) => x[0])],
                ["地支", ...c.cols.map((x) => x[1])],
                ["藏干", ...c.hidden.map((x) => x.join(""))],
                ["五行", ...c.elements],
              ].map((a, i) => (
                <div key={i} className={"pillar r" + i}>
                  {a.map((x, j) => (
                    <span key={j}>{x}</span>
                  ))}
                </div>
              ))}
              <p>
                {Array.from("木火土金水")
                  .map(
                    (x) => x + " " + (c.elements.join("").split(x).length - 1),
                  )
                  .join("　")}
              </p>
              <small>
                只计四柱明字，不代表强弱。年按立春、月按节交接，日按零点换日，晚子时的时干沿用库规则。
              </small>
            </section>
            <Life key={JSON.stringify(p)} p={p} today={today} />
            <Charts p={p} today={today} />
          </>
        ) : (
          <section>建立档案后即可计算四柱。</section>
        ))}
      {tab === 4 && (
        <section>
          <button onClick={() => M(11)}>
            <UserRound /> {p ? "编辑" : "建立"}个人档案 <ChevronRight />
          </button>
          {p && (
            <p>
              {p.date}　{p.time} · {p.sex} · {p.place}
            </p>
          )}
          <small>资料仅保存在此设备的当前浏览器中。</small>
        </section>
      )}
      {tab === 4 && (
        <>
          <section>
            <button onClick={() => M(10)}>
              <SlidersHorizontal /> 自定义显示项目
            </button>
          </section>
          <section>
            <b>安装到 iPhone</b>
            <p>
              用 Safari 打开 HTTPS 地址，轻点分享 → 添加到主屏幕 → 以网页 App
              打开 → 添加。首次从图标联网打开并等待缓存完成。
            </p>
          </section>
        </>
      )}
      {tab === 4 && skySettings}
      {tab === 4 && <Backup p={p} hide={hide} />}
      <nav>
        {[Sun, CalendarDays, Layers, Orbit, UserRound].map((I, i) => (
          <button
            key={i}
            className={tab === i ? "selected" : ""}
            onClick={() => {
              if (i === 0) {
                setOffset(0);
                U(null);
                window.scrollTo(0, 0);
              }
              if (i === 1 && tab === 0) A(day);
              B(i);
            }}
          >
            <I />
            {tabs[i]}
          </button>
        ))}
      </nav>
      <dialog onCancel={() => M(-1)}>
        <div className="row">
          <h2>
            {(modal === 7 && day !== today ? "当日宜忌" : labels[modal]) ||
              (modal === 10 ? "自定义显示" : "个人档案")}
          </h2>
          <button aria-label="关闭" onClick={() => M(-1)}>
            <X />
          </button>
        </div>
        {modal >= 0 &&
          modal < 10 &&
          (report && modal < 6 ? (
            <PeriodDetail
              report={report}
              i={modal}
              go={(s) => {
                F(modal);
                A(s);
                B(1);
                M(-1);
              }}
            />
          ) : (
            <ScoreDetail day={day} i={modal} f={f} natal={p} hide={hide} />
          ))}
        {modal === 10 &&
          labels.map((x, i) => (
            <label key={x}>
              {x}
              <input
                type="checkbox"
                checked={!hide.includes(i)}
                onChange={() => {
                  const a = hide.includes(i)
                    ? hide.filter((v) => v !== i)
                    : [...hide, i];
                  if (save("hide", a)) H(a);
                }}
              />
            </label>
          ))}
        {modal === 11 && (
          <Birth
            p={p}
            today={today}
            save={(v) => {
              if (save("profile", v)) {
                P(v);
                M(-1);
              }
            }}
          />
        )}
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
