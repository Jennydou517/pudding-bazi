import { Solar } from "lunar-typescript";
import { DateTime as D } from "luxon";
export type Profile = {
  date: string;
  time: string;
  place: string;
  sex: string;
  zone: string;
  lon: number;
  lat: number;
  trueSun: boolean;
  late: boolean;
};
export type Interpreter = (summary: {
  pillars: string[];
  date: string;
  scores: number[];
}) => Promise<string>;
function lunar(d: D) {
  return Solar.fromYmdHms(
    d.year,
    d.month,
    d.day,
    d.hour,
    d.minute,
    d.second,
  ).getLunar();
}
export function chart(p: Profile) {
  const iso = p.date + "T" + p.time;
  let d = D.fromISO(iso, { zone: p.zone });
  if (!d.isValid || d.toFormat("yyyy-MM-dd'T'HH:mm") !== iso)
    throw Error("请检查时区或夏令时跳过的时间");
  const options = d.getPossibleOffsets().sort((a, b) => +a - +b);
  d = options[p.late ? options.length - 1 : 0];
  const terms = lunar(d.setZone("UTC+8")).getEightChar();
  const clock = localTime(d, p);
  const local = lunar(clock).getEightChar();
  local.setSect(2);
  const cols = [
    terms.getYear(),
    terms.getMonth(),
    local.getDay(),
    local.getTime(),
  ];
  const hidden = [
    terms.getYearHideGan(),
    terms.getMonthHideGan(),
    local.getDayHideGan(),
    local.getTimeHideGan(),
  ];
  const elements = [
    terms.getYearWuXing(),
    terms.getMonthWuXing(),
    local.getDayWuXing(),
    local.getTimeWuXing(),
  ];
  const gods = cols.map((v, i) => (i === 2 ? "日主" : god(cols[2][0], v[0])));
  return {
    cols,
    instant: d,
    terms,
    localClock: clock,
    hidden,
    elements,
    gods,
    day: cols[2][0],
    clock: clock.toFormat("yyyy-MM-dd HH:mm:ss"),
    offset: d.toFormat("ZZ"),
    fold: options.length > 1,
  };
}
const stems = "甲乙丙丁戊己庚辛壬癸",
  wx = "木火土金水";
