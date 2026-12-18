import { chromium } from "playwright";
import fs from "node:fs";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
for (const n of [192, 512]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(
    '<body style="margin:0;background:#fcf8ef">' +
      fs.readFileSync("cat.svg", "utf8").replace("0 0 360 222", "70 0 222 222"),
  );
  await p.screenshot({ path: "public/" + n + ".png" });
}
await b.close();
