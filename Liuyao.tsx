import { classify } from "./question";
import { subjects, ReadingGua } from "./ReadingGua";
import { useState } from "react";
import { resolve } from "./gua";
const levels = ["初", "二", "三", "四", "五", "上"];
export function Liuyao() {
  const [question, Q] = useState(""),
    [topic, T] = useState(0),
    [at, A] = useState(0);
  const [draws, set] = useState<number[][]>([]);
  const lines = draws.map((a) => a.reduce((s, x) => s + x, 0)),
    count = lines.length;
  const category = classify(question, topic);
  const moves = lines.map((n) => n === 6 || n === 9);
  const complete = count === 6;
  function diagram(change: boolean) {
    const { bits, name } = resolve(lines, change);
    return (
      <div>
        <small>{change ? "变卦" : "本卦"}</small>
        <h2>{complete ? name : "待成卦"}</h2>
        {[5, 4, 3, 2, 1, 0].map((i) => (
          <div className="yaoline" key={i}>
            {!change && <small>{levels[i]}爻</small>}
            <i className={i >= count ? "empty" : bits[i] ? "yang" : "yin"} />
            <span>
              {!change && moves[i] ? (lines[i] === 6 ? "×" : "○") : ""}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <section className="gua">
      <small>✦　{complete ? "六爻已成" : "静心默想一件事"}　✦</small>
      {!count ? (
        <div className="ask">
          <select
            aria-label="问题类型"
            value={topic}
            onChange={(e) => T(+e.target.value)}
          >
            {subjects.map(([name], i) => (
              <option key={name} value={i}>
                {i === 0 ? "自动识别" : name}
              </option>
            ))}
          </select>
          <textarea
            aria-label="起卦问题"
            autoComplete="off"
            maxLength={180}
            rows={2}
            value={question}
            placeholder={subjects[topic][1]}
            onChange={(e) => Q(e.target.value)}
          />
          <small>
            {topic === 0 && question.trim()
              ? category
                ? "识别为" + subjects[category][0]
                : "未识别，可手动选分类"
              : "可留空默问"}{" "}
            · 仅本页保留　{question.length}/180
          </small>
        </div>
      ) : (
        <p className="asked">
          {subjects[category][0]} · {question.trim() || "心中默问"}
        </p>
      )}
      {!complete && (
        <div className="coins" key={count}>
          {(draws.at(-1) ?? [0, 0, 0]).map((v, i) => (
            <b key={i}>{v ? (v === 2 ? "字" : "背") : "✧"}</b>
          ))}
        </div>
      )}
      {!complete && (
        <div className="steps" aria-label={"已摇 " + count + " 次"}>
          {levels.map((v, i) => (
            <span
              key={v}
              aria-current={count === i ? "step" : undefined}
              className={i < count ? "done" : ""}
            >
              {v}爻
            </span>
          ))}
        </div>
      )}
      {count > 0 && (
        <div className="pair">
          {diagram(false)}
          {complete && diagram(true)}
        </div>
      )}
      <p aria-live="polite">
        {complete
          ? moves.some(Boolean)
            ? moves
                .map((m, i) => (m ? levels[i] + "爻" : ""))
                .filter(Boolean)
                .join("、") + "动，阴阳互换。"
            : "静卦 · 六爻皆静，本卦不变。"
          : count
            ? levels[count - 1] +
              "爻 · " +
              lines.at(-1) +
              " · " +
              ["老阴 × 动", "少阳", "少阴", "老阳 ○ 动"][lines[count - 1] - 6]
            : "从下往上，每次摇出一爻。"}
      </p>
      {complete && (
        <>
          <ReadingGua
            key={category}
            question={question}
            at={at}
            lines={lines}
            topic={category}
          />
          <label className="ask" style={{ display: "block" }}>
            调整解读分类 · 保留原卦
            <select
              aria-label="调整解读分类"
              value={topic}
              onChange={(e) => T(+e.target.value)}
            >
              {subjects.map(([name], i) => (
                <option key={name} value={i}>
                  {i === 0 ? "自动识别" : name}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <button
        className="shake"
        onClick={() => {
          if (complete) {
            set([]);
            Q("");
            T(0);
            window.scrollTo(0, 0);
            return;
          }
          if (!count) A(Date.now());
          set([
            ...draws,
            Array.from(
              crypto.getRandomValues(new Uint8Array(3)),
              (x) => 2 + (x & 1),
            ),
          ]);
        }}
      >
        {complete ? "重新起卦" : "摇铜钱　" + (count + 1) + " / 6"}
      </button>
      {!!count && !complete && (
        <button
          className="restartCast"
          onClick={() => {
            if (confirm("清空已摇出的爻，保留问题重新开始？")) {
              set([]);
              window.scrollTo(0, 0);
            }
          }}
        >
          修改问题并重摇
        </button>
      )}
      <details>
        <summary>怎么看卦象？</summary>三枚铜钱，字面计 2，背面计 3。相加得 7
        为少阳，8 为少阴，保持不变。6 为老阴（×），变为阳。9
        为老阳（○），变为阴。实线为阳，断线为阴。左侧本卦表示起始状态，动爻翻转后得到变卦。
        {lines.map((n, i) => (
          <div key={i}>
            {levels[i]}爻　{draws[i].join(" + ")} = {n}
          </div>
        ))}
      </details>
      <small>随机模拟三钱起卦，仅供娱乐</small>
    </section>
  );
}
