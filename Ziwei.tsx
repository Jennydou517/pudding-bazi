import { portrait } from "./portraits";
import { useState, useMemo } from "react";
import { astro } from "iztro";
import { DateTime as D } from "luxon";
import { chart, type Profile } from "./engine";
import "./ziwei.css";
// Positions follow the earthly branches from 寅 through 丑.
const cells = [13, 9, 5, 1, 2, 3, 4, 8, 12, 16, 15, 14];
const scopes = ["本命", "大限", "流年", "流月", "流日"];
const hua = ["禄", "权", "科", "忌"];
const notes: Record<string, string> = {
  命宫: "性情与做事方式",
  兄弟: "手足与同辈关系",
  夫妻: "亲密关系与相处方式",
  子女: "子女与晚辈互动",
  财帛: "收入与资源运用",
  疾厄: "日常作息与身心感受",
  迁移: "外出与环境变化",
  仆役: "朋友与合作关系",
  官禄: "学业与职业方向",
  田宅: "居所与家庭环境",
  福德: "精神生活与兴趣",
  父母: "长辈及师长关系",
};
const meanings: Record<string, string> = {
  紫微: "统筹全局、定方向",
  天机: "想办法、灵活调整计划",
  太阳: "主动表达、照顾身边的人",
  武曲: "看重执行和实际成果",
  天同: "追求舒适与和气",
  廉贞: "在意原则和边界",
  天府: "管理资源、稳妥安排",
  太阴: "留心细节和内在感受",
  贪狼: "探索兴趣、拓展人际关系",
  巨门: "提问、分析和辩论",
  天相: "协调分工、讲究公平",
  天梁: "守住原则、替人解难",
  七杀: "独立决断、迎接挑战",
  破军: "打破惯例、重新开始",
  天哭: "情绪的感受与表达",
  飞廉: "突来的小插曲",
  将星: "带头与担当",
  岁建: "一年的开端与变化",
  文昌: "条理与书面表达",
  文曲: "创意与表达",
  左辅: "协作",
  右弼: "支援",
  天魁: "来自师长的提点",
  天钺: "来自他人的帮助",
  天马: "走动与变化",
  禄存: "积累与储备",
  火星: "快速反应",
  铃星: "积蓄后爆发",
  擎羊: "直接面对冲突",
  陀罗: "反复磨合",
  地空: "想象与落差",
  地劫: "计划外的消耗",
};
const questions: Record<string, string> = {
  命宫: "刚进一个陌生团队，你会先站出来分工，还是先观察谁需要帮忙？",
  兄弟: "和同辈意见不同时，你习惯直接说开，还是各做各的？",
  夫妻: "你更希望对方给你建议，还是先听你说完？",
  子女: "带新人时，你习惯先示范，还是让对方自己试？",
  财帛: "花一笔计划外的钱之前，你最看重使用频率、价格，还是当下的感受？",
  疾厄: "忙起来时，最先被挤掉的是睡眠、吃饭还是休息？",
  迁移: "换到陌生环境，你最先做的是找人交流，还是熟悉规则？",
  仆役: "一起做事时，哪些分工能让你放心把事情交出去？",
  官禄: "面对新任务，你喜欢自己想办法，还是先把目标和分工定清楚？",
  田宅: "住处里哪一处小变化最能让你放松？",
  福德: "什么活动能让你结束之后真的觉得恢复了精力？",
  父母: "遇到重要选择，你会怎样取舍长辈的意见？",
};
const stages: Record<string, string> = {
  长生: "萌芽和起步",
  沐浴: "接触新事物、适应变化",
  冠带: "学习规则、逐渐成形",
  临官: "开始独当一面",
  帝旺: "充分发挥",
  衰: "放缓节奏",
  病: "休整",
  死: "一个阶段收尾",
  墓: "收拢与沉淀",
  绝: "告别旧阶段",
  胎: "酝酿新想法",
  养: "积累准备",
};
const explainStar = (s: string) =>
  meanings[s] ? s + "（" + meanings[s] + "）" : s;

