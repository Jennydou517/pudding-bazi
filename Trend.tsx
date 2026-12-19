import { useState } from "react";
import type { DateTime } from "luxon";
export function Trend({
  date,
  values,
  label,
  days,
  toggle,
  go,
  detail,
  tip,
}: {
  date: DateTime;
  values: number[];
  label: string;
  days: number;
  toggle: () => void;
  go: (day: string) => void;
  detail: () => void;
  tip: string;
}) {
  const [index, pick] = useState(0);
  const last = values.length - 1;
  const at = (i: number) => date.plus({ days: i });
  const x = (i: number) => (last ? 12 + (296 * i) / last : 160);
  const top = Math.max(...values),
    peak = values.indexOf(top);
  const lo = Math.min(...values) - 4,
    hi = top + 4;
  const y = (v: number) => 20 + (64 * (hi - v)) / (hi - lo);
  const path = values.map((v, i) => x(i) + "," + y(v)).join(" ");
  return (
    <section className="trend">
      <div className="row">
        <b>
          {label} · {date.toFormat("M/d")} 起
        </b>
        <button onClick={toggle}>{days} 日曲线 ⇄</button>
      </div>
      <div className="row stats">
        <small>
          {values.length} 天均分　
          {(values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)}
        </small>
        <button onClick={() => pick(peak)}>
          最高 {top} 分 · {at(peak).toFormat("M/d")}
        </button>
      </div>
      <div className="plot">
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <defs>
            <linearGradient id="wash" x2="0" y2="1">
              <stop stopColor="#d6b271" stopOpacity=".32" />
              <stop offset="1" stopColor="#d6b271" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M12 24H308M12 52H308M12 80H308"
            strokeDasharray="3 4"
            stroke="#e8decc"
          />
          <polygon
            points={x(0) + ",96 " + path + " " + x(last) + ",96"}
            fill="url(#wash)"
          />
          <polyline
            fill="none"
            stroke="#b08851"
            strokeWidth="2"
            points={path}
          />
          <path
            d={"M" + x(index) + " 16V92"}
            stroke="#b08851"
            strokeDasharray="2 3"
          />
          {values.map((v, i) => (
            <g key={i}>
              <circle
                cx={x(i)}
                cy={y(v)}
                r={i === index ? 5 : last < 7 ? 3.8 : 2.6}
                fill={i === index ? "#193456" : "#b3894b"}
                stroke="#fff"
                strokeWidth="1"
              />
              {(last < 7 || i === index) && (
                <text
                  x={x(i)}
                  y={y(v) - 10}
                  fontSize="11"
                  textAnchor="middle"
                  fill="#203654"
                >
                  {v}
                </text>
              )}
            </g>
          ))}
        </svg>
        <input
          disabled={!last}
          type="range"
          min="0"
          max={last}
          value={index}
          onChange={(e) => pick(+e.target.value)}
          aria-label="滑动查看每日分数"
          aria-valuetext={
            at(index).toFormat("M月d日") + " " + values[index] + "分"
          }
        />
      </div>
      <div className="row">
        <small>{date.toFormat("MM/dd")}</small>
        <small>滑动看分数</small>
        <small>{at(last).toFormat("MM/dd")}</small>
      </div>
      <button
        className="inspect"
        onClick={() => (index ? go(at(index).toISODate()!) : detail())}
      >
        {at(index).toFormat("M 月 d 日")}　{values[index]} 分　
        {index ? "查看当日 ›" : tip + " ›"}
      </button>
    </section>
  );
}
