import { chart, forecast } from "./engine.ts";
import assert from "node:assert/strict";
import test from "node:test";
const p = {
  date: "2000-01-01",
  time: "12:00",
  zone: "Asia/Shanghai",
  lon: 116.4,
};
test("四柱与节气", () => {
  assert.deepEqual(chart(p).cols, ["己卯", "丙子", "戊午", "戊午"]);
  assert.equal(
    chart({ ...p, date: "2024-02-04", time: "16:00" }).cols[0],
    "癸卯",
  );
  assert.equal(
    chart({ ...p, date: "2024-02-04", time: "17:00" }).cols[0],
    "甲辰",
  );
  assert.equal(
    chart({ ...p, date: "2024-02-04", time: "09:00", zone: "UTC" }).cols[0],
    "甲辰",
  );
  assert.equal(chart({ ...p, trueSun: true, lon: 90 }).cols[3][1], "巳");
});
test("夏令时缺口和重叠", () => {
  const a = {
    ...p,
    zone: "America/New_York",
    date: "2024-03-10",
    time: "02:30",
  };
  assert.throws(() => chart(a));
  const fall = { ...a, date: "2024-11-03", time: "01:30" };
  assert.notEqual(chart(fall).offset, chart({ ...fall, late: true }).offset);
});
test("可复算与范围", () => {
  const a = new Set();
  for (let i = 1; i <= 30; i++) {
    const date = "2025-04-" + String(i).padStart(2, "0");
    const f = forecast(date, p);
    assert.deepEqual(f.scores, forecast(date, p).scores);
    assert(f.scores.every((x) => x > 0 && x <= 100));
    a.add(f.scores[0]);
  }
  assert(a.size > 8);
});
import { cycles } from "./engine.ts";
test("立春交界、流月、流日按正午切换", () => {
  const a = cycles(p, "2024-02-04"),
    b = cycles(p, "2024-02-05");
  assert.equal(a[2].pillar, "癸卯");
  assert.equal(b[2].pillar, "甲辰");
  assert.equal(+a[2].end, +b[2].start);
  assert.equal(+a[1].end, +b[1].start);
  assert.equal(+a[0].end, +b[0].start);
  assert.equal(a[1].end.toFormat("HH:mm"), "16:27");
  assert.equal(a[2].start.toISODate(), "2023-02-04");
});
test("夏令时日长、真太阳时和跨时区节气", () => {
  const ny = { ...p, zone: "America/New_York" };
  const [day] = cycles(ny, "2024-03-10");
  assert.equal(day.end.diff(day.start, "hours").hours, 23);
  assert.equal(cycles(ny, "2024-02-04")[2].pillar, "甲辰");
  const [solar] = cycles({ ...p, trueSun: true, lon: 90 }, "2024-02-04");
  assert.equal(solar.start.hour, 2);
  assert.equal(
    +solar.end,
    +cycles({ ...p, trueSun: true, lon: 90 }, "2024-02-05")[0].start,
  );
});
test("流运的正午基准保留本命时柱差异", () => {
  const date = "2026-12-18";
  const early = cycles({ ...p, time: "06:00" }, date)[0];
  const late = cycles({ ...p, time: "21:00" }, date)[0];
  assert.equal(early.pillar, late.pillar);
  assert.equal(early.master, late.master);
  assert.notDeepEqual(early.links, late.links);
  assert.notEqual(
    early.star,
    cycles({ ...p, date: "2000-01-03" }, date)[0].star,
  );
});
import { summary } from "./engine.ts";
test("周期评分一致性及闰年", () => {
  for (const [unit, length] of [
    ["week", 7],
    ["month", 29],
    ["year", 366],
  ]) {
    const report = summary("2024-02-29", unit, p);
    assert.equal(report.rows.length, length);
    if (unit === "week") assert.equal(report.rows[0].day, "2024-02-26");
    for (let i = 0; i < 6; i++) {
      assert.equal(
        report.scores[i],
        Math.round(
          (report.rows.reduce((s, r) => s + forecast(r.day, p).scores[i], 0) *
            10) /
            length,
        ) / 10,
      );
    }
  }
});
test("个人评分取流年流月流日和本命时支", () => {
  const date = "2026-12-18",
    morning = { ...p, time: "06:00" },
    night = { ...p, time: "21:00" };
  const a = forecast(date, morning),
    b = forecast(date, night);
  assert.notDeepEqual(a.scores, b.scores);
  assert.deepEqual(
    a.factors.map((x) => x.pillar),
    cycles(morning, date)
      .reverse()
      .map((x) => x.pillar),
  );
  assert.deepEqual(a.scores, forecast(date, morning).scores);
  assert.ok(a.scores.every((x) => x >= 0 && x <= 100));
});
import { dailyStory, phases, stageStory } from "./stories.ts";
test("阶段分数、节气边界和高分日期", () => {
  for (const date of ["2024-02-04", "2024-02-05", "2026-12-18"]) {
    for (const v of cycles(p, date).slice(1)) {
      const sections = phases(v, p);
      assert.equal(sections.length, v.index === 0 ? 4 : 3);
      assert.equal(
        sections.flatMap((x) => x.group).filter((r) => r.day === date).length,
        1,
      );
      sections.forEach((s, i) => {
        for (let focus = 1; focus <= 5; focus++) {
          const result = stageStory(sections, i, focus);
          assert.equal(
            forecast(result.peak, p).scores[focus],
            Math.max(...s.group.map((r) => r.scores[focus])),
          );
          assert(result.text && result.note);
          const size = v.index === 0 ? 7 : 3;
          const start = s.group.findIndex((r) => r.day === result.from);
          assert(start >= 0);
          assert.equal(s.group[start + size - 1].day, result.to);
          const sums = s.group
            .slice(0, 1 - size)
            .map((_, k) =>
              s.group
                .slice(k, k + size)
                .reduce((total, r) => total + r.scores[focus], 0),
            );
          assert.equal(sums[start], Math.max(...sums));
        }
      });
    }
  }
});
test("同档案同日稳定，30天流日情境有变化", () => {
  const titles = new Set();
  for (let i = 1; i <= 30; i++) {
    const day = "2026-12-" + String(i).padStart(2, "0");
    const story = dailyStory(day, p, 0);
    assert.deepEqual(story, dailyStory(day, p, 0));
    titles.add(story.title);
  }
  assert(titles.size >= 20);
  console.log("30 天标题数", titles.size);
});
import { dayLead, stageLeads, interplay } from "./stories.ts";
test("庚子月连续三段桃花最高时仍覆盖不同主题", () => {
  const profile = { ...p, date: "2000-01-04" };
  const [_, month, year] = cycles(profile, "2026-12-18");
  assert.equal(month.pillar, "庚子");
  const data = phases(month, profile);
  assert(data.every((r) => Math.max(...r.avg.slice(1)) === r.avg[2]));
  assert.deepEqual(stageLeads(data), [2, 3, 5]);
  assert.equal(new Set(stageLeads(phases(year, profile))).size, 4);
  assert(stageLeads(data, [1, 4]).every((i) => i === 1 || i === 4));
  for (let d = 1; d <= 26; d += 5)
    assert.equal(
      new Set(
        Array.from({ length: 5 }, (_, i) =>
          dayLead("2026-01-" + String(d + i).padStart(2, "0"), profile),
        ),
      ).size,
      5,
    );
  for (let i = 1; i <= 5; i++)
    for (let j = 1; j <= 5; j++)
      if (i !== j)
        assert.ok(
          interplay(
            [0, 1, 2, 3, 4, 5].map((k) => (k === i ? 90 : k === j ? 60 : 70)),
          ).text,
        );
});

