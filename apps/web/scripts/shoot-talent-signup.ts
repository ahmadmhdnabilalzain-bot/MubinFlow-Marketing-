// Live proof (LEDGER 4wc, 4kg): both talent sign-ups through the real
// pages on the local app, with the scripted e-mail code. Run:
//   npx tsx scripts/shoot-talent-signup.ts <screens-folder>
// It prints what happened and lists what was saved; it judges no visual.
import fs from "node:fs";
import path from "node:path";
import { chromium, makeRun, startApp } from "../tests/e2e/kit";

const log = (s: string) => console.log(s);
const PDF = Buffer.from("%PDF-1.4\n% permit stand-in for the proof run\n");
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  Buffer.alloc(64, 1)]);
const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 24]),
  Buffer.from("ftypisom"), Buffer.alloc(64, 2)]);
const IBAN = "AE07 0331 2345 6789 0123 456";

type P = import("playwright").Page;

async function codeStep(p: P, base: string, kind: string, email: string,
  shots: string) {
  await p.goto(`${base}/join/${kind}`, { waitUntil: "networkidle" });
  await p.screenshot({ path: path.join(shots, `${kind}-1-email.png`) });
  await p.fill("input[name=email]", email);
  await p.click("form:has(input[name=kind]) button[type=submit]");
  await p.waitForSelector("[data-testid=scripted-note]");
  const note = await p.locator("[data-testid=scripted-note]").innerText();
  const code = /(\d{6})/.exec(note)![1]!;
  log(`[${kind}] e-mail code step reached; test mailer code read`);
  await p.screenshot({ path: path.join(shots, `${kind}-2-code.png`) });
  await p.fill("input[name=code]", code);
  await p.click("form:has(input[name=kind]) button[type=submit]");
  await p.waitForSelector("input[name=name]");
}

/** Waits for the thank-you page; if it never comes, says why. */
async function thanks(p: P) {
  try { await p.waitForURL("**/join/thanks", { timeout: 90_000 }); }
  catch {
    const w = p.locator("[data-testid=problem]");
    throw new Error(`no thank-you page; the page says: ${
      (await w.count()) ? await w.innerText() : "(nothing)"}`);
  }
  await p.waitForSelector("[data-testid=thanks]");
}

async function common(p: P) {
  await p.fill("input[name=name]", "Noor Example");
  await p.fill("input[name=age]", "27");
  await p.fill("input[name=nationality]", "Jordanian");
  await p.fill("input[name=languages]", "English, Arabic");
  await p.fill("textarea[name=availability]", "Weekdays, two days' notice");
  await p.fill("input[name=line]", "Flat 4, Building 9, Marina Walk");
  await p.fill("input[name=city]", "Dubai Marina");
  await p.selectOption("select[name=emirate]", "Dubai");
  await p.fill("input[name=iban]", IBAN);
  await p.check("input[name=consent]");
}

async function main() {
  const out = path.resolve(process.argv[2] ?? "screens");
  fs.mkdirSync(out, { recursive: true });
  const tmp = fs.mkdtempSync("/tmp/talent-files-");
  fs.writeFileSync(path.join(tmp, "permit.pdf"), PDF);
  fs.writeFileSync(path.join(tmp, "a.jpg"), JPG);
  fs.writeFileSync(path.join(tmp, "b.mp4"), MP4);
  const folder = makeRun();
  const app = await startApp(folder, 3151, { MARKETING_SIGNUP: "scripted" });
  const browser = await (chromium.launch as (o: object) =>
    ReturnType<typeof chromium.launch>)({ args: ["--no-sandbox"] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 1400 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.setDefaultTimeout(120_000);
    // UGC creator: refused without the permit, then signed up
    await codeStep(p, app.url, "creator", "noor@example.test", out);
    await common(p);
    await p.fill("input[name=acc-handle-0]", "noor.example");
    await p.selectOption("select[name=acc-platform-0]", "Instagram");
    await p.fill("input[name=acc-followers-0]", "12000");
    await p.fill("input[name=acc-engagement-0]", "3.4");
    for (const el of await p.locator("input[name^=price-]").all()) {
      await el.fill("250");
    }
    await p.evaluate(() => document.querySelector("input[name=permit]")
      ?.removeAttribute("required"));
    await p.click("form:has(input[name=kind]) button[type=submit]");
    await p.waitForSelector("[data-testid=problem]");
    log(`[creator] no permit: "${await p.locator("[data-testid=problem]")
      .innerText()}"`);
    await p.screenshot({ path: path.join(out, "creator-3-no-permit.png"),
      fullPage: true });
    log(`[creator] after the refusal the name field still holds: "${
      await p.inputValue("input[name=name]")}"; the IBAN field holds: "${
      await p.inputValue("input[name=iban]")}"`);
    await p.fill("input[name=iban]", IBAN);
    await p.check("input[name=consent]");
    await p.setInputFiles("input[name=permit]",
      path.join(tmp, "permit.pdf"));
    await p.screenshot({ path: path.join(out, "creator-4-form.png"),
      fullPage: true });
    await p.click("form:has(input[name=kind]) button[type=submit]");
    await thanks(p);
    log(`[creator] end page: "${await p.locator("[data-testid=thanks]")
      .innerText()}"`);
    await p.screenshot({ path: path.join(out, "creator-5-thanks.png") });
    // photographer
    await codeStep(p, app.url, "shooter", "sam@example.test", out);
    await common(p);
    await p.fill("input[name=price-product-photo]", "900");
    await p.setInputFiles("input[name=sample-0]", path.join(tmp, "a.jpg"));
    await p.selectOption("select[name=cat-0]", "product");
    await p.setInputFiles("input[name=sample-1]", path.join(tmp, "b.mp4"));
    await p.selectOption("select[name=cat-1]", "events");
    await p.screenshot({ path: path.join(out, "shooter-3-form.png"),
      fullPage: true });
    await p.click("form:has(input[name=kind]) button[type=submit]");
    await thanks(p);
    log(`[shooter] end page: "${await p.locator("[data-testid=thanks]")
      .innerText()}"`);
    await p.screenshot({ path: path.join(out, "shooter-4-thanks.png") });
  } finally {
    await browser.close();
    app.stop();
  }
  const files = fs.readdirSync(folder, { recursive: true,
    encoding: "utf8" }).filter((f) =>
    fs.statSync(path.join(folder, f)).isFile());
  const read = (f: string) => fs.readFileSync(path.join(folder, f));
  const store = files.filter((f) => f.endsWith("operator-own.jsonl"));
  const recs = store.flatMap((f) => read(f).toString("utf8").split("\n")
    .filter((l) => l.includes("ibanLast4")));
  log(`talent records saved: ${recs.length}`);
  for (const r of recs) {
    const t = JSON.parse(r) as { ops: { args: unknown[] }[] };
    const x = t.ops.map((o) => o.args[1]).find((a) => a && typeof a
      === "object" && "ibanLast4" in a) as Record<string, unknown>;
    log(`  kind=${String(x["kind"])} role=${String(x["role"])} `
      + `ibanLast4=${String(x["ibanLast4"])} permit=${
        x["permit"] ? "kept" : "none"} samples=${
        (x["samples"] as unknown[]).length} prices=${
        (x["prices"] as unknown[]).length}`);
  }
  log("uploads kept (private to the agency, client operator-own):");
  for (const f of files.filter((n) => /licence|media/.test(n))) {
    log(`  ${f}`);
  }
  const clear = files.filter((f) => read(f).toString("latin1")
    .replace(/ /g, "").includes(IBAN.replace(/ /g, "")));
  log(`files holding the IBAN in the clear: ${clear.length}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
