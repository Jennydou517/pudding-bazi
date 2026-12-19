import { answer } from "./question";
import { PrivateAI } from "./PrivateAI";
import { Solar } from "lunar-typescript";
import { DateTime } from "luxon";
import { layout, meaning, resolve } from "./gua";
export const subjects = [
  [
    "其他事项",
    "我该怎样推进这件事？",
    "列出能验证想法的最小一步，做完再决定。",
    "世爻",
  ],
  [
    "感情婚姻",
    "我该怎么和对方沟通？",
    "选一件具体的事说出感受，给对方留出回应时间。",
    "应爻",
  ],
  [
    "学业考试",
    "这次考试该怎样准备？",
    "限时做一组真题，把失分分成知识缺口和审题错误，明天重做。",
    "父母",
  ],
  [
    "工作事业",
    "这份工作适合我吗？",
    "先核对实际职责与考核方式，再比较成长空间。",
    "官鬼",
  ],
  [
    "财运投资",
    "这笔开支值得吗？",
    "先算清最坏情况下的损失，别凭卦象做投资决定。",
    "妻财",
  ],
  [
    "人际关系",
    "我该如何处理这次分歧？",
    "把亲眼看到的事与猜测分开，再向当事人核实。",
    "应爻",
  ],
  [
    "失物寻物",
    "我该从哪里开始找？",
    "从最后一次确认物品在手的地点倒推，逐个检查换过的包和外套。",
    "妻财",
  ],
  [
    "出行旅行",
    "周末坐高铁出行顺利吗？",
    "出发前核对路线、交通动态和目的地安排。",
    "世爻",
  ],
];
export function ReadingGua({
  lines,
  at,
  topic,
  question,
}: {
  lines: number[];
  at: number;
  topic: number;
  question: string;
}) {
  const t = DateTime.fromMillis(at, { zone: "Asia/Shanghai" });
  const l = Solar.fromYmdHms(
    t.year,
    t.month,
    t.day,
    t.hour,
    t.minute,
    t.second,
  ).getLunar();
  const month = l.getMonthInGanZhiExact(),
    day = l.getDayInGanZhiExact2(),
    empty = l.getDayXunKongExact2();
  const { palace, rows, mutual } = layout(lines, month, day, empty);
  const a = resolve(lines).name,
    b = resolve(lines, true).name;
  const [title, , tip, target] = subjects[topic];
  const response = answer(question, topic, lines);
  const focus = rows.flatMap((r, i) =>
    r.kin === target || r.mark + "爻" === target
      ? ["初二三四五上"[i] + "爻" + r.stem + "（" + r.state + "）"]
      : [],
  );
  return (
    <article className="explain">
      <b>布丁解卦 · {title}</b>
      {response && (
        <>
          <p>{response.headline}</p>
          <p>{response.detail}</p>
        </>
      )}
      {question.trim() && topic === 0 && (
        <p>还没识别出你想问的具体事项。可以在下方调整分类，不用重新摇卦。</p>
      )}
      <p>
        {a}的提示是「{meaning(a)}」。
        {a === b
          ? "六爻皆静，先观察现有做法有没有效果，再考虑调整。"
          : "从本卦到" +
            b +
            "，可以把下一步的重点放在「" +
            meaning(b) +
            "」上。"}
      </p>
      {!response && (!question.trim() || topic !== 0) && <p>{tip}</p>}
      <small>本页按问题关键词和卦象作娱乐解读，不预测实际结果。</small>
      <details>
        <summary>
          专业排盘 · {palace}宫 · 互卦{mutual}
        </summary>
        <small>首摇 {t.toFormat("yyyy-MM-dd HH:mm")} 北京时间</small>
        <p>
          月建 {month}　日辰 {day}　旬空 {empty}
        </p>
        {rows
          .map((r, i) => (
            <div key={i}>
              {"初二三四五上"[i]}　{r.spirit}　{r.kin} {r.stem} {r.mark}　
              {r.state}
            </div>
          ))
          .reverse()}
        <p>
          按分类参考{target}，{focus.join("、") || "本卦未明现"}。
        </p>
        <small>
          按节气换月，零点换日。旺衰按月支五行简评，合指六合。仅列参考用神，未分析伏神。
        </small>
      </details>
      <PrivateAI
        context={[
          "六爻 · " + title,
          "问题：" + question,
          "本卦 " + a + " 变卦 " + b + " 互卦 " + mutual + " " + palace + "宫",
          "月建 " + month + " 日辰 " + day + " 旬空 " + empty,
          "参考 " + target,
          ...rows.map((r, i) =>
            [
              "初二三四五上"[i] + "爻",
              lines[i],
              r.kin,
              r.stem,
              r.mark,
              r.spirit,
              r.state,
            ].join(" "),
          ),
        ].join("\n")}
      />
    </article>
  );
}
