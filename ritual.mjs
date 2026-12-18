import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
p.setDefaultTimeout(5000);
p.on("pageerror", console.error);
await p.goto(process.env.URL || "http://127.0.0.1:3000/");
await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
await p.context().setOffline(true);
await p.reload();
async function shot(sel, name) {
  await p.waitForTimeout(800);
  if (process.env.OUT)
    await p
      .locator(sel)
      .first()
      .screenshot({
        style: "nav{visibility:hidden}",
        path: process.env.OUT + name + ".png",
      });
  for (const width of [320, 375, 430, 390]) {
    await p.setViewportSize({ width, height: 844 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + width,
    );
  }
}
const click = (s) => p.getByText(s, { exact: true }).first().click();
const hero = await p.locator(".hero").boundingBox();
await p.mouse.click(hero.x + hero.width / 2, hero.y + hero.height * 0.8);
await shot("#slip", "slip");
const poem = await p.innerText(".paper");
await click("每日一签");
await click("每日一签");
assert.equal(await p.innerText(".paper"), poem);
assert.equal(await p.locator(".lucky button").count(), 9);
await p.locator(".lucky button").last().click();
await shot(".lucky", "luckynine");
assert.equal(await p.locator(".timebars button").count(), 12);
await p.locator(".timebars button").nth(4).click();
await shot(".hours", "hours");
assert.equal(await p.getByText(/未来七天提醒|心情手记/).count(), 0);
await click("六爻起卦");
await p.selectOption("[aria-label=问题类型]", "2");
await p.fill("[aria-label=起卦问题]", "这次考试怎么准备？");
await shot(".gua", "gua");
await p.evaluate(() => {
  crypto.getRandomValues = (a) => a.fill(1);
});
await p.click(".shake");
await click("今日");
await click("六爻");
for (let i = 1; i < 6; i++) await p.click(".shake");
assert.deepEqual(await p.locator(".pair h2").allTextContents(), [
  "乾为天",
  "坤为地",
]);
assert.match(await p.innerText(".asked"), /考试怎么准备/);
assert.match(await p.innerText(".explain"), /真题/);
await p.click(".explain summary");
await p.waitForSelector(".explain details[open]");
await shot(".gua", "changed");
await p.click(".shake");
await p.evaluate(() => {
  crypto.getRandomValues = (a) => (a.set([1, 0, 0]), a);
});
for (let i = 0; i < 6; i++) await p.click(".shake");
assert.match(await p.innerText(".gua"), /静卦/);
assert.deepEqual(await p.locator(".pair h2").allTextContents(), [
  "乾为天",
  "乾为天",
]);
await click("我的");
assert.equal(await p.getByText(/手记回顾/).count(), 0);
await p.evaluate(() =>
  localStorage.setItem(
    "pudding1tarot",
    JSON.stringify([
      { date: "2025-01-01", question: "", cards: [{ id: 1, rev: false }] },
    ]),
  ),
);
const dl = p.waitForEvent("download");
await click("导出 JSON 备份");
const path = await (await dl).path();
const backup = JSON.parse(await fs.readFile(path, "utf8"));
assert.deepEqual(
  backup.tarot.map((x) => x.cards.length),
  [1],
);
async function restore(input) {
  p.once("dialog", (d) => d.accept());
  await p.setInputFiles("[type=file]", input);
  await p.waitForSelector(".score");

  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.pudding1tarot).length),
    1,
  );
}
await p.evaluate(() => localStorage.removeItem("pudding1tarot"));
await restore(path);
await click("我的");
delete backup.tarot;
await restore({
  name: "legacy.json",
  mimeType: "application/json",
  buffer: Buffer.from(JSON.stringify(backup)),
});
await b.close();
console.log("ritual OK");
