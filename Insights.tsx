import {
  allTopics,
  dailySet,
  dayLead,
  interplay,
  stageLeads,
  phases,
  stageStory,
  topics,
} from "./stories";
import { useMemo, useState } from "react";
import { cycles, type Profile } from "./engine";
import { ChevronDown, ChevronRight, Sparkles } from "lucide-react";

type Theme = [string, string, string, string, string, string, string];
const themes: Record<string, Theme> = {
  正印: [
    "让知识串起来",
    "学习",
    "分心",
    "比起再收藏一堆资料，把已经读过的东西串成自己的思路，更容易看出哪里还没弄懂。",
    "选一个难点，合上书讲给自己听。",
    "把相似的错题放在一起，每周重新做一次。",
    "选一门想长期学的课，给每个阶段留一次复习。",
  ],
  偏印: [
    "换个角度找答案",
    "灵感",
    "内耗",
    "熟悉的方法卡住时，换一种表达方式可能会有帮助。留意那些还没经过验证的猜想。",
    "把最绕的一段话画成图。",
    "用两种方法解决同一类题，再比较耗时。",
    "给一项冷门兴趣留出试学期，再决定是否深学。",
  ],
  正官: [
    "把重要的事排在前面",
    "秩序",
    "拖延",
    "目标一多，注意力容易被最急的消息带走。先确认交付标准，才能知道力气该花在哪里。",
    "把最近的截止时间写在便签上。",
    "把任务拆成每周能验收的小成果。",
    "把考试或申请的关键节点标进日历，倒推准备时间。",
  ],
  七杀: [
    "把压力拆成小步",
    "行动",
    "急躁",
    "有挑战的事情容易让人急着证明自己。把注意力放回第一步，给意外留一点余地。",
    "先做十分钟最不想碰的任务。",
    "给难度最高的项目留一周缓冲。",
    "选一项有挑战的目标，提前写好备选方案。",
  ],
  正财: [
    "让每一笔花费有去处",
    "规划",
    "冲动",
    "固定支出不太显眼，累积起来却很值得留意。把常用和闲置分开看，取舍会更轻松。",
    "看一眼最近扣费的自动续订。",
    "为日常开销和娱乐分别留一笔预算。",
    "把学费、旅行等大额支出按月份列出来。",
  ],
  偏财: [
    "给新机会留一点余地",
    "探索",
    "跟风",
    "朋友的推荐可能让你想尝试新东西。先想清楚自己真正需要什么，再决定投入多少时间和钱。",
    "把心动的东西留在购物车里过一晚。",
    "为新爱好设一个试用预算。",
    "定期回头看哪些投入带来了真正的乐趣。",
  ],
  食神: [
    "给喜欢的事留点时间",
    "创作",
    "松懈",
    "从一件让自己愉快的小事开始，往往更容易进入状态。别让追求完美挤掉动手的乐趣。",
    "拍张照片，写三句感想。",
    "每周给自己留一个不被打扰的创作时段。",
    "整理一份自己的作品集，记录慢慢积累的变化。",
  ],
  伤官: [
    "让好点子被听见",
    "表达",
    "口角",
    "发现问题很快，说出口前可以稍微慢一点。把质疑换成一个具体提议，对方更容易接住。",
    "发消息前读一遍，删掉一句带刺的话。",
    "找一位信任的人给自己的作品提意见。",
    "挑一个想表达的主题，用持续的作品说明观点。",
  ],
  比肩: [
    "按自己的节奏走",
    "自主",
    "比较",
    "同伴的进度可以提供参考，但你也需要自己的衡量标准。试着把注意力放回已经完成的小事。",
    "给自己定一个能独立完成的小目标。",
    "每周只和上周的自己比较一次。",
    "给个人计划留出独立时间，定期检查方向。",
  ],
  劫财: [
    "先说好彼此的边界",
    "协作",
    "冲动",
    "一起做事能带来动力，也容易让分工和花费变得模糊。提前说明各自能承担的部分，会少些误会。",
    "约朋友前先确认时间和预算。",
    "把共同任务的分工写成一张清单。",
    "为长期合作约好复盘时间和调整方式。",
  ],
};
const longTerm: Record<string, [[string, string], [string, string]]> = {
  正印: [
    [
      "把基础打牢",
      "回头看看这一年最想掌握的能力，哪些知识会反复用到？为它们留足练习时间，学过的东西才留得住。",
    ],
    [
      "找到反复出错的地方",
      "这段时间可以回头整理笔记，看看几次失分背后是不是同一个原因。",
    ],
  ],
  偏印: [
    [
      "给好奇心一个方向",
      "有些兴趣刚开始很吸引人，真正做过一轮才知道喜不喜欢。给自己几次试错的机会，再决定把时间留给什么。",
    ],
    [
      "试试第二种解法",
      "遇到同一类问题总卡在一个地方，可以用几周时间比较不同做法，记下哪种最适合自己。",
    ],
  ],
  正官: [
    [
      "先定下重要节点",
      "把准备时间长、错过后要再等一年的事列出来，优先安排那些需要别人配合的环节。",
    ],
    [
      "每周完成一件看得见的事",
      "一个月的计划容易越写越满。先确定最后要交出什么，再给每一周留一个检查点。",
    ],
  ],
  七杀: [
    [
      "挑战也需要退路",
      "想做的大事越有难度，越值得把能寻求的帮助写清楚。遇到变化时就知道先找谁商量。",
    ],
    [
      "别让截止日期挤在一起",
      "重任务集中在同一周时，先问清哪些可以提前，哪些能商量延期。",
    ],
  ],
  正财: [
    [
      "提早安排大额开销",
      "学期、假期和纪念日往往带来集中花费。把它们放在同一张日历上，更容易看清哪几个月需要留出余量。",
    ],
    [
      "给快乐也留一份预算",
      "先弄清固定支出占多少，再决定哪些小享受值得保留，月底就少些临时取舍。",
    ],
  ],
  偏财: [
    [
      "分清新鲜感和长久兴趣",
      "回看过去几次尝试，哪些你愿意反复投入时间？从这些体验里选择下一年的重心。",
    ],
    [
      "先体验，再决定",
      "一项新爱好可以先从体验课或借用工具开始，等新鲜感过去再决定要不要添置装备。",
    ],
  ],
  食神: [
    [
      "留下成长的痕迹",
      "一年的小作品放在一起，能看出自己喜欢什么、在哪些地方进步了。保留初稿也有意义。",
    ],
    [
      "给创作留个固定时段",
      "如果总等有空才做喜欢的事，日常琐事很容易挤走这段时间。提前约好自己会更容易坚持。",
    ],
  ],
  伤官: [
    [
      "找到自己的表达方式",
      "试着用不同形式讲同一个想法，留意自己说得最自然、别人也最听得懂的方式。",
    ],
    [
      "让反馈帮你改稿",
      "在交出最后一版之前，可以先问读者记住了哪一句、哪部分还没看懂。",
    ],
  ],
  比肩: [
    [
      "把选择权留给自己",
      "决定长期方向时，先问问即使没人比较，自己还愿意做什么。答案可以帮你挑出真正想坚持的事。",
    ],
    [
      "用自己的进度作参照",
      "别人的进展很显眼，自己的进步却常常很细微。每周留一条具体记录，月底回看会更清楚。",
    ],
  ],
  劫财: [
    [
      "让长期合作走得更稳",
      "一起做事久了，彼此能投入的时间可能会变。事先约定怎么调整分工，能少一些难以开口的时刻。",
    ],
    [
      "把分工说清楚",
      "一起推进的事情多了，容易出现两个人都在等对方的情况。约好谁来做最后确认。",
    ],
  ],
};
type Cycle = ReturnType<typeof cycles>[number];
type Context = {
  ids: number[];
  p: Profile;
  day: string;
  focus: number;
  go: (s: string, n: number) => void;
};
function Roundup({
  items,
}: {
  items: {
    id: number;
    score: string;
    headline: string;
    detail: string;
    peak?: () => void;
  }[];
}) {
  if (!items.length) return null;
  return (
    <div className="roundup">
      {items.map((x) => (
        <details key={x.id}>
          <summary>
            <b>{topics[x.id]}</b>
            <span>{x.headline}</span>
            <em>{x.score}</em>
            <ChevronDown size={13} />
          </summary>
          <p>{x.detail}</p>
          {x.peak && (
            <button className="morePeak" onClick={x.peak}>
              在日历查看高分日 <ChevronRight size={14} />
            </button>
          )}
        </details>
      ))}
    </div>
  );
}
function Stage({ v, p, day, focus, go, ids }: Context & { v: Cycle }) {
  const data = useMemo(() => phases(v, p), [v, p]);
  const current = Math.max(
    0,
    data.findIndex((x) => x.group.some((r) => r.day === day)),
  );
  const [stage, choose] = useState(current);
  const story = stageStory(data, stage, focus || stageLeads(data, ids)[stage]);
  const item = data[stage];
  const turns = useMemo(() => {
    if (v.index !== 1) return [];
    const rows = data.flatMap((x) => x.group);
    const changes = rows
      .slice(1)
      .map((row, i) => {
        const before = rows[i].scores[story.id],
          after = row.scores[story.id];
        return { day: row.day, before, after, delta: after - before };
      })
      .filter((x) => Math.abs(x.delta) >= 5)
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
    const picks: typeof changes = [];
    for (const x of changes) {
      if (
        picks.every(
          (y) =>
            Math.abs(Date.parse(y.day) - Date.parse(x.day)) >= 3 * 86400000,
        )
      )
        picks.push(x);
      if (picks.length === 2) break;
    }
    return picks.sort((a, b) => a.day.localeCompare(b.day));
  }, [data, story.id, v.index]);
  const others = focus
    ? []
    : ids
        .filter((i) => i !== story.id)
        .map((id) => {
          const x = stageStory(data, stage, id);
          const score = item.avg[id].toFixed(1);
          return {
            id,
            score,
            headline: x.text.split(/[，。？！]/)[0],
            detail: x.text + x.note + x.metric + "。",
            peak: () => go(x.peak, id),
          };
        });
  const high = Math.max(...item.group.map((x) => x.scores[story.id]));
  const low = Math.min(...item.group.map((x) => x.scores[story.id]));
  const highest = Math.max(...data.map((x) => x.avg[story.id]));
  return (
    <div className="stages">
      <div className="stageNav" role="group" aria-label={v.name + "阶段"}>
        {data.map((x, j) => (
          <button key={j} aria-pressed={stage === j} onClick={() => choose(j)}>
            {x.name}
            {j === current && <i aria-label="所选日期所在阶段" />}
          </button>
        ))}
      </div>
      <small>
        {story.range} · {topics[story.id]}
        {focus
          ? item.avg[story.id] === highest
            ? " · 本期最高"
            : ""
          : [
              " · 优势",
              " · 留意",
              " · 高低相差 " + (high - low) + " 分",
              " · 季度变化",
            ][stage]}
      </small>
      {!focus && stage === 1 && (
        <p>
          这一段可以给{topics[story.id]}多留点心思。
          {item.avg[story.id] >= 76
            ? "整体分数仍在较高区间，重点是维持节奏。"
            : "先把能提前安排的小事处理好，临时决定就少一些。"}
        </p>
      )}
      <p>
        {story.text} {story.pattern}
      </p>
      <p className="rhythm">{story.note}</p>
      <button className="peakLink" onClick={() => go(story.peak, story.id)}>
        {story.metric} <ChevronRight size={14} />
      </button>
      {v.index === 1 && (
        <details className="turns">
          <summary>{topics[story.id]} · 本月转折点</summary>
          <small>
            按节气月比较相邻两天的娱乐评分，选出变化至少 5 分、相隔至少 3
            天的两处最大变化。点日期查看日历。
          </small>
          {!turns.length && <p>这个月变化平缓，按原计划安排就好。</p>}
          {turns.map((x) => (
            <button key={x.day} onClick={() => go(x.day, story.id)}>
              <b>
                {x.day.slice(5).replace("-", "/")}　{x.before} → {x.after} 分 ›
              </b>
              {x.delta > 0
                ? [
                    "",
                    "试着做一次限时练习。",
                    "约对方做件都喜欢的小事。",
                    "抽空核对本月的储蓄进度。",
                    "适合把路线和集合时间定下来。",
                    "把想说的话整理好再聊。",
                  ][story.id]
                : [
                    "",
                    "给难题留出订正时间。",
                    "别急着从一条消息猜对方的心思。",
                    "想买的东西先放一晚。",
                    "两段行程之间多留一点时间。",
                    "给自己留一段安静时间。",
                  ][story.id]}
            </button>
          ))}
        </details>
      )}
      <Roundup items={others} />
    </div>
  );
}
function Card({ v, p, day, focus, go, ids }: Context & { v: Cycle }) {
  const [open, O] = useState(false);
  const [dayTitle, up, down, dayBody, ...steps] = themes[v.star];
  const dailyItems = useMemo(
    () => (v.index === 2 ? dailySet(day, p) : []),
    [v.index, day, p],
  );
  const daily =
    v.index === 2 ? dailyItems[(focus || dayLead(day, p, ids)) - 1] : null;
  const pair =
    daily && !focus
      ? interplay([0, ...dailyItems.map((x) => x.score)], ids)
      : null;
  const [title, body] = daily
    ? [daily.title, daily.text]
    : longTerm[v.star][v.index];
  const clash = v.links.some((x) => x.kind === "六冲"),
    match = v.links.some((x) => x.kind === "六合");
  const format = v.start.year !== v.end.year ? "yyyy.MM.dd" : "MM.dd";
  const span = daily
    ? v.start.toFormat("M月d日")
    : v.start.toFormat(format) + " – " + v.end.toFormat(format);
  return (
    <article className="insight">
      <div className="row">
        <b>
          {v.name} · {v.pillar}
        </b>
        <small>{span}</small>
      </div>
      {daily ? (
        <>
          <div className="topic row">
            <h3>{title}</h3>
            <span className="dayTag">{topics[daily.id]}</span>
          </div>
          <small>{daily.metric.slice(topics[daily.id].length).trim()}</small>
          <p>
            {daily.contrast}
            {body}
          </p>
          {pair && (
            <div className="cross">
              <b>{pair.title}</b>
              <p>{pair.text}</p>
            </div>
          )}
          {daily && !focus && (
            <Roundup
              items={dailyItems
                .filter((x) => ids.includes(x.id) && x.id !== daily.id)
                .map((x) => ({
                  id: x.id,
                  score: String(x.score),
                  headline: x.title,
                  detail: x.metric + "。" + x.contrast + x.text,
                }))}
            />
          )}
          <p className="step">
            <strong>布丁说</strong>
            {daily.cat}
          </p>
        </>
      ) : (
        <>
          <div className="topic row">
            <h3>{title}</h3>
            <span>{up} ↑</span>
            <span>{down} ↓</span>
          </div>
          <p>{body}</p>
          <Stage ids={ids} p={p} v={v} day={day} focus={focus} go={go} />
        </>
      )}
      <button aria-expanded={open} onClick={() => O(!open)}>
        {open ? "收起" : "查看时段与建议"} <ChevronDown size={15} />
      </button>
      {open && (
        <div className="basis">
          {daily && (
            <>
              <b>{dayTitle}</b>
              <p>{dayBody}</p>
            </>
          )}
          <p className="step">
            <strong>{["这一年", "这个月", "这一天"][v.index]}</strong>
            {steps[2 - v.index]}
          </p>
          {match && <p>需要配合时，可以先请熟悉的人一起做。</p>}
          {clash && <p>重要安排可以多留一个备选。</p>}{" "}
          <small>
            {v.rule} · 出生地时间
            <br />
            {v.start.toFormat("yyyy-MM-dd HH:mm:ss")} 起<br />
            {v.end.toFormat("yyyy-MM-dd HH:mm:ss")} 切换
          </small>
        </div>
      )}
    </article>
  );
}
export function Insights({
  hide,
  p,
  day,
  edit,
  go,
}: {
  hide: number[];
  go: Context["go"];
  p: Profile | null;
  day: string;
  edit: () => void;
}) {
  const ids = allTopics.filter((i) => !hide.includes(i));
  const [selected, setFocus] = useState(0);
  const focus = ids.includes(selected) ? selected : 0;
  const [filter, F] = useState(0);
  const data = useMemo(() => {
    try {
      return p ? cycles(p, day) : null;
    } catch {
      return null;
    }
  }, [p, day]);
  if (!ids.length) return null;
  return (
    <div className="insights">
      <h2>
        <Sparkles size={18} />
        　八字流运解读
      </h2>
      <div className="periods">
        {["流日", "流月", "流年"].map((s, i) => (
          <button key={s} aria-pressed={filter === i} onClick={() => F(i)}>
            {s}
          </button>
        ))}
      </div>
      {data && p ? (
        <>
          <div className="lenses" role="group" aria-label="解读主题">
            {topics.map(
              (t, i) =>
                (i === 0 || ids.includes(i)) && (
                  <button
                    key={i}
                    aria-pressed={focus === i}
                    onClick={() => setFocus(i)}
                  >
                    {t}
                  </button>
                ),
            )}
          </div>
          <small>
            {focus
              ? "正在看" + topics[focus] + " · 金点标记所选日期所在阶段"
              : "各项轮流细读，点下方每一行可展开。"}
          </small>
          {data.map((v, i) =>
            filter === i ? (
              <Card
                key={day + v.name + v.pillar}
                v={v}
                p={p}
                day={day}
                ids={ids}
                focus={focus}
                go={go}
              />
            ) : null,
          )}
        </>
      ) : (
        <>
          <p aria-live="polite">
            {
              [
                "流日 · " + day + "，查看当天各时段的变化。",
                "流月 · 以节气划分月份，查看本月各阶段的变化。",
                "流年 · 以立春为界，查看全年各阶段的变化。",
              ][filter]
            }
          </p>
          <button onClick={edit}>
            {p
              ? "当前日期无法排盘，请核对时区"
              : "去「我的」建立档案，查看个人" +
                ["流日", "流月", "流年"][filter] +
                "解读 ›"}
          </button>
          {!p && <p>已有档案备份？请到「我的」选择「恢复备份」。</p>}
        </>
      )}
    </div>
  );
}
