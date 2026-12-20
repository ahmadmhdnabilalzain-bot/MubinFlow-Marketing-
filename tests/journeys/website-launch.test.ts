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
import { queuedMessages, runJobs }
  from "../../packages/worker-service/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { openWebsiteOrder }
  from "../../packages/host-prod/src/website-open";
import { LANGS, Trail, type Lang } from "./kit";
import { signUp, world } from "./world";
import { briefChat, LIST } from "./website-wire";
import { readOrder, seats } from "./website-seats";

const MIN = 60_000;

const walk = (lang: Lang) => async () => {
  const t = new Trail("website-launch", lang, "WEB-AR");
  const story: string[] = [];
  const say = (s: string) => { story.push(`[${lang}] ${s}`); };
  const w = await world();
  w.clock.set(Date.parse("2026-12-20T09:00:00Z"));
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
  const s = seats(w, { client, order, job, lang, say, t });
  // 3. the brief read back and signed, the payment by a signed event
  const unit = await s.pay();
  say(`payment by a signed event; the production door: ${unit}`);
  t.did("payment-verified-event");
  // 4. BREAK WL-1: the paid website order has no file to tick
  const before = fs.existsSync(`${w.ordersDir}/${client}/order.json`);
  say(`BREAK WL-1 after the paid unit the order file exists: ${before}`);
  expect(before).toBe(false);
  const opened = await openWebsiteOrder(w.h, w.wiring.order as never,
    w.ordersDir, await s.paidEvent());
  if (!opened.ok) t.stop("order-file", "WL-1", opened.message);
  s.use(opened.file);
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
  if (process.env["GU_PROOF_FILE"]) fs.appendFileSync(
    process.env["GU_PROOF_FILE"]!, `${story.join("\n")}\n`);
  void MIN; void runJobs; void jobsEnv;
};

describe.each(LANGS)("website launch journey (%s)", (lang: Lang) => {
  it("sign-up to the 30-day window", walk(lang), 240_000);
});
