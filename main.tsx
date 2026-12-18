import { Liuyao } from "./Liuyao";
import { Ritual, Hours, Lucky } from "./Today";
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
  BookOpen,
  Heart,
  Wallet,
  Compass,
  Smile,
  Shirt,
  Clock,
  Feather,
  Stars,
  X,
  Sparkles,
  Cat,
} from "lucide-react";
import { chart, forecast, labels, type Profile } from "./engine";
import cat from "./cat.svg?raw";
import "./style.css";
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
const icons = [
    Sun,
    BookOpen,
    Heart,
    Wallet,
    Compass,
    Smile,
    Shirt,
    Stars,
    Clock,
    Cat,
  ],
  tabs = ["今日", "日历", "六爻", "命盘", "我的"];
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
  const [today, T] = useState(now),
    [tab, B] = useState(0),
    [slipDay, openSlip] = useState(""),
    [date, A] = useState(today),
    [offset, setOffset] = useState(0),
    [unit, U] = useState<Unit | null>(null),
    [p, P] = useState<Profile | null>(() => read("profile")),
    [hide, H] = useState<number[]>(() => read("hide") || []),
    [modal, M] = useState(-1),
    [talk, S] = useState(""),
    [filter, F] = useState(0),
    [days, N] = useState(7),
    [plain, L] = useState(false);
  useEffect(() => {
    const t = setInterval(() => T(now()), 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    S("");
    window.scrollTo(0, 0);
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
  function speak() {
    const a = [
      "本喵只收罐头，不收画饼。",
      "摸一下就好，别得寸进尺。",
      "水晶球说，你该休息了。",
      "看什么？没见过天才猫吗？",
    ].filter((v) => v !== talk);
    S(a[Math.floor(Math.random() * a.length)]);
  }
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
                      S("");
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
                        <ChevronRight size={11} />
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
      <Insights
        hide={hide}
        p={p}
        day={day}
        edit={() => M(11)}
        go={(s, i) => {
          A(s);
          F(i);
          B(1);
          window.scrollTo(0, 0);
        }}
      />
      <div className="grid">
        {labels.map((label, i) => {
          const I = icons[i];
          return !hide.includes(i) && (i >= 6 || tab) ? (
            <button key={i} className={"tile t" + i} onClick={() => detail(i)}>
              <span>
                <I size={19} /> {i === 7 && day !== today ? "当日宜忌" : label}
                <b>{f.scores[i]}</b>
              </span>
              <small>{f.pairs[i][0]}</small>
            </button>
          ) : null;
        })}
      </div>
      {!tab && (
        <>
          <Lucky key={"l" + day} day={day} p={p} hide={hide} />
          <Hours
            key={"h" + day + JSON.stringify(p)}
            day={day}
            p={p}
            hide={hide}
          />
        </>
      )}
      <Reading key={"reading" + day + JSON.stringify(p)} date={day} p={p} />
      <footer>历法取自 lunar-typescript · 评分与解读仅供娱乐</footer>
    </>
  );
  const data = useMemo(() => {
    if (tab !== 1) return;
    const start = D.fromISO(date, { zone: "UTC" }),
      first = start.startOf("month"),
      score = (day: D) => forecast(fmt(day), p).scores[filter];
    return {
      first,
      month: Array.from({ length: first.daysInMonth! }, (_, i) =>
        score(first.plus({ days: i })),
      ),
      points: Array.from({ length: days }, (_, i) =>
        score(start.plus({ days: i })),
      ),
    };
  }, [date, days, filter, c, tab]);
  return (
    <main>
      <header>
        <MoonStar color="#b3884c" />
        <h1>
          {["布丁占星馆", "运势日历", "六爻起卦", "我的命盘", "我的"][tab]}
        </h1>
        <button aria-label="个人档案" onClick={() => M(11)}>
          <UserRound />
        </button>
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
          <button
            className="hero"
            aria-label="和布丁聊天"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const hit =
                Math.hypot(
                  ((e.clientX - rect.left) / rect.width) * 360 - 180,
                  ((e.clientY - rect.top) / rect.height) * 222 - 178,
                ) < 31;
              if (!hit) return speak();
              openSlip(day);
              requestAnimationFrame(() =>
                document
                  .querySelector("#slip")
                  ?.scrollIntoView({ block: "center", behavior: "smooth" }),
              );
            }}
            dangerouslySetInnerHTML={{ __html: cat }}
          />
          {!hide.includes(9) && (
            <button className="bubble" onClick={speak}>
              <span>布丁说</span>
              {talk || f.msg}
            </button>
          )}
          {hide.includes(9) && talk && <p>{talk}</p>}
          {!p && (
            <button className="guest" onClick={() => M(11)}>
              访客运势 · 添加出生档案，查看个人解读 <ChevronRight size={14} />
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
                    S("");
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
            <div className="week">
              {Array.from("一二三四五六日").map((v) => (
                <small key={v}>{v}</small>
              ))}
              {data.month.map((s, i) => (
                <button
                  key={i}
                  style={{
                    gridColumn: i === 0 ? data.first.weekday : undefined,
                  }}
                  className={
                    d.day === i + 1
                      ? "active"
                      : s === Math.max(...data.month)
                        ? "peak"
                        : ""
                  }
                  onClick={() => A(fmt(d.set({ day: i + 1 })))}
                >
                  {i + 1}
                  <small>{s}</small>
                </button>
              ))}
            </div>
            <small>金圈标记本月最高分 · {p ? "个人" : "访客"}运势</small>
          </section>
          <section>
            <div className="row">
              <b>
                {labels[filter]} · {f.scores[filter]} 分
              </b>
              <button onClick={() => N(days === 7 ? 30 : 7)}>
                {days} 日曲线 ⇄
              </button>
            </div>
            <svg viewBox="0 0 320 90">
              <path d="M8 20H312M8 50H312M8 80H312" stroke="#ece2d1" />
              <polyline
                fill="none"
                stroke="#b08851"
                strokeWidth="2"
                points={data.points
                  .map(
                    (s, i) => 8 + (i * 304) / (days - 1) + "," + (200 - 2 * s),
                  )
                  .join(" ")}
              />
              {data.points.map((s, i) => (
                <circle
                  key={i}
                  onClick={() => change(fmt(d.plus({ days: i })))}
                  cx={8 + (i * 304) / (days - 1)}
                  cy={200 - 2 * s}
                  r="3"
                  fill="#21365a"
                >
                  <title>{s}</title>
                </circle>
              ))}
            </svg>
            <div className="row">
              <small>{d.toFormat("MM/dd")}</small>
              <small>{d.plus({ days: days - 1 }).toFormat("MM/dd")}</small>
            </div>
            <button onClick={() => M(filter)}>
              {f.pairs[filter][0]} <ChevronRight size={16} />
            </button>
          </section>
          {list}
        </>
      )}
      <div hidden={tab !== 2}>
        <Liuyao />
      </div>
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
            <Charts p={p} today={today} />
          </>
        ) : (
          <section>建立档案后即可计算四柱。</section>
        ))}
      {tab >= 3 && (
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
                S("");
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
