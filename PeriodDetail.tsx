import { summary, labels } from "./engine";
export const unitNames = { week: "周", month: "月", year: "年" };
type Report = ReturnType<typeof summary>;
export function rangeLabel({ rows }: Report) {
  return (
    rows[0].day.replaceAll("-", ".") +
    " – " +
    rows.at(-1)!.day.replaceAll("-", ".")
  );
}
export function PeriodDetail({
  report: r,
  i,
  go,
}: {
  report: Report;
  i: number;
  go: (day: string) => void;
}) {
  const n = r.scores[i],
    delta = +(n - r.previous[i]).toFixed(1);
  const sorted = [...r.rows].sort((a, b) => b.scores[i] - a.scores[i]);
  const high = sorted[0],
    low = sorted.at(-1)!,
    span = high.scores[i] - low.scores[i];
  const unit = unitNames[r.unit];
  const months = r.unit === "year";
  const groups = months
    ? Array.from({ length: 12 }, (_, j) =>
        r.rows.filter((x) => +x.day.slice(5, 7) === j + 1),
      )
    : r.rows.map((x) => [x]);
  const values = groups.map(
    (g) => g.reduce((a, b) => a + b.scores[i], 0) / g.length,
  );
  const best = values.indexOf(Math.max(...values));
  const count = r.rows.filter((x) => x.scores[i] >= 76).length;
  return (
    <div className="analysis">
      <small>{rangeLabel(r)}</small>
      <div className="readingHead">
        <strong>
          {n.toFixed(1)}
          <small> 分</small>
        </strong>
        <b>本{unit}日均分</b>
      </div>
      <div className="compare">
        <span>
          上{unit} {r.previous[i].toFixed(1)} 分
        </span>
        <span>
          {delta === 0
            ? "与上期持平"
            : (delta > 0 ? "上升 " : "下降 ") +
              Math.abs(delta).toFixed(1) +
              " 分"}
        </span>
      </div>
      <h3>{months ? "各月均分" : "每日分数"}</h3>
      <div className="histogram">
        {values.map((v, j) => (
          <span
            key={j}
            style={{ height: v + "%" }}
            className={j === best ? "gold" : ""}
            title={v.toFixed(1)}
          />
        ))}
      </div>
      <div className="row">
        <small>{months ? "1月" : r.rows[0].day.slice(5)}</small>
        <small>{months ? "12月" : r.rows.at(-1)!.day.slice(5)}</small>
      </div>
      <p>
        本{unit}共 {r.rows.length} 天，{labels[i]}有 {count} 天达到 76
        分或更高。
        {months && (
          <>
            其中 {best + 1} 月的均分最高，达到 {values[best].toFixed(1)} 分。
          </>
        )}
        {span >= 15
          ? "高低相差 " + span + " 分，安排紧凑的日子可以多留些余量。"
          : "日分相差不大，可以按原有节奏安排。"}
      </p>
      <p>
        {
          [
            "选一个想推进的目标，把精力集中的时段留给最费心的部分。",
            "把模拟练习和复盘分开安排，状态一般时先整理错题。",
            "想约人见面，可以提前问问双方的时间，不必只盯着分数最高的一天。",
            "先列出固定支出，再为临时开销留余量。分数不代表投资收益。",
            "决定出发日期前，优先核对天气和交通状况。",
            "给忙碌的日子留一段独处时间，看看什么活动最能让你放松。",
          ][i]
        }
      </p>
      {[high, low].map((row, j) => (
        <button className="jumpDay" key={j} onClick={() => go(row.day)}>
          {j ? "最低" : "最高"}分日　{row.day}
          <b>{row.scores[i]} 分 ›</b>
        </button>
      ))}
      <small>
        并列时显示首个日期，点击可查看当天。均分含本期未来日期，供娱乐参考。
      </small>
    </div>
  );
}
