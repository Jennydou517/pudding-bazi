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
p.setDefaultTimeout(4000);
p.on("pageerror", console.error);
await p.goto(process.env.URL || "http://127.0.0.1:3000/");
await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
await p.evaluate(() =>
  localStorage.setItem(
    "pudding1profile",
    JSON.stringify({
      date: "2000-01-01",
      time: "12:00",
      place: "北京",
      lon: 116.4,
      lat: 39.9,
      sex: "女",
      zone: "Asia/Shanghai",
      late: false,
      trueSun: false,
    }),
  ),
);
await p.context().setOffline(true);
await p.reload();
await p.waitForSelector(".seven");
assert.deepEqual(await p.locator(".periods button").allTextContents(), [
  "流日",
  "流月",
  "流年",
]);
assert.equal(await p.innerText(".periods [aria-pressed=true]"), "流日");
assert.equal(await p.locator(".insight").count(), 1);
const out = process.env.OUT;
async function shot(sel, file) {
  if (out) {
    await p.waitForTimeout(400);
    await p.locator(sel).screenshot({
      path: out + file + ".png",
      style: "nav{visibility:hidden}",
    });
  }
}
for (const [name, size] of [
  ["本周", 7],
  [
    "本月",
    new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate(),
  ],
  ["本年", 12],
]) {
  await p.locator(".horizons").getByText(name, { exact: true }).click();
  assert.equal(await p.locator(".aggregate .meter").count(), 5);
  await p.setViewportSize({ width: 320, height: 720 });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click(".aggregate .t1");
  assert.equal(await p.locator(".histogram span").count(), size);
  if (name === "本年") await shot("dialog", "annual");
  await p.click("dialog button");
}
await p.click(".score");
const high = (await p.locator(".jumpDay").first().innerText()).match(
  /\d{4}-\d{2}-\d{2}/,
)[0];
await p.locator(".jumpDay").first().click();
assert.equal(await p.inputValue("[type=date]"), high);
await p.locator("nav button").first().click();
await shot(".insights", "insights");
assert.equal(await p.locator(".roundup details").count(), 4);
await p.locator(".roundup summary").first().click();
assert.ok((await p.innerText(".roundup details[open]")).length > 25);
await p.locator(".roundup summary").first().click();
await p.click(".insight button");
assert.match(await p.innerText(".basis"), /切换/);
await p.getByText("流年", { exact: true }).click();
assert.equal(await p.locator(".insight").count(), 1);
await p.fill("textarea", "未写完的草稿");
const strip = p.locator(".seven button");
const dates = await strip.evaluateAll((buttons) =>
  buttons.map((b) => b.getAttribute("aria-label")),
);
assert.equal(dates.length, 7);
assert.equal(await strip.nth(1).getAttribute("aria-pressed"), "true");
assert.match(await strip.nth(0).innerText(), /昨天/);
assert.match(await strip.nth(1).innerText(), /今天/);
assert.equal(Date.parse(dates[6]) - Date.parse(dates[1]), 5 * 86400000);
await strip.nth(6).click();
assert.equal(await strip.nth(6).getAttribute("aria-pressed"), "true");
assert.equal(await strip.nth(1).getAttribute("aria-label"), dates[1]);
assert.equal(await p.locator("textarea").count(), 0);
await strip.nth(1).click();
assert.equal(await p.inputValue("textarea"), "未写完的草稿");
for (const selector of [
  ".score",
  ...Array.from({ length: 9 }, (_, i) => ".t" + (i + 1)),
]) {
  await p.locator(selector).first().click();
  await p.waitForSelector(".analysis");
  const text = await p.innerText("dialog");
  assert.match(text, /近七日均分/);
  assert.doesNotMatch(text, /公式|评分依据|调节值|取模/);
  if (selector === ".t1") await shot("dialog", "detail");
  await p.click("dialog button");
}
await p.locator(".seven button").first().click();
const date = await p
  .locator(".seven button")
  .first()
  .getAttribute("aria-label");
await p.getByText("日历", { exact: true }).click();
assert.equal(await p.inputValue("[type=date]"), date);
await p.locator(".t3").click();
await p.waitForSelector(".analysis");
for (const width of [320, 375, 430]) {
  await p.setViewportSize({ width, height: 700 });
  assert(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.querySelector("dialog").scrollWidth <=
          document.querySelector("dialog").clientWidth,
    ),
  );
}
await p.click("dialog button");
await p.locator("nav button").first().click();
await p.getByRole("group", { name: "解读主题" }).getByText("财运").click();
assert.equal(await p.innerText(".dayTag"), "财运");
for (const [i, size] of [
  [0, 3],
  [1, 4],
]) {
  await p
    .locator(".periods button")
    .nth(i + 1)
    .click();
  assert.equal(await p.locator(".insight").count(), 1);
  const stage = p.locator(".stages");
  const texts = new Set();
  for (let j = 0; j < size; j++) {
    await stage.locator("button").nth(j).click();
    texts.add(await stage.locator("p").first().innerText());
    assert.match(await stage.innerText(), /财运均分/);
  }
  assert.equal(texts.size, size);
}
for (const [index, size] of [
  [0, 3],
  [1, 4],
]) {
  for (let j = 0; j < size; j++) {
    await p.locator("nav button").first().click();
    await p.getByRole("group", { name: "解读主题" }).getByText("财运").click();
    await p
      .locator(".periods button")
      .nth(index + 1)
      .click();
    assert.equal(await p.locator(".insight").count(), 1);
    const stage = p.locator(".stages");
    await stage.locator(".stageNav button").nth(j).click();
    const peak = stage.locator(".peakLink");
    const value = (await peak.innerText()).match(/达到 (\d+) 分/)[1];
    await peak.click();
    await p.waitForSelector(".week");
    assert.equal(await p.inputValue("section select"), "3");
    assert.equal(await p.innerText(".week .active small"), value);
  }
}
await b.close();
console.log("insights OK");