function element(s: string) {
  return stems.indexOf(s) >> 1;
}
export function god(a: string, b: string) {
  return [
    "比肩",
    "劫财",
    "食神",
    "伤官",
    "偏财",
    "正财",
    "七杀",
    "正官",
    "偏印",
    "正印",
  ][
    2 * ((element(b) - element(a) + 5) % 5) +
      ((stems.indexOf(a) + stems.indexOf(b)) % 2)
  ];
}
export const labels = [
  "综合运势",
  "学业运",
  "桃花运",
  "财运",
  "出行运",
  "情绪状态",
  "幸运穿搭",
  "今日宜忌",
  "幸运时段",
  "布丁寄语",
];
const tips = [
  [
    "适合把计划往前推一步",
    "挑最想完成的一件事，先做二十分钟。",
    "给日程留白",
    "删掉一件不紧急的待办。",
  ],
  [
    "思路逐渐清晰",
    "试着给朋友讲一遍新知识。",
    "容易分心",
    "把手机放远，复习三道错题。",
  ],
  [
    "适合主动靠近",
    "分享一首最近循环的歌。",
    "需要一点空间",
    "别猜语气，有疑问就直接问。",
  ],
  [
    "适合梳理存款",
    "检查闲置订阅，给储蓄定个小目标。",
    "购物欲有点旺",
    "购物车里的东西先放一夜。",
  ],
  [
    "适合换条路线",
    "选一条熟悉安全的步道散散心。",
    "行程别排太满",
    "出门留出十五分钟余量。",
  ],
  [
    "心绪舒展",
    "写下让你开心的三个瞬间。",
    "容易想得太多",
    "放下屏幕，慢慢呼吸十次。",
  ],
];
// Original interpretation weights, not astronomical measurements.
// Columns: study, relationships, money, travel, mood.
const themes: Record<string, number[]> = {
  比肩: [1, 0, -1, 1, 1],
  劫财: [-1, 1, -2, 0, -1],
  食神: [1, 2, 1, 2, 2],
  伤官: [2, -1, 0, 1, -1],
  偏财: [-1, 1, 2, 2, 1],
  正财: [1, 1, 2, 0, 1],
  七杀: [0, -1, -1, -1, -2],
  正官: [2, 1, 1, 0, 0],
  偏印: [1, -1, 0, -1, -1],
  正印: [2, 0, 0, 1, 2],
};
const emphasis = [
  [1, 3, 1, 2],
  [1, 1, 4, 1],
  [1, 3, 1, 2],
  [3, 1, 1, 2],
  [1, 1, 3, 2],
];
const weights = [0.15, 0.3, 0.55];
function calculate(
  date: string,
  p: Profile | null,
  natal?: ReturnType<typeof chart>,
) {
  const d = D.fromISO(date, { zone: "UTC" }).set({ hour: 12 });
  const noon = p
    ? D.fromISO(date + "T12:00", { zone: p.zone })
    : d.setZone("UTC+8", { keepLocalTime: true });
  const l = lunar(p ? localTime(noon, p) : noon);
  const terms = lunar(noon.setZone("UTC+8")).getEightChar();
  const gz = l.getDayInGanZhi(),
    base = natal?.day || terms.getMonthGan();
  const rel = (element(gz[0]) - element(base) + 5) % 5,
    z = "子丑寅卯辰巳午未申酉戌亥".indexOf(gz[1]);
  const pillars = [terms.getYear(), terms.getMonth(), gz];
  const roots = [
    terms.getYearHideGan()[0],
    terms.getMonthHideGan()[0],
    l.getEightChar().getDayHideGan()[0],
  ];
  const factors = pillars.map((v, k) => {
    const star = god(base, v[0]),
      root = god(base, roots[k]);
    const links = natal?.cols.map((x) => relation(v[1], x[1])) || [];
    const effects = emphasis.map((coeff, i) => {
      const contact = links.reduce(
        (total, r, j) =>
          total +
          coeff[j] *
            (r === "六合" ? 2 : r === "六冲" ? -2 : r === "同支" ? 1 : 0),
        0,
      );
      return 7 * themes[star][i] + 4 * themes[root][i] + contact;
    });
    return { pillar: v, star, effects, links };
  });
  const scores = emphasis.map((_, i) =>
    Math.max(
      0,
      Math.min(
        100,
        Math.round(
          73 +
            factors.reduce((sum, v, k) => sum + weights[k] * v.effects[i], 0),
        ),
      ),
    ),
  );
  scores.unshift(Math.round(scores.reduce((a, b) => a + b) / 5));
  scores.push(scores[5], scores[0], scores[4], scores[0]);
  const k = (element(gz[0]) + element(base)) % 5;
  const hour = 7 + 2 * ((z + rel) % 6);
  const good = scores[0] >= 76;
  const msg = (
    good
      ? [
          "运气到位了，你的行动呢？",
          "今天适合出手，先给我开个罐。",
          "星星都在帮你，别只顾着躺。",
        ]
      : [
          "少想一点，猫都没你这么累。",
          "今天宜偷懒，别抢我的窝。",
          "别跟自己较劲，来摸摸猫。",
        ]
  )[(z + rel + d.ordinal) % 3];
  const pairs = tips.map((v, i) =>
    v.slice(scores[i] >= 76 ? 0 : 2, scores[i] >= 76 ? 2 : 4),
  );
  pairs.push(
    [
      ["鼠尾草绿", "陶土红", "燕麦米", "月光白", "深海蓝"][k],
      [
        "搭配亚麻白衬衫。",
        "用围巾做小面积点缀。",
        "试试同色系针织衫。",
        "配一枚银色饰品。",
        "搭配浅色牛仔裤。",
      ][k],
    ],
    [good ? "宜主动沟通 · 忌贪多" : "宜整理 · 忌冲动", pairs[0][1]],
    [hour + ":00 – " + (hour + 2) + ":00", "留给最需要专注的任务。"],
    [msg, pairs[0][1]],
  );
  return {
    scores,
    pairs,
    msg,
    factors,
    lunar:
      l.getMonthInChinese() + "月" + l.getDayInChinese() + " · " + gz + "日",
  };
}

function localTime(d: D, p: Profile) {
  // NOAA fractional-year approximation
  const g =
    ((2 * Math.PI) / d.daysInYear!) * (d.ordinal - 1 + (d.hour - 12) / 24);
  const eq =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  return p.trueSun
    ? d.toUTC().plus({ seconds: Math.round((4 * p.lon + eq) * 60) })
    : d;
}

