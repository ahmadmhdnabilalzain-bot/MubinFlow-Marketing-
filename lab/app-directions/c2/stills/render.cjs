// node stills/render.cjs  ->  img/still-<concept>-<view>.jpg (needs Playwright)
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const dir = __dirname;
const out = path.join(dir, "..", "img");
(async () => {
  const b = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  const p = await b.newPage({ viewport: { width: 900, height: 1125 } });
  p.on("pageerror", (e) => console.log("PE", e.message));
  await p.goto("http://localhost:5188/stills/render.html");
  await p.waitForFunction(() => window.ready);
  for (let c = 0; c < 5; c++)
    for (let v = 0; v < 3; v++) {
      const url = await p.evaluate(([c, v]) => window.shoot(c, v), [c, v]);
      fs.writeFileSync(
        path.join(out, `still-${c + 1}-${v + 1}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
      console.log("still", c + 1, v + 1);
    }
  await b.close();
})();
