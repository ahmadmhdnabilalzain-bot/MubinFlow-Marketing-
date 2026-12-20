// node audit.cjs : axe WCAG A/AA, touch targets, type sizes, overflow.
const { chromium } = require("playwright");
const fs = require("node:fs");
const axe = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const R = [
  "signin",
  "home",
  "service/0",
  "chat",
  "concepts",
  "pay",
  "job",
  "approve",
  "delivery",
  "support",
];
(async () => {
  const b = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  const sizes = {},
    small = new Set(),
    ax = {},
    over = [];
  let runs = 0;
  for (const [w, h] of [
    [390, 844],
    [1440, 900],
  ])
    for (const lang of ["ar", "en"])
      for (const r of R) {
        const p = await b.newPage({ viewport: { width: w, height: h } });
        await p.goto(`http://localhost:5188/?lang=${lang}#/${r}`);
        await p.waitForTimeout(700);
        const o = await p.evaluate(() => {
          const vis = (e) => {
            const s = getComputedStyle(e),
              q = e.getBoundingClientRect();
            return (
              s.visibility !== "hidden" &&
              s.display !== "none" &&
              q.width > 0 &&
              q.height > 0 &&
              !e.closest(".site,.pv")
            );
          };
          const fs = new Set(),
            sm = [];
          document.querySelectorAll("#stage *").forEach((e) => {
            if (
              vis(e) &&
              [...e.childNodes].some(
                (n) => n.nodeType === 3 && n.textContent.trim(),
              )
            )
              fs.add(getComputedStyle(e).fontSize);
          });
          document
            .querySelectorAll(
              "#stage a,#stage button,#stage input,#stage textarea," +
              "#stage summary",
            )
            .forEach((e) => {
              if (!vis(e) || e.closest(".code")) return;
              const q = e.getBoundingClientRect();
              if (q.height < 43.9 || q.width < 43.9)
                sm.push(
                  e.tagName +
                    "." +
                    e.className +
                    " " +
                    Math.round(q.width) +
                    "x" +
                    Math.round(q.height),
                );
            });
          return {
            fs: [...fs],
            sm,
            over: document.documentElement.scrollWidth > innerWidth,
          };
        });
        o.fs.forEach((f) => {
          sizes[w + ":" + f] = 1;
        });
        o.sm.forEach((s) => small.add(r + " " + s));
        if (o.over) over.push(r + w);
        await p.evaluate(axe);
        const a = await p.evaluate(() =>
          axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] }),
        );
        a.violations.forEach((v) => {
          ax[v.id + " " + (v.nodes[0].target || []).join(" ").slice(0, 60)] =
            v.nodes.length;
        });
        runs++;
        await p.close();
      }
  console.log("runs", runs);
  console.log("sizes", Object.keys(sizes).sort().join(" "));
  console.log("overflow", over);
  console.log("small targets", [...small].slice(0, 20));
  console.log("axe", ax);
  await b.close();
})();
