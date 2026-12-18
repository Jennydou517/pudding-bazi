import { useMemo, useState } from "react";
import { DateTime as D } from "luxon";
import {
  ScrollText,
  Layers,
  Clock,
  Compass,
  Shirt,
  Flower2,
  Palette,
  Gem,
  Music,
  Hash,
  Feather,
  ChevronRight,
} from "lucide-react";
import { forecast, hourReadings, labels, type Profile } from "./engine";
import { topics } from "./stories";
const poems = [
  ["春信", "风过旧枝，先有一芽。", "把酝酿很久的想法写成第一句话。"],
  [
    "归舟",
    "舟轻水阔，缓缓可归。",
    "完成一件拖着的小事，空下来的时间留给自己。",
  ],
  ["拾光", "窗前有日，案上有花。", "给平常的一天加一点用心的小仪式。"],
  ["云隙", "一线天光，照见前路。", "暂时想不通的事，换一个问题来问。"],
  ["新页", "旧墨已干，新纸初展。", "允许自己重新开始，今天只要走一步。"],
  ["相逢", "隔岸灯火，也照归人。", "给惦记的朋友发一句没有负担的问候。"],
  ["松弦", "弦有松紧，曲有余音。", "两项安排之间，给自己留一段空白。"],
  ["听潮", "潮来有信，潮去有时。", "放下暂时得不到的答复，先做好眼前的事。"],
  ["青竹", "竹有千节，寸寸而生。", "把进步记在纸上，别只看离终点还有多远。"],
  ["满月", "月盈一夜，清辉满庭。", "把一件小小的好消息分享给懂你的人。"],
  ["落子", "一子既落，满盘渐明。", "从一个可以撤回的小决定开始试试。"],
  ["清泉", "石间泉细，自有去处。", "卡住时先找一条更容易走的路。"],
  ["藏星", "白昼无星，星未曾远。", "没有被看见的努力，也值得你认真肯定。"],
  ["留香", "衣上花香，来自旧径。", "重试一种过去让你快乐的习惯。"],
  ["远岫", "山有重叠，路有转弯。", "不用急着决定终点，先确认下一站。"],
  ["好眠", "灯火渐熄，月守小窗。", "别把明天的待办带进被窝。"],
];
type Props = { p: Profile | null; day: string; hide: number[] };
export function slip(day: string, p: Profile | null) {
  const f = forecast(day, p);
  const n =
    (Math.floor(+D.fromISO(day, { zone: "UTC" }) / 86400000) +
      f.scores[0] * 3 +
      f.scores[1]) %
    poems.length;
  return poems[(n + poems.length) % poems.length];
}
export function Ritual({
  day,
  p,
  cast,
  open,
  toggle,
}: {
  day: string;
  p: Profile | null;
  cast: () => void;
  open: boolean;
  toggle: () => void;
}) {
  const [name, verse, note] = slip(day, p);
  return (
    <div id="slip">
      <div className="ritual">
        <button onClick={toggle} aria-expanded={open}>
          <ScrollText />
          每日一签 <ChevronRight size={14} />
        </button>
        <button onClick={cast}>
          <Layers />
          六爻起卦 <ChevronRight size={14} />
        </button>
      </div>
      {open && (
        <section className="paper">
          <small>{day} · 布丁签</small>
          <h2>✧　{name}　✧</h2>
          <b>{verse}</b>
          <p>{note}</p>
          <small>同一日期和档案会得到同一签。</small>
        </section>
      )}
    </div>
  );
}
const luckyIcons = [
  Palette,
  Hash,
  Clock,
  Compass,
  Gem,
  Flower2,
  Shirt,
  Music,
  Feather,
];
export function Lucky({ day, p, hide }: Props) {
  const f = forecast(day, p),
    color = f.pairs[6][0];
  const k = ["鼠尾草绿", "陶土红", "燕麦米", "月光白", "深海蓝"].indexOf(color);
  const n = f.scores[0] + D.fromISO(day, { zone: "UTC" }).ordinal;
  const fields = [
    ["幸运色", color, f.pairs[6][1]],
    ["幸运数字", String((n % 9) + 1), "给今天的小目标选一个好记的数字。"],
    [
      "幸运时段",
      f.pairs[8][0].replaceAll(":00", "").replaceAll(" ", "") + " 时",
      "给这段时间留一件需要专心的小事。",
    ],
    [
      "幸运方位",
      ["东", "东南", "南", "西南", "西", "西北", "北", "东北"][n % 8],
      "散步时留意这个方向的风景，实际路线以安全为先。",
    ],
    [
      "随身物",
      ["木书签", "小圆镜", "帆布包", "银色笔", "玻璃杯"][k],
      "从已有的东西里挑一件随身带着就好。",
    ],
    [
      "幸运花",
      ["铃兰", "山茶", "雏菊", "栀子", "绣球"][k],
      "今天的花可以做手机壁纸。家里有猫，先查清花草是否对猫安全。",
    ],
    [
      "穿搭",
      ["亚麻白", "暖色围巾", "同色针织", "银色点缀", "浅牛仔"][k],
      f.pairs[6][1],
    ],
    [
      "音乐",
      ["木吉他", "爵士乐", "轻钢琴", "弦乐", "海浪声"][k],
      "挑一段喜欢的声音，给自己一首歌的休息时间。",
    ],
    ["关键词", ["生长", "热忱", "安稳", "清晰", "流动"][k], f.pairs[0][1]],
  ];
  const [picked, S] = useState(0);
  const visible = fields
    .map((_, i) => i)
    .filter(
      (i) =>
        !(hide.includes(6) && [0, 6].includes(i)) &&
        !(hide.includes(8) && i === 2),
    );
  const id = visible.includes(picked) ? picked : visible[0];
  return (
    <>
      <h2>✧　幸运物</h2>
      <section className="lucky">
        <div>
          {visible.map((i) => {
            const Icon = luckyIcons[i];
            return (
              <button key={i} aria-pressed={i === id} onClick={() => S(i)}>
                <Icon size={22} />
                <b>{fields[i][1]}</b>
                <small>{fields[i][0]}</small>
              </button>
            );
          })}
        </div>
        <p>{fields[id][2]}</p>
        <small>按当日五行配色和分数搭配，仅供娱乐。</small>
      </section>
    </>
  );
}
export function Hours({ day, p, hide }: Props) {
  const rows = useMemo(() => hourReadings(day, p), [day, p]);
  const [id, S] = useState(() =>
    rows.reduce(
      (a, r, i) => (i >= 4 && i <= 10 && r.score > rows[a].score ? i : a),
      4,
    ),
  );
  const v = rows[id];
  const best = [1, 2, 3, 4, 5]
    .filter((i) => !hide.includes(i))
    .sort((a, b) => v.scores[b - 1] - v.scores[a - 1])[0];
  const tip = [
    "",
    "复习一页笔记，合上书讲给自己听。",
    "认真听完对方的话，再分享自己的想法。",
    "对照预算看一眼今天的支出。",
    "核对下一趟行程和交通。",
    "停下手头的事，给肩颈放个假。",
  ];
  return (
    <>
      <h2>✧　十二时辰</h2>
      <section className="hours">
        <div className="timebars">
          {rows.map((r, i) => (
            <button
              aria-label={r.branch + "时 " + r.score + "分"}
              key={i}
              aria-pressed={id === i}
              onClick={() => S(i)}
            >
              <i style={{ height: r.score + "%" }} />
              {r.branch}
            </button>
          ))}
        </div>
        <div className="row">
          <b>
            {v.pillar}时 · {v.time}
          </b>
          <b>{v.score} 分</b>
        </div>
        <p>
          {id < 4 || id === 11
            ? "夜间以休息为先，不必为了分数熬夜。"
            : best
              ? topics[best] + " · " + tip[best]
              : "挑一件力所能及的事就好。"}
        </p>
        <small>
          {p?.trueSun ? "近似真太阳时" : "当地钟表时间"} · 子时从前一晚 23
          点起。时辰分为独立娱乐评分，幸运时段另按五行搭配。
        </small>
      </section>
    </>
  );
}