// Resolve solar midnight back to the profile's civil time, including DST.
function midnight(clock: D, p: Profile) {
  const target = clock.startOf("day");
  if (!p.trueSun) return target;
  let t = target.minus({ minutes: 4 * p.lon }).setZone(p.zone);
  for (let i = 0; i < 5; i++)
    t = t.plus({ milliseconds: +target - +localTime(t, p) });
  return t;
}
function relation(a: string, b: string) {
  const order = "子丑寅卯辰巳午未申酉戌亥",
    i = order.indexOf(a),
    j = order.indexOf(b);
  if (Math.abs(i - j) === 6) return "六冲";
  if ((i + j) % 12 === 1) return "六合";
  if (i === j) return "同支";
  return "";
}
export function cycles(p: Profile, date: string) {
  const natal = chart(p),
    flow = chart({ ...p, date, time: "12:00" });
  const at = flow.instant.setZone("UTC+8"),
    cal = lunar(at);
  const local = (s: Solar) =>
    D.fromSQL(s.toYmdHms(), { zone: "UTC+8" }).setZone(p.zone);
  const spring = (year: number) =>
    local(Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable()["立春"]);
  const y = at.year - (flow.instant < spring(at.year) ? 1 : 0);
  const prev = cal.getPrevJie(),
    next = cal.getNextJie();
  const periods = [
    {
      name: "流年",
      start: spring(y),
      end: spring(y + 1),
      rule: "立春至下次立春",
    },
    {
      name: "流月",
      start: local(prev.getSolar()),
      end: local(next.getSolar()),
      rule: prev.getName() + "至" + next.getName(),
    },
    {
      name: "流日",
      start: midnight(flow.localClock, p),
      end: midnight(flow.localClock.plus({ days: 1 }), p),
      rule: p.trueSun ? "近似真太阳时零点换日" : "当地零点换日",
    },
  ];
  return periods
    .map((period, i) => {
      const pillar = flow.cols[i];
      const links = natal.cols.flatMap((v, j) => {
        const kind = relation(pillar[1], v[1]);
        return kind
          ? [{ kind, where: ["年", "月", "日", "时"][j], branch: v[1] }]
          : [];
      });
      return {
        ...period,
        pillar,
        links,
        master: natal.day,
        star: god(natal.day, pillar[0]),
        index: i,
      };
    })
    .reverse();
}

const cache = new Map<string, ReturnType<typeof calculate>>();
let current = "",
  birth: ReturnType<typeof chart> | undefined;
export function forecast(date: string, p: Profile | null = null) {
  const key = p
    ? JSON.stringify([p.date, p.time, p.zone, p.trueSun, p.lon, p.late])
    : "guest";
  if (current !== key) {
    cache.clear();
    birth = p ? chart(p) : undefined;
    current = key;
  }
  const hit = cache.get(date);
  if (hit) return hit;
  const result = calculate(date, p, birth);
  if (cache.size >= 1600) cache.clear();
  cache.set(date, result);
  return result;
}
export type Unit = "week" | "month" | "year";
export function summary(date: string, unit: Unit, p: Profile | null) {
  const start = D.fromISO(date, { zone: "UTC" }).startOf(unit);
  const range = (first: D) => {
    const stop = first.plus({ [unit]: 1 });
    const rows: { day: string; scores: number[] }[] = [];
    for (let day = first; day < stop; day = day.plus({ days: 1 })) {
      const iso = day.toISODate()!;
      rows.push({ day: iso, scores: forecast(iso, p).scores.slice(0, 6) });
    }
    const scores = rows[0].scores.map(
      (_, i) =>
        Math.round(
          (10 * rows.reduce((s, v) => s + v.scores[i], 0)) / rows.length,
        ) / 10,
    );
    return { rows, scores };
  };
  return {
    ...range(start),
    previous: range(start.minus({ [unit]: 1 })).scores,
    unit,
  };
}

// Traditional clock labels use the selected day and its stem. 子 spans the
// previous 23:00 through 01:00, represented by the selected day's midnight.
export function hourReadings(date: string, p: Profile | null) {
  const daily = forecast(date, p);
  const gz = daily.factors[2].pillar;
  const master = p ? chart(p).day : daily.factors[1].pillar[0];
  const cols = p ? chart(p).cols : [];
  return Array.from("子丑寅卯辰巳午未申酉戌亥", (branch, i) => {
    const stem = stems[((stems.indexOf(gz[0]) % 5) * 2 + i) % 10];
    const star = god(master, stem);
    const delta = cols.reduce(
      (s, v) =>
        s +
        ({ "": 0, 六合: 3, 六冲: -3, 同支: 1 }[relation(branch, v[1])] || 0),
      0,
    );
    const scores = themes[star].map((n, k) =>
      Math.max(0, Math.min(100, daily.scores[k + 1] + 5 * n + delta)),
    );
    const score = Math.round(scores.reduce((a, b) => a + b, 0) / 5);
    return {
      branch,
      pillar: stem + branch,
      star,
      score,
      scores,
      time:
        String((2 * i + 23) % 24).padStart(2, "0") +
        ":00 – " +
        String(i * 2 + 1).padStart(2, "0") +
        ":00",
    };
  });
}
