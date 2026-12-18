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
p.on("pageerror", console.error);
await p.goto(process.env.URL || "http://127.0.0.1:3000/");
await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
await p.context().setOffline(true);
await p.reload();
await p.locator(".guest").click();
const select = (s, v) => p.getByLabel(s).selectOption(v);
const setDate = (v) => p.fill("[name=date]", v);
const value = (k) => p.inputValue("[name=" + k + "]");
await setDate("1990-07-01");
await p.fill("[name=time]", "12:00");
await select("省份", "110000");
await select("区县", "110108");
assert.equal(await value("zone"), "Asia/Shanghai");
assert.match(await p.innerText(".match"), /夏令时/);
await setDate("2000-01-01");
await select("省份", "440000");
assert.equal(await value("lon"), "");
await select("城市", "440100");
await select("区县", "440106");
assert.match(await value("lon"), /^113\./);
assert.match(await p.innerText(".match"), /真太阳时/);
await p.locator(".match").click();
await p.waitForTimeout(400);
if (process.env.OUT)
  await p.screenshot({ path: process.env.OUT + "birthday.png" });
await p.click(".primary");
await p.click("header button");
assert.equal(await p.getByLabel("区县").inputValue(), "440106");
await select("省份", "810000");
await select("区县", "811100");
assert.equal(await value("zone"), "Asia/Hong_Kong");
await p.click("dialog summary");
await p.fill("[name=zone]", "America/New_York");
await setDate("2024-11-03");
await p.fill("[name=time]", "01:30");
await p
  .getByText("时钟回拨", { exact: false })
  .first()
  .waitFor({ state: "attached" });
await setDate("2024-03-10");
await p.fill("[name=time]", "02:30");
assert.match(await p.innerText("[role=alert]"), /跳过/);
await p.setViewportSize({ width: 320, height: 660 });
assert(
  await p.evaluate(
    () =>
      document.querySelector("dialog").scrollWidth <=
      document.querySelector("dialog").clientWidth,
  ),
);
await b.close();
console.log("birth OK");
