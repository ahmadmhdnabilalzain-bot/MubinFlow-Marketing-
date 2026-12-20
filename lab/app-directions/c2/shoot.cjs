// node shoot.cjs [name ...]  -> shots/<name>-<phone|desktop>-<ar|en>.jpg (2x)
// Needs the server: node serve.mjs   and Playwright installed.
const { chromium } = require("playwright");
const OUT = __dirname + "/shots/";
const MAIN = [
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
const VARS = {
  "signin-code": "signin?step=code",
  "concepts-window": "concepts?state=window",
  "pay-waiting": "pay?pay=waiting",
  "pay-confirmed": "pay?pay=confirmed",
  "pay-failed": "pay?pay=failed",
  "job-approved": "job?appr=1",
  "approve-done": "approve?state=approved",
  "delivery-done": "delivery?state=downloaded",
  "support-sent": "support?state=sent",
};
const ST = ["loading", "empty", "error", "offline"];
const jobs = {};
MAIN.forEach((m) => {
  jobs[m.replace("/", "-")] = m;
});
Object.entries(VARS).forEach(([k, v]) => {
  jobs[k] = v;
});
["home", "chat", "job", "pay", "support"].forEach((m) =>
  ST.forEach((s) => {
    jobs[`${m}-${s}`] = `${m}?state=${s}`;
  }),
);
const only = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  for (const [name, spec] of Object.entries(jobs)) {
    if (only.length && !only.includes(name)) continue;
    const [route, q] = spec.split("?");
    for (const [dev, w, h] of [
      ["phone", 390, 844],
      ["desktop", 1440, 900],
    ])
      for (const lang of ["ar", "en"]) {
        const ctx = await b.newContext({
          viewport: { width: w, height: h },
          deviceScaleFactor: 2,
          reducedMotion: "no-preference",
        });
        const p = await ctx.newPage();
        p.on("pageerror", (e) => console.log("PE", name, e.message));
        await p.goto(
          `http://localhost:5188/?lang=${lang}${q ? "&" + q : ""}#/${route}`,
        );
        await p.waitForTimeout(2200);
        await p.screenshot({
          path: `${OUT}${name}-${dev}-${lang}.jpg`,
          type: "jpeg",
          quality: 74,
        });
        await ctx.close();
      }
  }
  await b.close();
})();
