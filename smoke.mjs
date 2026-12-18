import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  locale: "zh-CN",
});
p.on("pageerror", console.error);
p.setDefaultTimeout(4000);
const click = (s) => p.getByText(s, { exact: true }).first().click();
async function shot(name) {
  await p.waitForTimeout(450);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.screenshot({ path: (process.env.OUT || "dist/") + name + ".png" });
}
await p.goto("http://localhost:4173/");
await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
await p.locator(".hero").click();
await p.locator(".guest").click();
await click("海外 / 手动填写");
for (const [k, v] of Object.entries({
  date: "2000-01-01",
  time: "12:00",
  place: "北京",
  lon: "116.4",
}))
  await p.fill("[name=" + k + "]", v);
await click("保存档案");
await p.context().setOffline(true);
await p.reload();
await p.waitForSelector(".score");
await shot("home");
await p.locator(".t1").click();
await p.locator("dialog button").click();
await click("日历");
await shot("calendar");
await p.locator("select:visible").selectOption("2");
await click("7 日曲线 ⇄");
assert.equal(await p.locator("section circle").count(), 30);
await click("命盘");
await shot("chart");
console.log(await p.locator(".r2,.r3").allTextContents());
await click("我的");
await shot("profile");
await click("今日");
await click("自定义");
await p.locator("dialog input").nth(1).uncheck();
await p.reload();
await p.waitForSelector(".score");
assert.equal(await p.locator(".t1").count(), 0);
for (const w of [320, 375, 430]) {
  await p.setViewportSize({ width: w, height: 700 });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
}
await b.close();
