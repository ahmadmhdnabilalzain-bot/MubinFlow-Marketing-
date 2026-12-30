// The launch walk of the website service (LEDGER 4sy, 4vi, 4lc): one
// UAE client, English and Arabic, from sign-up to the 30-day support
// window, on the production door (host-prod machines, the real store,
// a signed Stripe event, the real order watch and runOrderRules).
// Stood in, and only these (4sm, 4oj, 4ok): the director's approval of
// the concept and its previews, the picture judging, the council's,
// the concepts' and the business read's recorded outputs, the cold
// review, and the edge of the models (the model's and the picture
// model's answers). The makers, the flow's own filing, the app's
// choices, the site_check run and the order rules are the production
// ones. No paid call, no real account, nothing published, nobody
// contacted. A break still open is printed with its row WL-n.
// GU_PROOF_FILE keeps the printed story.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../../packages/worker-service/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { marketingOwnerTermProblem } from
  "../../packages/marketing/src/marketing/owner-terms-gate";
import { CLIENT_STEPS } from "../../packages/worker-service/src/order-steps";
import { marketingClientArabicShown } from "../../packages/contract/src";
import { allOrderWatch } from "../../packages/host-prod/src";
import { Trail, appHasRoute, type Lang } from "./kit";
import { signUp, world } from "./world";
import { briefChat, LIST } from "./website-wire";
import { CARD_COLOURS, shownCards } from "./website-cards";
import "../../tools/lib/open-hold-for-tests.mjs";
import {
  barSeams, readOrder, refusals, seats, thrown, websiteSeams,
} from "./website-seats";

const APP = new URL("../../apps/web/src/app", import.meta.url).pathname;

/** One half's limit. GitHub's machine builds and checks a site at about a
 * third of our speed (6 minutes for one build, 24 December), so 8 was
 * less than the work itself. */
const HALF_MS = 15 * 60_000;

