// The launch walk of the logo-and-identity service (LEDGER 4sy, 4vi):
// one UAE client in English and one in Arabic, from the sign-up code to
// the zip the client downloads, on the production door (host-prod
// machines, the real store, a signed Stripe event, the real order watch
// and runJobs). Stood in: the makers and the seat that judges (4tr,
// 4ts) and the intake agent's turns (recorded, 4sm). No paid call, no
// real account, nothing published, nobody contacted. LOGO_LAUNCH_OUT
// keeps the printed story of the walk.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "../../packages/marketing/src/marketing";
import { allOrderWatch } from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import {
  logoAct, logoEvents, logoWorkOf, queuedMessages, runJobs, type JobEnv,
} from "../../packages/worker-service/src";
import {
  MARKETING_CLIENT_ARABIC_GATED as gated,
} from "../../packages/contract/src";
import { readZip } from "../../apps/web/src/server/zip-store";
import { ARABIC, LANGS, Trail, appHasRoute, type Lang } from "./kit";
import { standInLogoPorts } from "./logo-ports-standin";
import { confirmLogoBrief, payAndStart, signUp, world, type World }
  from "./world";
import { wholeTurn } from
"../../packages/marketing/tests/marketing/services/intake-positioning-fixture";

const APP = new URL("../../apps/web/src/app", import.meta.url).pathname;
const SECTOR = { id: "food-drink", words: "A home bakery with custom cakes" };
const SAY: Record<Lang, string[]> = {
  en: ["We bake custom cakes.", "Warm, friendly, a little playful.",
    "Shop sign, boxes and Instagram.", "Confirmed"],
  ar: ["نخبز كعكًا مخصصًا.", "دافئ وودود ومرح قليلًا.",
    "لافتة المحل والعلب وإنستغرام.", "تم التأكيد"] };
// what both languages' files print, in the client's own words
const OWN_ARABIC = { aboutAr: "مخبز منزلي للكعك المخصص",
  servicesAr: "كعك مخصص، كب كيك", addressAr: "القوز، دبي",
  authorityAr: "دائرة الاقتصاد والسياحة بدبي",
  cardPeopleAr: "نور الحداد، المالكة" };
// the logo form's own questions, one answer each
const FLOOR = (l: Lang) => [
  { field: "contact", value: "Noor, 0500000001" },
  { field: "offer", value: l === "en" ? "Custom cakes for families in Dubai"
    : "كعك مخصص للعائلات في دبي" },
  { field: "goal", value: l === "en" ? "Win trust and look premium"
    : "كسب الثقة وإظهار الرقي" },
  { field: "whyUs", value: l === "en" ? "Baked the same morning"
    : "يُخبز في الصباح نفسه" },
  { field: "feel", value: l === "en" ? "warm, friendly, a little playful"
    : "دافئ وودود ومرح قليلًا" },
  { field: "names", value: "Demo Bakery / مخبز ديمو" },
  { field: "usages", value: l === "en" ? "Shop sign, boxes, Instagram"
    : "لافتة المحل والعلب وإنستغرام" },
  { field: "language", value: "English and Arabic" },
  ...Object.entries({ approver: "Noor approves within a day",
    files: "SVG and PNG", launch: "Sunday 3 January",
    legalName: "Demo Bakery LLC / مخبز ديمو ذ.م.م",
    publicAddress: "Al Quoz 3, Dubai", publicPhone: "+971 4 555 0182",
    publicEmail: "hello@demo-bakery-dubai.com",
    website: "https://demo-bakery-dubai.com",
    about: "A home bakery with custom cakes.",
    services: "Custom cakes, Cupcakes", stampYes: "yes",
    licenceNumber: "1234567, Dubai Department of Economy and Tourism",
    licence: "Yes, the names match",
    cardPeople: "Noor Al Haddad, Owner, +971 50 555 0101, "
      + "noor@demo-bakery-dubai.com",
    cardQr: "yes", cardSize: "yes", ...OWN_ARABIC }).map(([field, value]) =>
    ({ field, value }))];
const LIST = ["logo", "business cards", "email signature", "stamp"];

/** The logo form: the staged intake chat, its answers kept as the
 * signed intake once the client confirms (the agent's turns are
 * recorded stand-ins). */
async function logoForm(w: World, client: string, order: string, l: Lang) {
  const turns = [{ say: "What do you do?" }, { say: "Which feelings?",
    sector: SECTOR }, { say: "Where will the logo be used?" },
  { say: `We deliver: ${LIST.join(", ")}. Shall I send?`,
    floor: FLOOR(l), brief: [{ heading: "The business",
      text: "A home bakery in Dubai." }], deliverables: LIST,
    benchmarks: [], assets: { copy: false, photos: false, logo: false },
    sector: SECTOR, directionPick: "refined-wordmark", ready: true }];
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    agent: async () => wholeTurn(
      turns[Math.min(n++, turns.length - 1)] as never),
    reviewer: async () => ({ enough: true, gaps: [] }) });
  const ref = `${client}/logo-identity`;
  expect((await chat.start({ client, order, service: "logo-identity" }))
    .ok).toBe(true);
  // the client types the Arabic lines themselves, in their first answer
  const said = SAY[l].slice(0, 3).map((x, i) => (i ? x
    : [x, ...Object.values(OWN_ARABIC)].join("\n")));
  for (const x of said) {
    expect((await chat.reply(ref, x)).ok).toBe(true);
  }
  const yes = await chat.confirm(ref, SAY[l][3]!);
  expect(yes.ok, JSON.stringify(yes)).toBe(true);
  const hand = await chat.handOver(ref);
  if (!hand.ok) throw new Error(JSON.stringify(hand));
  return hand.signed;
}

