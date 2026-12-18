import { useMemo, useState } from "react";
import { chart, god, type Profile } from "./engine";
import { DateTime as D } from "luxon";
import { astro } from "iztro";
import {
  Body,
  GeoVector,
  Ecliptic,
  MakeTime,
  e_tilt,
  SiderealTime,
} from "astronomy-engine";
const signs =
    "白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼".split(" "),
  names = Array.from("日月水金火木土天海冥");
const rad = Math.PI / 180,
  norm = (x: number) => ((x % 360) + 360) % 360;
function positions(t: Date) {
  return [
    Body.Sun,
    Body.Moon,
    Body.Mercury,
    Body.Venus,
    Body.Mars,
    Body.Jupiter,
    Body.Saturn,
    Body.Uranus,
    Body.Neptune,
    Body.Pluto,
  ].map((b) => Ecliptic(GeoVector(b, t, true)).elon);
}
function aspects(a: number[], b: number[]) {
  return a.flatMap((x, i) =>
    b.flatMap((y, j) => {
      if (a === b && i >= j) return [];
      const delta = Math.abs(norm(x - y + 180) - 180);
      return [0, 60, 90, 120, 180].flatMap((deg, k) =>
        Math.abs(delta - deg) <= (a === b ? 6 : 3)
          ? [
              names[i] +
                ["合", "六合", "刑", "拱", "冲"][k] +
                names[j] +
                " " +
                Math.abs(delta - deg).toFixed(1) +
                "°",
            ]
          : [],
      );
    }),
  );
}
function zodiac(x: number) {
  return (
    signs[Math.floor(x / 30)] +
    " " +
    (Math.floor((x % 30) * 10) / 10).toFixed(1) +
    "°"
  );
}
function western(p: Profile, t: Date, target: Date) {
  if (!Number.isFinite(p.lon) || !Number.isFinite(p.lat))
    return <p>请在个人档案中补填出生地经纬度。</p>;
  if (Math.abs(p.lat) >= 89.99) return <p>极点附近暂不支持上升点计算。</p>;
  const e = e_tilt(MakeTime(t)).tobl * rad,
    theta = (SiderealTime(t) * 15 + p.lon) * rad;
  let asc = norm(
    Math.atan2(
      Math.cos(theta),
      -Math.sin(theta) * Math.cos(e) - Math.tan(p.lat * rad) * Math.sin(e),
    ) / rad,
  );
  if (
    Math.sin(asc * rad) * Math.cos(e) * Math.cos(theta) -
      Math.cos(asc * rad) * Math.sin(theta) <
    0
  )
    asc = norm(asc + 180);
  const start = 30 * Math.floor(asc / 30),
    a = positions(t),
    b = positions(target);
  const angle = (v: number) => (180 + start - v) * rad;
  const xy = (v: number, r: number) => ({
    x: 160 + r * Math.cos(angle(v)),
    y: 160 + r * Math.sin(angle(v)),
  });
  const position = (x: number) =>
    zodiac(x) + " · " + (Math.floor(norm(x - start) / 30) + 1) + "宫";
  return (
    <>
      <p>上升 · {zodiac(asc)}　整宫制</p>
      <svg
        viewBox="0 0 320 320"
        className="wheel"
        aria-label="本命星盘，内圈本命，外圈行运"
      >
        {[153, 123, 77].map((r) => (
          <circle
            key={r}
            cx="160"
            cy="160"
            r={r}
            fill="none"
            stroke="#baa06c"
          />
        ))}
        {signs.map((s, i) => {
          const v = i * 30,
            u = xy(v, 77),
            w = xy(v, 153);
          return (
            <g key={s}>
              <line
                x1={u.x}
                y1={u.y}
                x2={w.x}
                y2={w.y}
                stroke="#bea775"
                opacity=".65"
              />
              <text {...xy(v + 15, 138)}>{s}</text>
              <text {...xy(v + 15, 64)}>
                {Math.floor(norm(v - start) / 30) + 1}
              </text>
            </g>
          );
        })}
        {[a, b].map((arr, j) =>
          arr.map((v, i) => (
            <circle
              key={i}
              cx={xy(v, 91 + j * 20).x}
              cy={xy(v, 91 + j * 20).y}
              r="4"
              fill={j ? "#f4c777" : "#c9e4fa"}
              stroke="#182941"
            >
              <title>{names[i] + position(v)}</title>
            </circle>
          )),
        )}
        <text x="160" y="160" style={{ fontSize: 28 }}>
          ☾
        </text>
      </svg>
      <small>
        蓝点为本命，金点为行运。热带黄道，地心视位置，均标本命宫位。行运取出生地时区正午。
      </small>
      <div className="planets">
        <b>星</b>
        <b>本命</b>
        <b>行运</b>
        {names.map((s, i) => (
          <div key={s}>
            <b>{s}</b>
            <span>{position(a[i])}</span>
            <span>{position(b[i])}</span>
          </div>
        ))}
      </div>
      <h3>本命相位</h3>
      {aspects(a, a).join(" · ") || "无"}
      <h3>行运对本命</h3>
      {aspects(b, a).join(" · ") || "无"}
      <p>
        <small>
          列出合、六合、刑、拱、冲，数值为偏离精确相位的角度。本命容许度
          6°，行运 3°。天、海、冥分别为天王星、海王星、冥王星。
        </small>
      </p>
    </>
  );
}
function renderChart(p: Profile, date: string, mode: number) {
  const c = chart(p),
    h = c.localClock.hour;
  if (mode === 1) {
    if (p.sex === "未指定") return <p>请先编辑档案，选择排盘性别。</p>;
    const z = astro.bySolar(
      c.clock.slice(0, 10),
      Math.floor((h + 1) / 2),
      p.sex === "男" ? "男" : "女",
      true,
      "zh-CN",
    );
    return (
      <>
        <p>
          {z.fiveElementsClass} · 命主 {z.soul} · 身主 {z.body}
        </p>
        <small>
          按档案用时排盘，采用 iztro 默认晚子时规则，闰月分上下半月。
        </small>
        <div className="palaces">
          {z.palaces.map((v) => (
            <article key={v.name}>
              <b>
                {v.name}宫{v.isBodyPalace ? " · 身" : ""}
              </b>{" "}
              {v.heavenlyStem}
              {v.earthlyBranch}
              <p>
                {v.majorStars
                  .map((s) => s.name + (s.brightness || "") + (s.mutagen || ""))
                  .join("、") || "无主星"}
              </p>
              <small>
                {[...v.minorStars, ...v.adjectiveStars]
                  .map((s) => s.name + (s.mutagen || ""))
                  .join("、")}
              </small>
            </article>
          ))}
        </div>
      </>
    );
  }
  const flow = chart({ ...p, date, time: "12:00" });
  if (mode === 2)
    return western(p, c.instant.toJSDate(), flow.instant.toJSDate());
  const pillars = flow.cols.slice(0, 3);
  return (
    <>
      <p>以出生地正午为准 · 本命日主 {c.day}</p>
      {pillars.map((s, i) => (
        <article key={i}>
          <b>
            {["流年", "流月", "流日"][i]}　{s}　{flow.elements[i]}　
            {god(c.day, s[0])}
          </b>
          <br />
          <small>
            藏干　
            {flow.hidden[i]
              .map((x) => x + "（" + god(c.day, x) + "）")
              .join(" ")}
          </small>
        </article>
      ))}
      <h3>大运</h3>
      {p.sex === "未指定" ? (
        <p>请先选择排盘性别以确定顺逆。</p>
      ) : (
        luck(p, c, date)
      )}
    </>
  );
}
function luck(p: Profile, c: ReturnType<typeof chart>, date: string) {
  const yun = c.terms.getYun(p.sex === "男" ? 1 : 0, 2);
  const first = yun.getStartSolar().toYmdHms();
  return (
    <>
      <small>
        {yun.isForward() ? "顺行" : "逆行"} · 节气起运法二 · 东八区 {first}{" "}
        起运。金色标出所选日期正午所在大运。
      </small>
      {yun
        .getDaYun(13)
        .slice(1)
        .map((v, i) => {
          const start = D.fromSQL(first, { zone: "UTC+8" }).plus({
              years: 10 * i,
            }),
            t = D.fromISO(date + "T12:00", { zone: p.zone }),
            s = v.getGanZhi();
          return (
            <article
              key={i}
              className={
                t >= start && t < start.plus({ years: 10 }) ? "current" : ""
              }
            >
              {start.toISODate()} 起　<b>{s}</b>　{god(c.day, s[0])} ·{" "}
              {v.getXunKong()}空
            </article>
          );
        })}
    </>
  );
}
export function Charts({ p, today }: { p: Profile; today: string }) {
  const [mode, M] = useState(0),
    [date, A] = useState(today);
  const view = useMemo(() => {
    try {
      return renderChart(p, date, mode);
    } catch {
      return <p>该档案或日期无法计算，请核对生日、时区及坐标。</p>;
    }
  }, [mode, p, date]);
  return (
    <section className="charts">
      <div className="row">
        {["大运流盘", "紫微斗数", "西方星盘"].map((s, i) => (
          <button
            className={mode === i ? "active" : ""}
            key={i}
            onClick={() => M(i)}
          >
            {s}
          </button>
        ))}
      </div>
      {mode !== 1 && (
        <label>
          查看日期
          <input
            type="date"
            min="1901-01-01"
            max="2099-12-31"
            value={date}
            onChange={(e) => {
              if (e.target.value && e.target.validity.valid) A(e.target.value);
            }}
          />
        </label>
      )}
      {view}
    </section>
  );
}
