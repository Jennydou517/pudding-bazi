import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 320, height: 770 },
    serviceWorkers: "block",
  });
  p.setDefaultTimeout(4000);
  const key = crypto.randomUUID();
  const prompts = [];
  await p.route("**/api/private", (r) => {
    const data = r.request().postDataJSON();
    assert.equal(r.request().headers().authorization, "Bearer " + key);
    if (!data.check) prompts.push(data.prompt);
    return r.fulfill({
      status: prompts.length > 1 ? 429 : 200,
      json: { text: data.check ? "ok" : "模拟回答" },
    });
  });
  await p.goto(process.env.URL || "http://127.0.0.1:3000/");
  const click = (t) => p.getByText(t, { exact: true }).first().click();
  await click("我的");
  await p.fill("[aria-label=主人口令]", key);
  await click("解锁私人 AI");
  await p.waitForSelector("text=立即锁定");
  await click("六爻");
  await p.fill("[aria-label=起卦问题]", "怎么复习");
  for (let i = 0; i < 6; i++) await p.click(".shake");
  assert.equal(prompts.length, 0);
  await click("同意发送给 Gemini");
  await p.waitForSelector("text=布丁：模拟回答");
  assert.match(prompts[0], /怎么复习/);
  await p.fill("[aria-label=问布丁]", "明天呢");
  await click("同意发送追问");
  await p.waitForSelector("text=请继续查看本地解读");
  assert.match(prompts[1], /模拟回答.*明天呢/s);
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.ok(
    !(
      await p.evaluate(() => JSON.stringify([localStorage, sessionStorage]))
    ).includes(key),
  );
  await click("我的");
  await click("立即锁定");
  await click("六爻");
  assert.equal(await p.locator("[aria-label=问布丁]").count(), 0);
  console.log("owner UI OK");
} finally {
  await browser.close();
}