const full = (n: string) => (n.endsWith("宫") ? n : n + "宫");
function natal(p: Profile) {
  const c = chart(p);
  return astro.bySolar(
    c.clock.slice(0, 10),
    Math.floor((c.localClock.hour + 1) / 2),
    p.sex === "男" ? "男" : "女",
    true,
    "zh-CN",
  );
}
const example: Profile = {
  date: "2000-01-01",
  time: "10:00",
  place: "北京",
  zone: "Asia/Shanghai",
  sex: "女",
  lon: 116.4,
  lat: 39.9,
  trueSun: false,
  late: false,
};
export function Ziwei({
  p,
  today,
  edit,
}: {
  p: Profile | null;
  today: string;
  edit: () => void;
}) {
  const [page, selectPage] = useState(0);
  const [term, define] = useState("");
  const demo = !p || p.sex === "未指定";
  const z = useMemo(() => {
    try {
      return natal(demo ? example : p);
    } catch {
      return null;
    }
  }, [p, demo]);
  const [which, W] = useState(0),
    [date, A] = useState(today),
    [sel, S] = useState<number | null>(null),
    [lines, L] = useState(true);
  const h = useMemo(() => {
    try {
      return z?.horoscope(date, 6);
    } catch {
      return null;
    }
  }, [z, date]);
  if (!z)
    return (
      <section>
        <button onClick={edit}>紫微排盘失败，请核对出生档案 ›</button>
      </section>
    );
  const flow = h
    ? [null, h.decadal, h.yearly, h.monthly, h.daily][which]
    : null;
  const list = z.palaces,
    root = flow?.index ?? list.findIndex((v) => v.name === "命宫"),
    i = sel ?? (root >= 0 ? root : 0),
    v = list[i];
  const chapters = [
    ["性格", "命宫"],
    ["感情", "夫妻"],
    ["学习", "福德"],
    ["职业", "官禄"],
  ];
  const [, palace] = chapters[page];
  const target = list.findIndex((a) => a.name === palace);
  const source = list[target]?.majorStars.length ? target : (target + 6) % 12;
  const traits = (j: number) =>
    list[j].majorStars.map((s) => meanings[s.name] || s.name).join("、");
  const rel = [0, 4, 6, 8].map((n) => (i + n) % 12);
  const pos = (j: number) => {
    const a = cells[j] - 1;
    return [((a % 4) + 0.5) * 25, (Math.floor(a / 4) + 0.5) * 25].join(",");
  };
  const tag = (star: { name: string; mutagen?: string }) =>
    flow ? hua[flow.mutagen.findIndex((n) => n === star.name)] : star.mutagen;
  const stars = (a: typeof v) => [
    ...a.majorStars,
    ...a.minorStars,
    ...a.adjectiveStars,
  ];
  const shift = (k: number) => {
    const d = D.fromISO(date).plus(
      which === 4
        ? { days: k }
        : which === 3
          ? { months: k }
          : { years: k * (which === 1 ? 10 : 1) },
    );
    if (d.year >= 1901 && d.year <= 2099) A(d.toISODate()!);
  };
  return (
    <section className="zw">
      <div className="zhead">
        <strong>紫微斗数</strong>
        <button onClick={() => L(!lines)} aria-pressed={lines}>
          三方四正 {lines ? "●" : "○"}
        </button>
      </div>
      {demo && (
        <div className="znotice">
          示例盘 · 请到「我的」{" "}
          {p ? "补充排盘性别后显示你的命盘" : "填写出生资料后显示你的命盘"}
        </div>
      )}
      <details className="manual">
        <summary>{demo ? "示例" : "个人"}命理说明书</summary>
        <div>
          {chapters.map(([name], k) => (
            <button
              key={name}
              aria-pressed={page === k}
              onClick={() => selectPage(k)}
            >
              {name}
            </button>
          ))}
        </div>
        <p>
          {portrait(
            list[source].majorStars.map((s) => s.name),
            page,
          )}
        </p>
        <button
          onClick={() => {
            W(0);
            S(target);
            L(true);
          }}
        >
          看{full(palace)}
          {target !== source
            ? "（借对宫" + full(list[source].name) + "）"
            : ""}{" "}
          ·{" "}
          {list[source].majorStars.map((s) => s.name).join("、") || "综合参考"}{" "}
          ›
        </button>
        <small>按本命盘的传统象征提供自我观察提示，仅供娱乐。</small>
      </details>
      <div className="zboard">
        {list.map((a, j) => {
          const k = cells[j] - 1,
            all = [
              ...a.majorStars,
              ...[...a.minorStars, ...a.adjectiveStars].sort(
                (a, b) => Number(!!tag(b)) - Number(!!tag(a)),
              ),
            ];
          return (
            <button
              key={j}
              aria-label={full(a.name) + " " + a.heavenlyStem + a.earthlyBranch}
              aria-pressed={i === j}
              onClick={() => S(j)}
              className={
                "zcell " +
                (i === j
                  ? "zpick"
                  : lines && rel.includes(j)
                    ? j === rel[2]
                      ? "zrel opposite"
                      : "zrel"
                    : "")
              }
              style={{
                gridColumn: (k % 4) + 1,
                gridRow: Math.floor(k / 4) + 1,
              }}
            >
              <span className="zstars">
                {all.slice(0, 6).map((s, k) => (
                  <span key={k} className={"zs " + s.type}>
                    {s.name}
                    <small>{s.brightness}</small>
                    {tag(s) && <em data-h={tag(s)}>{tag(s)}</em>}
                  </span>
                ))}
              </span>
              {!flow && (
                <span className="zmini">
                  小限 {a.ages.slice(0, 3).join("·")}
                </span>
              )}
              <span className="zages">
                <span className="zlife">{a.changsheng12}</span>
                {a.decadal.range.join("–")}
                {a.isBodyPalace && <b>身</b>}
              </span>
              <span className="zfoot">
                <b>{a.name}</b>
                <span>
                  {a.heavenlyStem}
                  {a.earthlyBranch}
                </span>
              </span>
              {flow && (
                <span className="zflow">
                  {scopes[which][1]} · {flow.palaceNames[j]}
                </span>
              )}
            </button>
          );
        })}
        {lines && (
          <svg
            className="zlines"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polygon points={[i, rel[1], rel[3]].map(pos).join(" ")} />
            <polyline points={[i, rel[2]].map(pos).join(" ")} />
          </svg>
        )}
        <div className="zcenter">
          <div>
            <b>
              {demo ? "示例 · " : ""}
              {z.gender} · {z.fiveElementsClass}
            </b>
            <span>
              {z.solarDate}　{z.time}
            </span>
            <span>{z.lunarDate}</span>
            <strong>{z.chineseDate}</strong>
            <span>
              命主 {z.soul}　身主 {z.body}
            </span>
            <span>
              命宫 {z.earthlyBranchOfSoulPalace}　身宫{" "}
              {z.earthlyBranchOfBodyPalace}
            </span>
            <div>
              {scopes[which]}{" "}
              {flow ? flow.heavenlyStem + flow.earthlyBranch : "四化"}
            </div>
            {hua.map((x) => (
              <em key={x} data-h={x}>
                {x}
              </em>
            ))}
          </div>
        </div>
      </div>
      <div className="ztabs">
        {scopes.map((s, k) => (
          <button
            key={s}
            aria-pressed={which === k}
            onClick={() => {
              W(k);
              S(null);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {which > 0 && (
        <>
          <div className="zdate">
            <button onClick={() => shift(-1)} aria-label="上一期">
              ‹
            </button>
            <input
              aria-label="流盘日期"
              type="date"
              value={date}
              min="1901-01-01"
              max="2099-12-31"
              onChange={(e) => {
                if (e.target.value && e.target.validity.valid)
                  A(e.target.value);
              }}
            />
            <button onClick={() => A(today)}>今天</button>
            <button aria-label="下一期" onClick={() => shift(1)}>
              ›
            </button>
          </div>
          {!flow || flow.index < 0 ? (
            <p>该日期暂无对应运限，请调整日期。</p>
          ) : (
            <small>
              按所选日期午时排盘 · 虚岁 {h?.age.nominalAge} · {scopes[which]}
              命宫在本命{full(list[flow.index].name)}
            </small>
          )}
        </>
      )}
      <div className="zinfo">
        <b>
          {full(v.name)} · {v.heavenlyStem}
          {v.earthlyBranch}
        </b>
        　{notes[v.name]}
        <div className="zlinks">
          {rel.map((j, k) => (
            <button key={j} onClick={() => S(j)}>
              {["本宫", "三合", "对宫", "三合"][k]}
              <b>{list[j].name}</b>
            </button>
          ))}
        </div>
        <div className="zread">
          <strong>这座宫怎么看？</strong>
          <p>
            {full(v.name)}主要看{notes[v.name]}。
            {v.majorStars.length
              ? "这里的主星是" +
                v.majorStars.map((s) => s.name).join("、") +
                "。"
              : "“无主星”只表示十四颗主星都没落在这里，这方面的内容照样可以看。" +
                (list[rel[2]].majorStars.length
                  ? "可以参考正对面的" +
                    full(list[rel[2]].name) +
                    "，那里有" +
                    list[rel[2]].majorStars
                      .map((s) => explainStar(s.name))
                      .join("、") +
                    "。"
                  : "可以结合下面两座三合宫一起看。")}
          </p>
          {lines && (
            <p className="linked">
              对宫{full(list[rel[2]].name)}提供另一个角度：谈到「{notes[v.name]}
              」，「{notes[list[rel[2]].name]}」会怎样影响你的选择？再结合
              {rel
                .filter((_, k) => k === 1 || k === 3)
                .map(
                  (j) =>
                    full(list[j].name) +
                    "的「" +
                    (traits(j) || notes[list[j].name]) +
                    "」",
                )
                .join("和")}
              一起看。
            </p>
          )}
          <div className="words" key={i}>
            {Array.from(
              new Set(
                stars(v)
                  .map((s) => s.name)
                  .filter((n) => meanings[n]),
              ),
            ).map((n) => (
              <button
                key={n}
                aria-pressed={term === n}
                onClick={() => define(term === n ? "" : n)}
              >
                {n} ?
              </button>
            ))}
            {term && stars(v).some((s) => s.name === term) && (
              <p aria-live="polite">
                {term}指的是{meanings[term]}，在这里可以结合「{notes[v.name]}
                」来理解。
              </p>
            )}
          </div>
          <p className="zask">{questions[v.name]}</p>
          <details>
            <summary>本宫、三合、对宫有什么关系？</summary>
            <p>
              你点选的{full(v.name)}就是本宫。隔着盘心的
              {full(list[rel[2]].name)}是对宫，可以从「
              {notes[list[rel[2]].name]}」这个角度补充理解。
            </p>
            <p>
              两座三合宫是{full(list[rel[1]].name)}和{full(list[rel[3]].name)}
              ，分别看{notes[list[rel[1]].name]}和{notes[list[rel[3]].name]}
              。把这四座宫放在一起看，就叫“三方四正”。
            </p>
            {v.name === "命宫" && (
              <p>
                比如想了解自己的做事方式，可以回想换环境时怎么适应、接到任务时怎么安排、手头的钱和时间怎么分。这三个场景分别对应迁移、官禄和财帛。
              </p>
            )}
          </details>
          <details>
            <summary>星名、庙旺和神煞是什么意思？</summary>
            <p>
              主星定大方向，辅星补充做事的条件，杂曜补充细节。
              {v.minorStars.length
                ? "这里的辅星有" +
                  v.minorStars.map((s) => explainStar(s.name)).join("、") +
                  "。"
                : "这里没有辅星，也不能据此推断你缺少帮助。"}
            </p>
            {v.adjectiveStars.length > 0 && (
              <p>
                本宫杂曜有
                {v.adjectiveStars.map((s) => explainStar(s.name)).join("、")}。
                {v.adjectiveStars.some((s) => s.name === "天哭") &&
                  "“天哭”这个名字听起来重，但不能用它预测伤心事。"}
              </p>
            )}
            <p>
              星名后的庙、旺、得、利、平、陷等，是传统排盘对星曜在这个位置如何发挥的描述，不能当成个人能力分数。
            </p>
            <p>
              神煞是附加的象征标签。本宫列出
              {[v.boshi12, v.jiangqian12, v.suiqian12]
                .map(explainStar)
                .join("、")}
              ，单凭这些名称无法推断具体事件。
            </p>
          </details>
          <details>
            <summary>大限和小限的岁数怎么读？</summary>
            <p>
              大限每十年换一个关注重点。虚岁 {v.decadal.range.join("–")}{" "}
              岁时，大限命宫落在这里。这个年龄段之外，仍然可以看本宫。
            </p>
            <p>
              小限每年换一宫，每十二年回到这里一次。比如虚岁{" "}
              {v.ages.slice(0, 3).join("、")}{" "}
              岁，都轮到这里。列出的岁数不代表会出事。
            </p>
            <p>
              长生十二神用十二个阶段形容变化。这里的「{v.changsheng12}
              」可以理解为{stages[v.changsheng12] || "其中的一个阶段"}
              ，和实际寿命无关。
            </p>
          </details>
          <details>
            <summary>禄、权、科、忌怎么看？</summary>
            <p>
              下方四个彩色字是{scopes[which]}
              四化，点一下能跳到对应的宫位。可以把它们当作四个观察角度。
            </p>
            {hua.map((x, k) => {
              const a = list.find((a) => stars(a).some((s) => tag(s) === x));
              if (!a) return null;
              return (
                <p key={x}>
                  <em data-h={x}>{x}</em>{" "}
                  {stars(a).find((s) => tag(s) === x)?.name}在{full(a.name)}，看
                  {notes[a.name]}。
                  {
                    [
                      "哪里比较顺手，容易获得支持？",
                      "哪些事要自己拿主意、担责任？",
                      "哪些能力容易被人看见和认可？",
                      "哪里容易反复纠结，需要多花心思？",
                    ][k]
                  }
                </p>
              );
            })}
          </details>
        </div>
        <details className="zraw">
          <summary>查看原始排盘术语</summary>
          {[v.majorStars, v.minorStars, v.adjectiveStars].map((arr, k) => (
            <p key={k}>
              <b>{["主星", "辅星", "杂曜"][k]}</b>
              {arr
                .map(
                  (s) =>
                    s.name +
                    (s.brightness ? "（" + s.brightness + "）" : "") +
                    (tag(s) ? "化" + tag(s) : ""),
                )
                .join("、") ||
                (k === 0
                  ? "无主星，可参看对宫" + full(list[rel[2]].name)
                  : "无")}
            </p>
          ))}
          <p>
            <b>大限</b>
            {v.decadal.range.join("–")} 岁　长生十二神 · {v.changsheng12}
          </p>
          <p>
            <b>小限</b>
            {v.ages.join("、")} 岁
          </p>
          <p>
            <b>神煞</b>
            {[v.boshi12, v.jiangqian12, v.suiqian12].join(" · ")}
          </p>
        </details>
      </div>
      <div className="zhua">
        {hua.map((x) => {
          const j = list.findIndex((a) => stars(a).some((s) => tag(s) === x));
          if (j < 0) return null;
          return (
            <button key={x} onClick={() => S(j)}>
              <em data-h={x}>{x}</em>
              {stars(list[j]).find((s) => tag(s) === x)?.name}
              <small>{list[j].name}</small>
            </button>
          );
        })}
      </div>
      <small>
        点宫格查看全部星曜，点四化定位落宫。采用 iztro
        默认排法，闰月分上下半月，仅供娱乐。
      </small>
    </section>
  );
}
