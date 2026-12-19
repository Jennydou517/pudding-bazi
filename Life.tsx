import { useEffect, useState } from "react";
import { labels, type Profile } from "./engine";
export function Life({ p, today }: { p: Profile; today: string }) {
  const first = +p.date.slice(0, 4),
    last = Math.min(2099, first + 100);
  const [year, Y] = useState(
      Math.min(last, Math.max(first, +today.slice(0, 4))),
    ),
    [id, I] = useState(0),
    [rows, R] = useState<number[][]>([]),
    [error, E] = useState(false);
  useEffect(() => {
    const w = new Worker(new URL("./years.ts", import.meta.url), {
      type: "module",
    });
    w.onmessage = (e) => R(e.data);
    w.onerror = () => E(true);
    w.postMessage({ p, first, last });
    return () => w.terminate();
  }, [p, first, last]);
  const vals = rows.map((r) => r[id]),
    n = year - first,
    v = vals[n],
    lo = Math.floor(Math.min(...vals)) - 1,
    hi = Math.ceil(Math.max(...vals)) + 1;
  const x = (i: number) => 14 + (312 * i) / Math.max(1, last - first),
    y = (s: number) => 18 + (95 * (hi - s)) / (hi - lo);
  return (
    <section className="life">
      <div className="row">
        <b>人生运势曲线</b>
        <select
          aria-label="人生曲线类别"
          value={id}
          onChange={(e) => I(+e.target.value)}
        >
          {labels.slice(0, 6).map((s, i) => (
            <option value={i} key={i}>
              {s}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <p>曲线暂时无法生成，请刷新后重试。</p>
      ) : v == null ? (
        <p>正在计算年度趋势…</p>
      ) : (
        <>
          <div className="krow">
            <button
              aria-label="上一年"
              disabled={year === first}
              onClick={() => Y(year - 1)}
            >
              ‹
            </button>
            <b>
              {year} 年 · 当年满 {n} 岁
            </b>
            <strong>{v.toFixed(1)} 分</strong>
            <button
              aria-label="下一年"
              disabled={year === last}
              onClick={() => Y(year + 1)}
            >
              ›
            </button>
          </div>
          <svg
            viewBox="0 0 340 140"
            width="100%"
            aria-label="年度评分走势"
            onClick={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              Y(
                first +
                  Math.round(
                    Math.min(
                      1,
                      Math.max(
                        0,
                        (((e.clientX - b.left) * 340) / b.width - 14) / 312,
                      ),
                    ) *
                      (last - first),
                  ),
              );
            }}
          >
            {[lo, hi, (lo + hi) / 2].map((s) => (
              <g key={s}>
                <path
                  d={"M14 " + y(s) + "h312"}
                  stroke="#e8d9bc"
                  strokeDasharray="3 4"
                />
                <text x="3" y={y(s) - 4} fontSize="10" fill="#8c7153">
                  {s}
                </text>
              </g>
            ))}
            <polyline
              points={vals.map((s, i) => x(i) + "," + y(s)).join(" ")}
              fill="none"
              stroke="#b78a45"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d={"M" + x(n) + " 8V116"}
              stroke="#254c66"
              strokeDasharray="2 2"
            />
            <circle cx={x(n)} cy={y(v)} r="5" fill="#234662" stroke="white" />
            {Array.from(
              { length: Math.floor((last - first) / 20) + 1 },
              (_, i) => (
                <text
                  key={i}
                  x={x(20 * i)}
                  y="135"
                  fontSize="10"
                  fill="#726450"
                  textAnchor="middle"
                >
                  {first + i * 20}
                </text>
              ),
            )}
          </svg>
          <input
            aria-label="查看年份"
            type="range"
            min={first}
            max={last}
            value={year}
            onChange={(e) => Y(+e.target.value)}
          />
          <p>
            {n
              ? "比上一年" +
                (v === vals[n - 1]
                  ? "持平"
                  : (v > vals[n - 1] ? "上升 " : "下降 ") +
                    Math.abs(v - vals[n - 1]).toFixed(1) +
                    " 分")
              : "出生年"}
            　·　{Math.floor(n / 10) * 10}–
            {Math.min(last - first, Math.floor(n / 10) * 10 + 9)} 岁均分{" "}
            {((a: number[]) => a.reduce((s, b) => s + b, 0) / a.length)(
              vals.slice(n - (n % 10), n - (n % 10) + 10),
            ).toFixed(1)}
          </p>
        </>
      )}
      <small>
        点曲线或拖动滑块查看年份。每月取 15
        日的个人评分算平均，出生年从出生当天起取样。与首页全年逐日均分可能不同。纵轴随分数范围变化，仅供娱乐。
      </small>
    </section>
  );
}
