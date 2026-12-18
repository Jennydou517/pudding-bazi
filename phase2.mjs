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
});
p.setDefaultTimeout(3000);
p.on("pageerror", (e) => console.log(e.message));
await p.goto(process.env.URL || "http://127.0.0.1:3000/");
const click = (t) => p.getByText(t, { exact: true }).first().click();
async function shot(name, sel) {
  await p.waitForTimeout(350);
  if (process.env.OUT)
    await p.locator(sel).screenshot({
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
await p.locator(".guest").click();
await click("海外 / 手动填写");
for (const [k, v] of Object.entries({
  date: "2000-01-01",
  time: "12:00",
  place: "北京",
  lon: "116.4",
  lat: "39.9",
}))
  await p.fill("[name=" + k + "]", v);
await p.selectOption("[name=sex]", "女");
await click("保存档案");
await shot("bars", ".bars");
await p.locator(".t1").click();
await p.locator("dialog button").click();
await click("同意并生成解读");
await p.getByText(/暂时无法生成/).waitFor();
await p.evaluate(() =>
  localStorage.setItem(
    "pudding1notes",
    JSON.stringify({
      "2025-01-01": {
        mood: "开心",
        body: "散步",
        score: 80,
        message: "旧记录",
      },
    }),
  ),
);
await click("我的");
const promise = p.waitForEvent("download");
await click("导出 JSON 备份");
const file = await (await promise).path();
await p.evaluate(() => localStorage.clear());
await p.reload();
await click("我的");
p.once("dialog", (d) => d.accept());
await p.setInputFiles("[type=file]", file);
await p.waitForSelector(".score");
assert.equal(
  await p.evaluate(
    () => JSON.parse(localStorage.pudding1notes)["2025-01-01"].body,
  ),
  "散步",
);
await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
await p.context().setOffline(true);
await p.reload();
await click("命盘");
console.log((await p.locator(".charts").innerText()).slice(0, 180));
await shot("luck", ".charts");
await click("紫微斗数");
assert.equal(await p.locator(".palaces article").count(), 12);
await shot("ziwei", ".charts");
await click("西方星盘");
await shot("west", ".charts");
assert.equal(await p.locator(".wheel circle").count(), 23);
console.log((await p.locator(".charts").innerText()).slice(0, 165));
await b.close();
