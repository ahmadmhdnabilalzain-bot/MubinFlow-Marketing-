// Dry run of LEDGER 4re, 4rp, 4rs, 4rk, 4ru on a realistic website
// order (a fictional bakery). Nothing is paid and nothing is run: the
// port is in dry mode, the payment is the fixture's stand-in for the
// verified event, the words are the app's own.
// Run: node --import tsx lab/w-q-pay-first/dry-run.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openOrder } from "../../tools/lib/make-testkit.mjs";
import { websiteOrderPort } from "../../tools/lib/website-order-port.mjs";
import { confirmReadBack, factsOf, readBack } from
  "../../tools/lib/read-back.mjs";
import { receiveEvent } from "../../tools/payment-event.fixture.mjs";
import { classifyChange, SERVICE_CHAT_LINKS } from
  "../../apps/web/src/lib/change-rules";
import en from "../../apps/web/src/messages/en.json";
import ar from "../../apps/web/src/messages/ar.json";

process.env["MF_JUDGING_HOLD_FILE"] = path.resolve(
  "tools/fixtures/judging-open.json");
const say = (k: string, v: unknown) => console.log(`${k}: ${
  typeof v === "string" ? v : JSON.stringify(v)}`);

async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dry-"));
  const file = (openOrder as (d: string, c: object, o: object) => string)(
    dir, {}, { unpaid: true });
  const port = websiteOrderPort("demo-bakery", { o: file }, null, true);
  const get = () => JSON.parse(fs.readFileSync(file, "utf8"));
  const put = (o: unknown) => fs.writeFileSync(file, JSON.stringify(o));

  console.log("--- 1. intake done, brief signed, not yet confirmed");
  const o = get();
  delete o.readBack; delete o.readBackRequired;
  o.signed = [...new Set([...(o.signed ?? []), "client-brief"])];
  put(o);
  say("state", (await port.state("c", "o")).step);
  say("may a concept step spend?", await port.maySpend("c", "o",
    "website-concept"));
  console.log("\n--- 2. the client confirms the read-back page");
  const facts = factsOf(get());
  const hex = facts.colours.join(" ");
  const page = { en: `Your brief in plain words: the site uses ${hex} and `
    + "the pages you listed, in English and Arabic.",
  ar: `ملخص طلبكم: الموقع بالألوان ${hex} وبالصفحات التي ذكرتموها.` };
  const r = await readBack(get(), { ask: async () => ({ text:
    JSON.stringify({ summary: page, facts }) }) });
  const c = confirmReadBack(r.order, "Confirmed", "The owner", () => true);
  put(c.order);
  say("languages in the brief's facts", factsOf(get()).languages);
  say("state (payment is asked now)", (await port.state("c", "o")).step);
  console.log("\n--- 3. the verified payment arrives");
  receiveEvent(file);
  const s = await port.state("c", "o");
  say("state at once (no waiting step)", s.step);
  say("may the concept run?", await port.maySpend("c", "o", s.step));
  console.log("\n--- 4. other services are answered with their chat (4rk)");
  for (const w of ["Please design our logo too", "Add Instagram posts",
    "We need SEO for Google", "Run Meta ads for the launch",
    "Add an About page", "Add Urdu as a third language"]) {
    const k = classifyChange(w);
    say(w, k.kind === "service" ? `${k.service} -> ${
      SERVICE_CHAT_LINKS[k.service!]}` : `kept in this order (${k.kind})`);
  }
  console.log("\n--- 5. no VAT in any client-facing string (4ru)");
  const hit = (t: unknown): string[] => JSON.stringify(t)
    .match(/\bVAT\b|القيمة المضافة/g) ?? [];
  say("en.json and ar.json VAT mentions", [...hit(en), ...hit(ar)]);
}
main().catch((e) => { console.error(e); process.exit(1); });
