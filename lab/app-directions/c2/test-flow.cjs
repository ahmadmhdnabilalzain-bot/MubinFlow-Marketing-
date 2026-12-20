// node test-flow.cjs : walks the real prototype, fails on any page error,
// a missing translation, or English letters on an Arabic page.
const { chromium } = require("playwright");
const URL = "http://localhost:5188/";
(async () => {
  const b = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const bad = [];
  p.on("pageerror", (e) => bad.push("PE " + e.message));
  p.on("console", (m) => {
    if (/missing/.test(m.text())) bad.push(m.text());
  });
  await p.goto(URL + "?lang=ar#/signin", { waitUntil: "domcontentloaded" });
  await p.fill("#em", "maryam@noor-atelier.example");
  await p.click("#f1 button[type=submit]");
  await p.keyboard.type("482915");
  await p.waitForFunction(() => location.hash === "#/home");
  await p.click('a[href="#/concepts"]');
  await p.click(".cth[data-i='1']");
  await p.click("#pick");
  await p.click("#yes");
  await p.waitForSelector("#win:not([hidden])");
  await p.click("#undo");
  await p.goto(URL + "?lang=ar#/job");
  await p.fill("#rq", "عنوان أكبر");
  await p.click("#send");
  const hd = await p.$("#hold");
  await hd.scrollIntoViewIfNeeded();
  const box = await hd.boundingBox();
  await p.mouse.move(box.x + 20, box.y + 20);
  await p.mouse.down();
  await p.waitForTimeout(1500);
  await p.mouse.up();
  const ok = await p.$eval("#hold", (e) => e.classList.contains("ok"));
  if (!ok) bad.push("hold to approve did not complete");
  await p.goto(URL + "?lang=ar#/pay");
  await p.click("#go");
  await p
    .waitForFunction(
      () => document.body.innerText.includes("تم تأكيد الدفع"),
      null,
      { timeout: 8000 },
    )
    .catch(() => bad.push("payment never confirmed"));
  for (const r of [
    "home",
    "chat",
    "approve",
    "delivery",
    "support",
    "service/2",
  ]) {
    await p.goto(URL + "?lang=ar#/" + r);
    await p.waitForTimeout(400);
    const txt = await p.$eval("#panel", (e) => e.innerText);
    const latin = (txt.match(/[A-Za-z]{2,}/g) || []).filter(
      (w) =>
        ![
          "MubinFlow",
          "English",
          "Stripe",
          "MF",
          "GoDaddy",
          "Namecheap",
          "Cloudflare",
          "PDF",
          "ZIP",
          "NOOR",
        ].includes(w),
    );
    if (latin.length)
      bad.push(`latin on ${r}: ${[...new Set(latin)].join(",")}`);
  }
  console.log(bad.length ? "FAIL\n" + bad.join("\n") : "flow ok");
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