const walk = (lang: Lang) => async () => {
  const t = new Trail("website-launch", lang, "WEB-AR");
  const story: string[] = [];
  const say = (s: string) => { story.push(`[${lang}] ${s}`); };
  const compared: string[][] = [];
  let orderFile = "";
  const w = await world({ conceptPath: "cards", bar: barSeams(),
    website: websiteSeams({ order: () => orderFile, seen: compared }) });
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
  const chat = await briefChat(w, client, order.id, lang,
    CARD_COLOURS);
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
  // 4. WL-1, WL-2: the paid unit opens the order file from the signed
  // intake and keeps the verified payment on it
  const file = `${w.ordersDir}/${client}/order.json`;
  expect(fs.existsSync(file), "the paid unit opened no order file")
    .toBe(true);
  const left = await w.db.query("select count(*) n from host_kv where "
    + "area = 'paid-events'");
  say(`WL-1 fixed: the paid unit opened the order file: true; WL-2 fixed:`
    + ` the verified payment is on the file (${left.rows[0]!.n} waiting)`);
  expect(Number(left.rows[0]!.n)).toBe(0);
  const mk = (w.wiring.order as { makers?: Record<string, unknown> })
    .makers ?? {};
  say(`WL-4 fixed: the production door wires the website makers: `
    + `${Object.keys(mk).join(", ")}`);
  expect(Object.keys(mk)).toEqual(expect.arrayContaining([
    "website-concept-pictures", "website-visuals", "website-design",
    "website-build", "floor-guidelines"]));
  const opened = { ok: true as const, file };
  orderFile = opened.file;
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
  const first = (await said()).find((m) => m.key.endsWith("/concept-cards"));
  expect(first, "the client was told nothing of the first step")
    .toBeDefined();
  t.line("concept-cards", first!);
  say(`client sees (${lang}): "${first![lang].slice(0, 110)}"`);
  t.did("first-step-told");
  // 6. the cards and their pictures; the order then waits for the pick
  const ran = await s.advance();
  say(`steps to the client's turn: ${ran.steps.join(" > ")}`);
  expect(ran.st.step).toBe("pick");
  const shown = shownCards(s.file());
  expect(shown.length).toBeGreaterThanOrEqual(5);
  await s.tick(0);
  const pickMsg = (await said()).find((m) => m.key.endsWith("/pick"));
  expect(pickMsg, "the client was not asked to pick").toBeDefined();
  t.line("pick", pickMsg!);
  say(`cards: ${shown.length} shown to the client; client sees (${lang}): `
    + `"${pickMsg![lang].slice(0, 110)}"`);
  t.did("concepts-shown");
  // 7. the pick joins the order at once and approves that card's picture
  const picked = shown[2]!;
  await s.pick(picked, "Warmer colours, please", shown);
  await s.tick(0);
  const owned = readOrder(s.file()).ownerPick as { card: { id: string;
    picture: string } };
  expect(owned.card.id).toBe(picked);
  expect(owned.card.picture).toMatch(/^sha256:/);
  say(`pick: ${picked} joined the order at once; its picture is the `
    + `approved one (${owned.card.picture.slice(0, 19)}...)`);
  t.did("pick");
  // 8. the pictures, the design and the build: a picked card states its
  // own motion, so nobody is asked anything on the way (4xm)
  const built = await s.advance(30);
  say(`steps after the pick: ${built.steps.join(" > ")}`);
  expect(built.steps).not.toContain("website-motion-choice");
  expect(built.steps).not.toContain("website-motion");
  expect((await said()).some((m) => m.key.endsWith(
    "/website-motion-choice"))).toBe(false);
  say("WL-7 fixed: a card's motion waited for no choice and no motion "
    + "maker");
  // 9. the preview link: the client is told to check the site
  expect(built.st.step).toBe("approve");
  // the runner compared the built page with the approved picture itself
  const matched = readOrder(s.file()).buildMatch as { verdict: string;
    picture: string; version: number }[];
  expect(matched.map((m) => [m.verdict, m.picture]))
    .toEqual([["match", owned.card.picture]]);
  say(`4qh: the built page was compared with the approved picture by the `
    + `runner (seat stand-in saw ${compared[0]!.join(", ")}): match`);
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
  say(`WL-14 fixed: order rules 25 hours on, the client owing the `
    + `approval: ${JSON.stringify(late.done)}; reminders queued: `
    + `${late.reminders}`);
  expect(late.reminders).toBe(1);
  // 10. one revision round, asked in the change chat
  const r = await s.revision(job as string);
  say(`WL-11 fixed: the built site was filed as a document: the change `
    + `chat answers "${r.early}"`);
  say(`revision round 1: asked, said back, confirmed ${r.confirmed}; `
    + `made ${r.made}; reviewed ${r.reviewed}; client lines: ${r.lines}`);
  expect(r.early).toBe("ok");
  expect(r.confirmed && r.made && r.reviewed).toBe(true);
  t.did("revision");
  // 11. the client's final approval and hand-over choice reach the file
  const ok = await s.approve(job as string);
  expect(ok).toBe(true);
  expect(await s.chooseZip(job as string)).toBe(true);
  const host = await s.advance(2);
  const placed = readOrder(s.file());
  say(`WL-10 fixed: the approval reached the order file: `
    + `${JSON.stringify(placed.approved)}; the order stands at "${
      host.st.step}" (no host yet: handed over as a zip)`);
  expect(placed.approved).toBeDefined();
  expect(host.st.step).toBe("hosting");
  // WL-12 fixed: the hosting line only asks where the site should go
  // and offers to hand it over; it never offers to post, publish or
  // host (4gl, 4qt), and the tick that tells it does not throw
  const line = CLIENT_STEPS.hosting[lang];
  const broke = marketingOwnerTermProblem(line, "mail");
  say(`WL-12 fixed: the hosting line (${lang}) is "${line}"; owner `
    + `terms say: ${broke ?? "clean"}; ticks that threw: ${thrown.length}`);
  expect(broke).toBeNull();
  expect(thrown).toEqual([]);
  // WL-13: site_check runs on the approved build, then the cold review
  const bar = await s.siteBar(job as string);
  say(`WL-13 fixed: the runner's site-bar step: ${JSON.stringify(
    bar.said)}; site bar records filed: ${bar.filed}`);
  expect(bar.filed, JSON.stringify(bar.said)).toBe(1);
  t.did("approval");

  // the second test goes on from the order as the first one left it
  return async () => {
  // 12. the hand-over. The client's domain is "Not yet": the build holds
  // the page only, so the hand-over waits and says so, in words, once
  const early = await s.handOver();
  const need = early.msgs.find((m) => (m as { reason: string }).reason
    === "origin-needed");
  say(`no domain: the hand-over waits (delivered ${early.delivered.length}`
    + `, zip files ${early.entries.length}); the client was told: "${
      need?.text?.[lang]?.slice(0, 90)}"`);
  expect(early.delivered).toEqual([]);
  expect(early.entries).toEqual([]);
  expect(need, "the client was not told the hand-over waits").toBeDefined();
  t.line("origin-needed", need!.text!);
  expect(need!.text!.en).toMatch(/domain name/);
  const again = await s.handOver();
  expect(again.msgs.filter((m) => (m as { reason: string }).reason
    === "origin-needed")).toHaveLength(1);
  // the client names the domain; the address-bound files are written
  // through the same technical layer and the hand-over goes
  expect(await s.nameDomain(job as string, "demo-bakery.ae")).toBe(true);
  const given = await s.handOver();
  for (const f of ["robots.txt", "sitemap.xml", "llms.txt", "404.html"]) {
    expect(given.entries, f).toContain(f);
  }
  // a whole site: the root sends to the English home, which carries the
  // tags of a page and of its Arabic twin
  expect(given.zip.get("index.html")).toMatch(new RegExp(
    'rel="canonical"\\s+href="https://demo-bakery\\.ae/en/"'));
  const homePage = given.zip.get("en/index.html") ?? "";
  expect(homePage).toMatch(new RegExp('rel="canonical"\\s+href="https://'
    + 'demo-bakery\\.ae/en/"'));
  expect(homePage).toMatch(new RegExp('og:image"\\s+content="https://'
    + 'demo-bakery\\.ae/assets/'));
  expect(homePage).toMatch(/hreflang="ar"\s+href="https:[^"]*\/ar\/"/);
  say("domain named: the layer was written at hand-over; robots, sitemap, "
    + "llms, the 404 page, the canonical, og:image and the two languages' "
    + "links are in the zip");
  const sent = given.msgs.find((m) => (m as { reason: string }).reason
    === "delivery");
  say(`hand-over: zip delivered for ${given.delivered.join(",")}; zip `
    + `holds ${given.entries.length} files: ${given.entries.join(", ")}`);
  expect(given.delivered).toEqual([job]);
  expect(given.entries).toContain("guide/website-guide-en.pdf");
  expect(given.entries).toContain("guide/website-guide-ar.pdf");
  expect(given.entries).toContain("index.html");
  t.line("delivery", sent!.text!);
  say(`client sees (${lang}): "${sent!.text![lang].slice(0, 100)}"`);
  const live = await w.h.ports.store.list(client, "job-live-check" as never);
  const hosted = await w.h.ports.store.list(client, "job-hosting" as never);
  expect([live.ok && live.records.length, hosted.ok
    && hosted.records.length])
    .toEqual([0, 1]);
  const none = hosted.ok ? hosted.records[0]!.record as { host: string }
    : { host: "" };
  expect(none.host).toBe("none-yet");
  say("nothing published: the hosting record is the client's own choice "
    + "(no host yet), no live check; the zip is the whole hand-over");
  t.did("hand-over");
  // 13. the 30-day support window: nothing closes an approved order
  const facts = await allOrderWatch(w.h, w.wiring)!.facts(client);
  expect(facts).toHaveLength(1);
  expect(facts[0]).toMatchObject({ paid: true });
  say(`WL-14 fixed: the order rules read the order as job "${
    facts[0]!.job}": approved ${facts[0]!.approved}, rounds used `
    + `${facts[0]!.roundsUsed}`);
  expect(facts[0]!.job).toBe(job);
  expect(facts[0]!.approved).toBe(true);
  expect(facts[0]!.roundsUsed).toBe(1);
  expect(appHasRoute(APP, "/support")).toBe(true);
  const win = await s.supportWindow();
  say(`WL-14 fixed: support window: order rules at day 2 ${JSON.stringify(
    win.d1)}, day 8 ${JSON.stringify(win.d7)}, day 32 ${JSON.stringify(
    win.d31)}`);
  // the zip handed over, a client's order is done: nothing waits on
  // them, so no reminder, no 7-day question and no close for silence
  expect([win.d1, win.d7, win.d31]).toEqual([[], [], []]);
  expect(facts[0]).toMatchObject({ approved: true });
  const after = await allOrderWatch(w.h, w.wiring)!.facts(client);
  expect(after[0]).toMatchObject({ waiting: false });
  t.did("support-window");
  // the rivals study is a job of the clock; the production door has no
  // maps source or profile for it here (WL-3), so it says why
  const study = await rec.get<{ state: string; lastError?: string }>(
    "job-state", `${client}/rival-study`);
  say(`WL-3 fixed: rivals study job: ${study?.state ?? "never run"} `
    + `(${(study?.lastError ?? "").slice(0, 90)})`);
  expect(study?.lastError ?? "").not.toMatch(/not connected/);
  const mails = await w.db.query("select count(*) n from host_kv where "
    + "area = 'outbox'");
  say(`client e-mails waiting in the outbox: ${mails.rows[0]!.n}; no mail `
    + "provider is set, so none is sent (SUP-05)");
  // the Arabic of the order's lines is held at its gate (row WEB-AR)
  // the hand-over lines (group `handover`) wait at the gate as well
  if (lang === "ar" && !(marketingClientArabicShown("order")
    && marketingClientArabicShown("handover"))) {
    // a held line (4wa) is English by rule and is not counted here
    say(`BREAK WEB-AR (held, owner): ${t.notes.length} lines, not held, `
      + "were served in English to the Arabic reader");
  } else t.end();
  say(`WL-17 fixed: the whole-site build passed the page-level SEO and GEO `
    + `gates with no stand-in (the lab vitals run is off on this machine: `
    + `no Lighthouse): ${refusals.length} refusals`);
  say(`WL-5 fixed: the flow's own filing of the makers' records refused `
    + `nothing: ${refusals.length} refusals`);
  expect(refusals).toEqual([]);
  say("WL-0 decision: no website form page; the intake chat and the "
    + "signed brief are the form");
  expect(appHasRoute(APP, "/start/website")).toBe(false);
  expect(appHasRoute(APP, "/website/form")).toBe(false);
  say("HOLD 4sm/4oj/4ok judging: the director's approval of the concept "
    + "and the pictures' judging are recorded stand-ins (judgedBy on the "
    + `file): ${JSON.stringify(readOrder(s.file()).judgedBy.map((x: {
      step: string }) => x.step))}`);
  if (process.env["GU_PROOF_FILE"]) fs.appendFileSync(
    process.env["GU_PROOF_FILE"]!, `${story.join("\n")}\n`);
  };
};

/** The two tests of one language: each language has a file of its own,
 * so that CI can shard them apart. */
export function websiteLaunch(lang: Lang): void {
  describe(`website launch journey (${lang})`, () => {
    let handOver: (() => Promise<void>) | undefined;
    it("sign-up to the client's approval", async () => {
      handOver = await walk(lang)();
    }, HALF_MS);
    it("domain, delivery and the 30-day window", async () => {
      if (!handOver) throw new Error("the first half did not finish: "
        + "there is no approved order to hand over");
      await handOver();
    }, HALF_MS);
  });
}
