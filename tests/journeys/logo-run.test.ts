// The live scenario of the logo order machine (LEDGER 4kg): one order,
// sign-up to the zip, through the real host wiring, the real queue and
// the real machine, on the one stand-in outside (Stripe's HTTP) and the
// stand-in makers of the pause (4tr, 4ts). Set LOGO_RUN_OUT to a file
// to keep the transcript. No picture, no model call: USD 0.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { allOrderWatch } from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import {
  logoAct, logoEvents, logoWorkOf, runJobs, type JobEnv,
} from "../../packages/worker-service/src";
import { queuedMessages }
  from "../../packages/worker-service/src/client-messages";
import { Trail } from "./kit";
import { confirmLogoBrief, payAndStart, signUp, world }
  from "./world";

it("runs one logo order from sign-up to the zip", async () => {
  process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
    os.tmpdir(), "lr-zips-"));
  const out: string[] = [];
  const say = (s: string) => out.push(s);
  const w = await world();
  const t = new Trail("logo", "en", "LOGO-AR");
  const up = await signUp(w, "logo-identity");
  if (!up.order) throw new Error("no order");
  const { client } = up, order = up.order.id;
  say(`signed up: service logo-identity, order ${order}`);
  say(`unit after the verified payment: ${await payAndStart(w, t,
    up as Required<typeof up>)}`);
  await confirmLogoBrief(w, client, order);
  say("the client confirmed the logo brief");
  const records = pgRecords(w.h.db, w.h.time.iso);
  const ev = logoEvents(records);
  const env = jobsEnv(w.h, w.wiring, "live") as unknown as JobEnv;
  const t0 = w.clock();
  const at = (min: number) => { w.clock.set(t0 + min * 60_000);
    return w.h.time.iso(); };
  const kinds = async () => (await ev.list(client, order))
    .map((e) => e.kind).join(" > ");
  const step = async (label: string, min: number) => {
    const ran = await runJobs(env, client, at(min));
    say(`[+${min} min] ${label}: ${ran.map((r) => `${r.slot.split(":")
      .pop()}:${r.state}`).join(", ") || "nothing due"}`);
    say(`  events: ${await kinds()}`);
  };
  say(`[+0 min] after payment: events: ${await kinds()}`);
  const work = await logoWorkOf(records, client, order);
  say(`  concepts: ${work.sets.flatMap((s) => s.concepts.map((c) =>
    c.id)).join(", ")} (each labelled: ${work.sets[0]!.concepts[0]!.note})`);
  say(`pick c1-1: ${JSON.stringify(await logoAct(env, ev, client, order,
    { kind: "pick", concept: "c1-1" }, at(1)))}`);
  say(`change pick to c1-2 at +3: ${JSON.stringify(await logoAct(env, ev,
    client, order, { kind: "pick", concept: "c1-2" }, at(3)))}`);
  await step("pick window still open", 4);
  say(`pick c1-3 at +8 (locked): ${JSON.stringify(await logoAct(env, ev,
    client, order, { kind: "pick", concept: "c1-3" }, at(8)))}`);
  await step("kit, gates, approval (stand-in seat: ready to judge)", 9);
  say(`change asked on the logo: ${JSON.stringify(await logoAct(env, ev,
    client, order, { kind: "change", piece: "logo",
      text: "make the colour warmer" }, at(10)))}`);
  say(`second change on the logo: ${JSON.stringify(await logoAct(env, ev,
    client, order, { kind: "change", piece: "logo",
      text: "make the font bigger" }, at(11)))}`);
  await step("the change is made, the kit rebuilt", 12);
  const watch = allOrderWatch(w.h, { env: {} } as never)!;
  say(`scheduler facts: ${JSON.stringify((await watch.facts(client))
    .map((f) => ({ order: f.order, paid: f.paid, waiting: f.waiting,
      approved: f.approved, roundsUsed: f.roundsUsed })))}`);
  await step("reminder due after 24 hours", 12 + 25 * 60);
  say(`accept: ${JSON.stringify(await logoAct(env, ev, client, order,
    { kind: "accept" }, at(12 + 26 * 60)))}`);
  await step("delivery", 12 + 27 * 60);
  const z = (await logoWorkOf(records, client, order)).zip!;
  say(`zip ${z.name}, ${z.bytes} bytes, sha256 ${z.sha256}`);
  say(`  files: ${z.paths.join(", ")}`);
  for (const m of await queuedMessages(records, client)) {
    say(`mail [${m.kind}] ${m.key}${m.link ? ` -> ${m.link}` : ""}: ${m.en}`);
  }
  say(`events: ${await kinds()}`);
  say("cost: USD 0 (no model call, no picture)");
  if (process.env["LOGO_RUN_OUT"]) {
    fs.writeFileSync(process.env["LOGO_RUN_OUT"], `${out.join("\n")}\n`);
  }
  expect(await kinds()).toMatch(/delivered$/);
  expect(z.paths.some((p) => p.startsWith("stamp/"))).toBe(true);
}, 60_000);
