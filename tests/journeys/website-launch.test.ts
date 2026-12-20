// The launch walk of the website service (LEDGER 4sy, 4vi, 4lc): one
// UAE client, English and Arabic, from sign-up to the 30-day support
// window, on the production door (host-prod machines, the real store,
// a signed Stripe event, the real order watch and runOrderRules).
// Stood in: the seats and makers that need a live model (4sm). No paid
// call, no real account, nothing published, nobody contacted. Each
// break the walk met is printed in the story with its row WL-n; the
// walk goes on past it on the one fact named. GU_PROOF_FILE keeps the
// printed story.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../../packages/worker-service/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { openWebsiteOrder }
  from "../../packages/host-prod/src/website-open";
import { marketingClientArabicShown } from "../../packages/contract/src";
import { allOrderWatch } from "../../packages/host-prod/src";
import { LANGS, Trail, appHasRoute, type Lang } from "./kit";
import { signUp, world } from "./world";
import { briefChat, LIST } from "./website-wire";
import { readOrder, refusals, seats, thrown } from "./website-seats";

const APP = new URL("../../apps/web/src/app", import.meta.url).pathname;

const walk = (lang: Lang) => async () => {
  const t = new Trail("website-launch", lang, "WEB-AR");
  const story: string[] = [];
  const say = (s: string) => { story.push(`[${lang}] ${s}`); };
  const w = await world();
  // the store stamps some events with the machine's own clock: the
  // walk starts no earlier than it, so its events stay in order
  w.clock.set(Math.max(Date.parse("2026-12-20T09:00:00Z"), Date.now()));
  const rec = pgRecords(w.db, w.h.time.iso);
  // 1. sign-up by e-mail code, then the website chosen
  const up = await signUp(w, "website");
  if (!up.order) t.stop("sign-up", "WEB-01", `${up.refused?.code}: `
    + `${up.refused?.message}`);
  const { client, order, job } = up as Required<typeof up>;
  expect(order.service).toBe("website");
  say(`sign-up by e-mail code ok; website chosen; order ${order.id}, `
    + `job ${job}`);
  t.did("sign-up");
  // 2. the form (pages, sections, goal, language) held by the chat
  const chat = await briefChat(w, client, order.id, lang);
  expect(chat.said.every((r) => r.ok)).toBe(true);
  expect(chat.confirmed.ok).toBe(true);
  if (!chat.handed.ok) throw new Error(chat.handed.message);
  const signed = chat.handed.signed as unknown as {
    floor: Record<string, { value: string }>;
    brief: Record<string, string>; deliverables: { list: string[] } };
  expect(signed.floor["pages"]?.value).toContain("shop");
  expect(signed.floor["action"]?.value).toContain("WhatsApp");
  expect(signed.floor["language"]?.value).toMatch(/Arabic/);
  expect(signed.deliverables.list).toEqual(LIST);
  say(`form (chat): pages "${signed.floor["pages"]!.value}"; goal `
    + `"${signed.floor["action"]!.value}"; language `
    + `"${signed.floor["language"]!.value}"; sections `
    + `"${Object.values(signed.brief).join(" ").slice(0, 70)}"`);
  t.did("form");
  const s = seats(w, { client, order, job: job as string, lang, say, t });
  // 3. the brief read back and signed, the payment by a signed event
  const unit = await s.pay();
  say(`payment by a signed event; the production door: ${unit}`);
  t.did("payment-verified-event");
  // 4. BREAK WL-1: the paid website order has no file to tick
  const before = fs.existsSync(`${w.ordersDir}/${client}/order.json`);
  say(`BREAK WL-1 after the paid unit the order file exists: ${before}`);
  expect(before).toBe(false);
  const lost = await w.db.query("select count(*) n from host_kv where "
    + "area = 'paid-events'");
  say(`BREAK WL-2 the machine's own applyPayments ran before any file `
    + `existed and deleted the verified payment: ${lost.rows[0]!.n} `
    + "recorded payments left");
  expect(Number(lost.rows[0]!.n)).toBe(0);
  const opened = await openWebsiteOrder(w.h, w.wiring.order as never,
    w.ordersDir, await s.paidEvent());
  if (!opened.ok) return t.stop("order-file", "WL-1", opened.message);
  say(`BREAK WL-4 the production door wires no makers: ${JSON.stringify(
    (w.wiring.order as { makers?: object }).makers ?? null)}; every bound `
    + "step answers \"no maker is connected\"");
  expect((w.wiring.order as { makers?: object }).makers).toBeUndefined();
  s.use(opened.file);
  const f0 = readOrder(opened.file);
  expect(f0.payments).toHaveLength(1);
  expect(f0).toMatchObject({ orderId: order.id, client, job: "client",
    brand: { kind: "existing" }, jobNumber: job, scenario: "new" });
  expect((await w.s.book.order(client, order.id))?.state).toBe("paid");
  say(`order file opened from the signed intake through the flow's own `
    + `init: ${opened.file.split("/").slice(-2).join("/")}`);
  t.did("order-file");
  // 5. the read-back page the client confirms, then the clock ticks
  s.readBack();
  await s.tick(1);
  const said = async () => queuedMessages(rec, client);
  const first = (await said()).find((m) => m.key.includes("council"));
  expect(first, "the client was told nothing of the first step")
    .toBeDefined();
  t.line("council", first!);
  say(`client sees (${lang}): "${first![lang].slice(0, 110)}"`);
  t.did("first-step-told");
  // 6. the council, the five concepts and their previews; the order
  // then waits for the client's pick
  const ran = await s.advance();
  say(`steps to the client's turn: ${ran.steps.join(" > ")}`);
  const o1 = readOrder(s.file());
  expect((o1.records as { artifact: string }[]).map((r) => r.artifact))
    .toEqual(expect.arrayContaining(["council-record", "website-concept",
      "concept-preview"]));
  const shown = await s.showConcepts();
  expect(shown).toBe(5);
  const pickMsg = (await said()).find((m) => m.key.endsWith("/pick"));
  expect(pickMsg, "the client was not asked to pick").toBeDefined();
  t.line("pick", pickMsg!);
  say(`concepts: ${shown} shown to the client; client sees (${lang}): `
    + `"${pickMsg![lang].slice(0, 110)}"`);
  t.did("concepts-shown");
  // 7. the pick holds five minutes, then joins the order
  await s.pick("c3", "Warmer colours, please");
  await s.tick(0);
  expect(readOrder(s.file()).picks ?? []).toEqual([]);
  await s.tick(0.05);
  expect(readOrder(s.file()).picks ?? []).toEqual([]);
  await s.tick(0.05);
  const picks = readOrder(s.file()).picks as { concept?: string }[];
  say(`pick: c3 joined the order at its lock: ${JSON.stringify(picks)}`);
  expect(picks?.length).toBe(1);
  t.did("pick");
  // 8. the pictures, the design, the motion choice and the build
  const more = await s.advance();
  say(`steps after the pick: ${more.steps.join(" > ")}`);
  expect(more.st.step).toBe("website-motion-choice");
  const mc = (await said()).find((m) => m.key.endsWith(
    "/website-motion-choice"));
  expect(mc, "the client was not asked for the motion").toBeDefined();
  t.line("motion-choice", mc!);
  say(`client sees (${lang}): "${mc![lang].slice(0, 100)}"`);
  const chose = await s.chooseMotion("static");
  say(`BREAK WL-6 the client's motion choice has no screen or bridge in `
    + `the app; the flow's own move filed it: ${chose.refused
      ? chose.lines.join("; ") : "ok"}`);
  expect(chose.refused).toBe(false);
  const built = await s.advance();
  say(`steps after the motion choice: ${built.steps.join(" > ")}`);
  // 9. the preview link: the client is told to check the site
  expect(built.st.step).toBe("approve");
  const ap = (await said()).find((m) => m.key.endsWith("/approve"));
  expect(ap, "the client was not asked to approve").toBeDefined();
  t.line("approve", ap!);
  say(`client sees (${lang}): "${ap![lang].slice(0, 100)}" link `
    + `${ap!.link ?? "NONE"}`);
  say(`WL-9 fixed: the approval message links the job's page: ${ap!.link}`
    + `; the pick's links the concepts page: ${pickMsg!.link}`);
  expect(ap!.link).toBe(`/client/job/${job}`);
  expect(pickMsg!.link).toBe(`/client/job/${job}/concepts`);
  expect(appHasRoute(APP, ap!.link!)).toBe(true);
  expect(appHasRoute(APP, pickMsg!.link!)).toBe(true);
  t.did("preview-link");
  // the client has not answered for 25 hours: the order rules owe a
  // reminder (4rg); none is queued (WL-14)
  const late = await s.rulesAfter(25);
  say(`order rules 25 hours on, the client owing the approval: `
    + `${JSON.stringify(late.done)}; reminders queued: ${late.reminders}`);
  expect(late.reminders).toBe(0);
  // 10. one revision round, asked in the change chat
  const r = await s.revision(job as string);
  say(`BREAK WL-11 the built site is on the order file only: the change `
    + `chat answers "${r.early}" until a website-build document is in `
    + `the store`);
  say(`revision round 1: asked, said back, confirmed ${r.confirmed}; `
    + `made ${r.made}; reviewed ${r.reviewed}; client lines: ${r.lines}`);
  expect(r.early).toBe("no-build");
  expect(r.confirmed && r.made && r.reviewed).toBe(true);
  t.did("revision");
  // 11. the client's final approval
  const ok = await s.approve(job as string);
  expect(ok).toBe(true);
  const stay = await s.advance(2);
  say(`BREAK WL-10 the client's approval is in the store; the order `
    + `file still stands at "${stay.st.step}"`);
  expect(stay.st.step).toBe("approve");
  say(`BREAK WL-13 no step of the production door runs site_check and the `
    + `cold review on the client's build; the delivery refuses until they `
    + `are filed (stood in)`);
  expect(await s.siteBar(job as string)).toBe(true);
  s.bridgeApproval();
  const host = await s.advance(2);
  say(`approval put on the order file (stand-in for the missing bridge); `
    + `the order stands at "${host.st.step}"`);
  expect(host.st.step).toBe("hosting");
  say(`BREAK WL-12 the line told at the hosting step is refused by the `
    + `owner terms, and the tick throws: ${thrown.at(-1)?.slice(0, 160)}`);
  expect(thrown.join()).toMatch(/4gl|4qt/);
  t.did("approval");
  // 12. the hand-over: the zip with its set-up guides, nothing published
  const given = await s.handOver();
  const sent = given.msgs.at(-1);
  say(`hand-over: zip delivered for ${given.delivered.join(",")}; zip `
    + `holds ${given.entries.length} files: ${given.entries.join(", ")}`);
  expect(given.delivered).toEqual([job]);
  expect(given.entries).toContain("guide/index.html");
  expect(given.entries).toContain("guide/ar/index.html");
  expect(given.entries).toContain("index.html");
  t.line("delivery", sent!.text!);
  say(`client sees (${lang}): "${sent!.text![lang].slice(0, 100)}"`);
  const live = await w.h.ports.store.list(client, "job-live-check" as never);
  const hosted = await w.h.ports.store.list(client, "job-hosting" as never);
  expect([live.ok && live.records.length, hosted.ok
    && hosted.records.length])
    .toEqual([0, 0]);
  say("nothing published: no hosting record, no live check; the zip is "
    + "the whole hand-over");
  t.did("hand-over");
  // 13. the 30-day support window: nothing closes an approved order
  const facts = await allOrderWatch(w.h, w.wiring)!.facts(client);
  expect(facts).toHaveLength(1);
  expect(facts[0]).toMatchObject({ paid: true });
  say(`BREAK WL-14 the order rules read the order as job "${
    facts[0]!.job}" (the file's kind, not the job number ${job}): `
    + `approved ${facts[0]!.approved}, rounds used ${facts[0]!.roundsUsed}`
    + ` although the client approved and one round was made`);
  expect(facts[0]!.job).toBe("client");
  expect(facts[0]!.approved).toBe(false);
  expect(appHasRoute(APP, "/support")).toBe(true);
  const win = await s.supportWindow();
  say(`support window: order rules at day 1 ${JSON.stringify(win.d1)}, `
    + `day 31 ${JSON.stringify(win.d31)}; the order is open: ${win.open}`);
  expect(win.open).toBe(true);
  t.did("support-window");
  // the rivals study is a job of the clock; the production door has no
  // maps source or profile for it here (WL-3), so it says why
  const study = await rec.get<{ state: string; lastError?: string }>(
    "job-state", `${client}/rival-study`);
  say(`BREAK WL-3 rivals study job: ${study?.state ?? "never run"} `
    + `(${(study?.lastError ?? "").slice(0, 90)})`);
  const mails = await w.db.query("select count(*) n from host_kv where "
    + "area = 'outbox'");
  say(`client e-mails waiting in the outbox: ${mails.rows[0]!.n}; no mail `
    + "provider is set, so none is sent (SUP-05)");
  // the Arabic of the order's lines is held at its gate (row WEB-AR)
  if (lang === "ar" && !marketingClientArabicShown("order")) {
    say(`BREAK WEB-AR (held, owner): ${t.notes.length} order lines were `
      + "served in English to the Arabic reader");
    expect(t.notes.length).toBeGreaterThan(0);
  } else t.end();
  const seen = (re: RegExp) => refusals.find((x) => re.test(x));
  say(`BREAK WL-5 the flow's own filing of a maker's record refused it `
    + `(the opened order holds no business read): ${refusals.slice(0, 3)
      .join(" | ").slice(0, 260)}`);
  say(`BREAK WL-8 the flow's own build command threw, not refused: `
    + `${seen(/thrown/)?.slice(0, 150)}`);
  say("BREAK WL-7 website-motion has no maker on the door (Gemini has no "
    + "key): a static choice still waits for it; its record is stood in");
  say("HOLD 4sm judging: the director's approval of the concept and the "
    + "pictures' judging are recorded stand-ins (judgedBy on the file): "
    + `${JSON.stringify(readOrder(s.file()).judgedBy.map((x: {
      step: string }) => x.step))}`);
  expect(seen(/no business read/)).toBeDefined();
  expect(seen(/thrown/)).toMatch(/judging is held/);
  if (process.env["GU_PROOF_FILE"]) fs.appendFileSync(
    process.env["GU_PROOF_FILE"]!, `${story.join("\n")}\n`);
};

describe.each(LANGS)("website launch journey (%s)", (lang: Lang) => {
  it("sign-up to the 30-day window", walk(lang), 240_000);
});