import { hourReadings } from "./engine.ts";
import { deck, shuffle, historySchema } from "./deck.ts";
test("十二时辰与历法库逐柱核对", () => {
  const hours = hourReadings(p.date, p);
  assert.equal(hours.length, 12);
  hours.forEach((h, i) =>
    assert.equal(
      h.pillar,
      chart({ ...p, time: String(2 * i).padStart(2, "0") + ":00" }).cols[3],
    ),
  );
});
test("塔罗牌库与备份校验", () => {
  assert.equal(new Set(deck.map((d) => d.name)).size, 78);
  assert.ok(deck.every((d) => d.theme && d.up && d.down && d.up !== d.down));
  const pile = shuffle();
  assert.equal(new Set(pile.map((d) => d.id)).size, 78);
  const read = { date: p.date, question: "", cards: pile.slice(0, 3) };
  historySchema.parse([read]);
  assert.throws(() =>
    historySchema.parse([{ ...read, cards: Array(3).fill(pile[0]) }]),
  );
});
import { resolve } from "./gua.ts";
test("六十四卦与动爻", () => {
  const names = Array.from(
    { length: 64 },
    (_, n) =>
      resolve(Array.from({ length: 6 }, (_, i) => ((n >> i) & 1 ? 7 : 8))).name,
  );
  assert.equal(new Set(names).size, 64);
  assert.equal(names[0], "坤为地");
  assert.equal(names[63], "乾为天");
  assert.equal(names[7], "地天泰");
  assert.equal(names[56], "天地否");
  const lines = [9, 6, 9, 6, 9, 6];
  assert.equal(resolve(lines).name, "水火既济");
  assert.equal(resolve(lines, true).name, "火水未济");
});
import { layout, meaning } from "./gua.ts";
test("京房八宫、世应与六亲", () => {
  for (let i = 0; i < 64; i++) {
    const lines = Array.from({ length: 6 }, (_, j) => ((i >> j) & 1 ? 7 : 8));
    assert.ok(meaning(resolve(lines).name));
    const g = layout(lines, "甲寅", "甲子", "戌亥");
    assert.equal(g.rows.filter((r) => r.mark).length, 2);
    if (i === 63)
      assert.deepEqual(
        g.rows.map((r) => r.kin + r.stem + r.mark),
        [
          "子孙甲子水",
          "妻财甲寅木",
          "父母甲辰土应",
          "官鬼壬午火",
          "兄弟壬申金",
          "父母壬戌土世",
        ],
      );
  }
});

import { classify, answer } from "./question.ts";
test("出行提问：同一卦区分顺利、准点、安全与改期",()=>{
 const lines=[7,7,7,7,7,7];
 for(const [q,pattern] of [
 ["明天的出行顺不顺",/明天的出行.*偏顺/],
 ["明天的高铁会晚点吗",/准点/],
 ["今晚开车安全吗",/不能靠卦象/],
 ["明天的行程要不要改期",/是否出发/]
 ]){
  assert.equal(classify(q,0),7);
  assert.match(answer(q,7,lines).headline,pattern);
 }
 assert.match(answer("明天的出行顺不顺",7,[8,8,8,7,7,7]).headline,/余量/);
 assert.match(answer("明天的高铁会晚点吗",7,lines).detail,/检票/);
 assert.match(answer("明天的航班会晚点吗",7,lines).detail,/安检/);
});
test("问题自动分类、手选优先与默问",()=>{
 for(const [q,i] of [["和朋友出行顺利吗",7],["他会联系我吗",1],["明天考试会过吗",2],["面试能过吗",3],["何时退款",4],["我和室友吵架",5],["钥匙丢了",6],["",0]])assert.equal(classify(q,0),i);
 assert.equal(classify("明天出行",2),2);
 assert.equal(answer(" ",7,[7,7,7,7,7,7]),null);
});
