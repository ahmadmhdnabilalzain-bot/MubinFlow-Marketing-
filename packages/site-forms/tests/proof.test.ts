// The live proof (4kg): a Sharjah bakery's contact form, English and
// Arabic, submitted through the real CRM and email connectors, each on
// its recorded stand-in door. It prints what each door received. Set
// FORMS_PROOF_OUT to a file to write it; otherwise it only asserts.
import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { FormSpec, renderBlock } from "../src";
import { DOMAIN, json, post, spec, upsertOk, world } from "./kit";

const out: string[] = [];
/** Lines of at most 78 characters: by word, else hard at 78. */
function wrap(line: string): string[] {
  const ind = /^\s*(\| )?/.exec(line)?.[0] ?? "";
  const rows: string[] = [];
  let cur = "";
  for (const w of line.trim().split(/\s+/)) {
    for (let t = w; t.length > 0; t = t.slice(70)) {
      const piece = t.length > 70 ? t.slice(0, 70) : t;
      if (cur && (ind + cur + " " + piece).length > 78) {
        rows.push(ind + cur); cur = "";
      }
      cur = cur ? `${cur} ${piece}` : piece;
      if (t.length <= 70) break;
    }
  }
  return [...rows, ind + cur];
}
const say = (s = "") => out.push(...s.split("\n").flatMap(wrap));
const dec = (b?: Uint8Array) => new TextDecoder().decode(b ?? new Uint8Array());
const shown = (v: unknown) =>
  say(JSON.stringify(v, null, 1).replace(/^/gm, "  "));

it("one enquiry through the CRM door and the mail door", async () => {
  const s = FormSpec.parse(spec());
  say("rv-site-forms: form block and submit handler, live scenario");
  say("Form: contact, client demo-bakery (made up), destination both");
  say("Doors: HubSpot connector on a recorded door; Mailgun connector on "
    + "a recorded door");
  say(); say("1. The block, Arabic (right to left), opening");
  say(renderBlock(s, "ar").slice(0, 220));
  const w = await world();
  say(); say("2. An English enquiry, consent ticked");
  const a: any = await w.form.submit(post());
  shown(a);
  const hub = JSON.parse(dec(w.crm.posts()[0]?.body));
  say("  HubSpot received (upsert on email):");
  shown(hub.inputs[0].properties);
  const m = w.mail.posts().find((r) => r.url.endsWith("/messages"));
  const mine = dec(m?.body);
  say("  Mailgun received a note for orders@demobakery.example from "
    + `hello@${DOMAIN}; body follows`);
  for (const l of (mine.match(/name="text"\r\n\r\n([\s\S]*?)\r\n--/)?.[1]
    ?? "").split("\n")) say("    | " + l.trim());
  expect(a.ok).toBe(true);
  say(); say("3. An Arabic enquiry, a different person");
  const b: any = await w.form.submit(post({ lang: "ar", name: "هدى القاسمي",
    email: "huda@customers.example", phone: "0551234567",
    message: "هل توصلون إلى الشارقة؟" }));
  say("  visitor is told: " + b.notice);
  expect(b.ok).toBe(true);
  say(); say("4. No tick, then a bot (trap filled), then a resend");
  const c: any = await w.form.submit(post({ consent: "" }));
  say(`  no tick -> ${c.code}: ${c.notice}`);
  const d: any = await w.form.submit(post({ website: "x.example" }));
  say(`  bot -> ${d.code}: ${d.reasons.join("; ")}`);
  const before = w.crm.posts().length;
  const e: any = await w.form.submit(post({ submissionId: "sub-resend-01" }));
  say(`  second send of one email+phone -> ${e.receipt.doors[0].state}`);
  expect(w.crm.posts().length).toBe(before);
  say(); say("5. The CRM door is down: a named hold");
  const down = await world((r, u) => r.method === "POST" ? json(500,
    { message: "down" }) : upsertOk(r, u));
  const h: any = await down.form.submit(post());
  shown(h.hold);
  expect(h.code).toBe("held");
  say(); say("Doors touched: HubSpot " + w.crm.posts().length
    + " write(s) for 3 accepted sends; Mailgun "
    + w.mail.posts().filter((r) => r.url.endsWith("/messages")).length
    + " note(s). Nothing is stored by the handler.");
  if (process.env["FORMS_PROOF_OUT"]) {
    writeFileSync(process.env["FORMS_PROOF_OUT"], out.join("\n") + "\n");
  }
});