/** What `unzip` lists in the kept zip of the order's delivery row. */
async function downloaded(w: World, client: string, order: string) {
  const rec = pgRecords(w.db, w.h.time.iso);
  const row = await rec.get<{ ref: string; sha256: string; name: string }>(
    "logo-delivery", `${client}/${order}`);
  if (!row) return null;
  const bytes = readZip(client, row.ref);
  if (!bytes) return null;
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ll-")),
    row.name);
  fs.writeFileSync(f, bytes);
  const read = (p: string) => execFileSync("unzip", ["-p", f, p],
    { encoding: "utf8" });
  return { row, paths: execFileSync("unzip", ["-Z1", f],
    { encoding: "utf8" }).split("\n").filter(Boolean), read };
}

const walk = (lang: Lang) => async () => {
  const t = new Trail("logo-launch", lang, "LOGO-AR");
  const story: string[] = [];
  const say = (s: string) => { story.push(`[${lang}] ${s}`); };
  process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
    os.tmpdir(), "ll-zips-"));
  const w = await world({
    logoPorts: standInLogoPorts("Demo Bakery") });
  const rec = pgRecords(w.db, w.h.time.iso);
  // 1. sign-up by e-mail code, then the logo-and-identity service
  const up = await signUp(w, "logo-identity");
  if (!up.order) t.stop("sign-up", "LOGO-01", `${up.refused?.code}: `
    + `${up.refused?.message}`);
  const { client, order, job } = up as Required<typeof up>;
  const mailed = w.s.proof.sent.at(-1)!;
  say(`sign-up code mailed to ${mailed.to ?? "the client"}; service `
    + `logo-identity chosen; order ${order.id}`);
  expect(order.service).toBe("logo-identity");
  t.did("sign-up");
  // 2. the logo form (name, sector, feelings, uses), signed
  const signed = await logoForm(w, client, order.id, lang);
  expect(signed.service).toBe("logo-identity");
  expect(signed.floor["names"]!.value).toBe(FLOOR(lang)[5]!.value);
  expect(signed.floor["feel"]!.value).toBe(FLOOR(lang)[4]!.value);
  expect(signed.floor["usages"]!.value).toBe(FLOOR(lang)[6]!.value);
  expect(signed.sector).toBe("food-drink");
  expect(signed.directionPicked).toBe("refined-wordmark");
  say(`logo form signed: name "${signed.floor["names"]!.value}", sector `
    + `${signed.sector}, feelings "${signed.floor["feel"]!.value}", uses `
    + `"${signed.floor["usages"]!.value}", direction `
    + signed.directionPicked);
  t.did("logo-form");
  // 3. the read-back brief confirmed, the signed Stripe event pays
  const before = order.grossFils;
  const unit = await payAndStart(w, t, { client, order, job });
  const kept = (await w.s.book.order(client, order.id))!;
  expect(kept.state).toBe("paid");
  // the signed intake's answers reached the order's own file
  const orderFile = await rec.get<{ intake?: Record<string, string> }>(
    "logo-order-file", `${client}/${order.id}`);
  expect(orderFile?.intake).toMatchObject({
    name: signed.floor["names"]!.value, sector: "food-drink",
    feelings: signed.floor["feel"]!.value,
    uses: signed.floor["usages"]!.value,
    direction: "refined-wordmark" });
  say(`order total before the payment ask: ${w.s.showAed(before)} on `
    + `${order.lines.length} lines (${order.lines.map((l) =>
      l.description).join("; ")})`);
  say(`paid by a signed event, ${w.s.showAed(kept.grossFils)} on `
    + `${kept.lines.length} line; the production door: ${unit}`);
  const ev = logoEvents(rec);
  const env = jobsEnv(w.h, w.wiring, "journey") as unknown as JobEnv;
  const t0 = w.clock();
  const at = (min: number) => { w.clock.set(t0 + min * 60_000);
    return w.h.time.iso(); };
  const kinds = async () => (await ev.list(client, order.id))
    .map((e) => e.kind).join(" > ");
  const step = async (label: string, min: number) => {
    const ran = await runJobs(env, client, at(min));
    say(`+${min} min ${label}: ${ran.map((r) => `${r.slot.split(":")
      .pop()}:${r.state}`).join(", ")}`);
  };
  await confirmLogoBrief(w, client, order.id);
  say("the client confirmed the logo brief");
  // 4. the concepts shown, each mailed with its page
  const work = await logoWorkOf(rec, client, order.id);
  expect(work.sets[0]!.concepts).toHaveLength(5);
  const [one, two, three] = work.sets[0]!.concepts.map((c) => c.id);
  const seen = new Set<string>();
  const read = async (why: string) => {
    for (const m of await queuedMessages(rec, client)) {
      if (seen.has(m.key)) continue;
      seen.add(m.key);
      t.line(m.key, m);
      expect(m[lang].length).toBeGreaterThan(10);
      if (m.link) expect(appHasRoute(APP, m.link), m.link).toBe(true);
      say(`client sees (${why}, ${m.kind}): "${m[lang].slice(0, 90)}"`
        + `${m.link ? ` -> ${m.link}` : ""}`);
    }
  };
  await read("after payment");
  t.did("concepts-shown");
  // 5. the pick, changeable for five minutes, then locked
  const act = (a: Parameters<typeof logoAct>[4], min: number) =>
    logoAct(env, ev, client, order.id, a, at(min));
  expect(await act({ kind: "pick", concept: one! }, 1))
    .toEqual({ ok: true });
  expect(await act({ kind: "pick", concept: two! }, 3))
    .toEqual({ ok: true });
  await step("pick window open", 4);
  expect(await act({ kind: "pick", concept: three! }, 8))
    .toMatchObject({ ok: false, code: "pick-locked" });
  say(`picked ${one}, changed to ${two} at +3; a third pick at +8 is locked`);
  t.did("pick");
  // 6. the kit made, checked, approved by the seat, shown
  await step("kit, gates, approval", 9);
  await read("kit shown");
  t.did("kit");
  // 7. one revision round on the logo
  expect(await act({ kind: "change", piece: "logo",
    text: "make the colour warmer" }, 10)).toEqual({ ok: true });
  await step("the change made, the kit rebuilt", 12);
  await read("after the change");
  expect(await kinds()).toContain("revision-made");
  t.did("revision");
  // 8. the reminder, the approval, the delivery
  const watch = allOrderWatch(w.h, { env: {} } as never)!;
  const facts = (await watch.facts(client)).find((f) =>
    f.order === order.id)!;
  expect(facts).toMatchObject({ paid: true, waiting: true,
    approved: false, roundsUsed: 1 });
  await step("reminder due after 24 hours", 12 + 25 * 60);
  expect(await act({ kind: "accept" }, 12 + 26 * 60))
    .toEqual({ ok: true });
  await step("delivery", 12 + 27 * 60);
  await read("delivered");
  const rem = (await queuedMessages(rec, client)).find((m) =>
    m.kind === "reminder")!;
  const file = (await rec.get<{ regulated: boolean }>("logo-order-file",
    `${client}/${order.id}`))!;
  say(`reminder to a client with regulated=${file.regulated}: "${rem.en}"`);
  expect(await kinds()).toMatch(/accepted > delivered$/);
  t.did("approval-delivery");
  // 9. the download: what the client's link serves, and what each file
  // is for (the README of the zip, in both languages)
  const dl = await downloaded(w, client, order.id);
  expect(dl, "the delivery link serves no file").not.toBeNull();
  const top = [...new Set(dl!.paths.map((p) => p.split("/")[0]!))];
  const readme = dl!.read("README.txt");
  for (const d of top.filter((x) => x !== "README.txt")) {
    const named = dl!.paths.includes(d) ? d : `${d}/`;
    expect(readme, `README names ${d}`).toContain(named);
  }
  expect(ARABIC.test(readme)).toBe(true);
  for (const part of ["logo/", "print/card-1-", "signature/",
    "stamp/", "letterhead/", "deck/", "template/", "guide/"]) {
    expect(dl!.paths.some((p) => p.startsWith(part)), part).toBe(true);
  }
  expect(dl!.paths.filter((p) => p.startsWith("stamp/"))).toHaveLength(4);
  say(`download: ${dl!.row.name}, ${dl!.row.sha256.slice(0, 12)}; files: `
    + dl!.paths.join(", "));
  say(`README.txt (what each is for):\n${readme}`);
  say(`events: ${await kinds()}`);
  t.did("download");
  // the Arabic of the client lines: served only once a group has a
  // passing gate record (4me). While none has, the gap is the open row
  // LOGO-AR, told in the story; once any group is gated, a line still
  // in English fails the walk.
  if (t.notes.length > 0) {
    say(`BREAK LOGO-AR ${t.notes.length} client lines read in English: `
      + `no Arabic group has a gate record (${gated.length} gated)`);
    if (gated.length > 0) t.end();
  }
  if (process.env["LOGO_LAUNCH_OUT"]) {
    fs.appendFileSync(process.env["LOGO_LAUNCH_OUT"],
      `${story.join("\n")}\n\n`);
  }
};

describe.each(LANGS)("logo launch walk (%s)", (lang: Lang) => {
  it("walks one client from sign-up to the download", walk(lang), 120_000);
});
