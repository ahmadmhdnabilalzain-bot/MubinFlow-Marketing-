// A practice client's road (LEDGER 5ca): sign-up, a social order at 0,
// the brief and the yes, no card asked, and on to its first post, on
// the production door. Stood in: the makers and the seats (4sm) and
// Zernio's network edge. GU_PROOF_FILE keeps the printed story.
import { approveScripts } from "./social-writer";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { fakeZernio } from "../../packages/connect-zernio/src";
import {
  queuedMessages, recordSocialAct, runJobs,
} from "../../packages/worker-service/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { writeSocialForm } from "../../packages/host-prod/src/social-form";
import { marketingFixture } from "../../packages/marketing/src/marketing";
import { Trail } from "./kit";
import { saidYes } from "./signed-intake";
import { openAsApp, signUp, world, type World } from "./world";
import { FORM, briefByChat } from "./social-wire";

const HOUR = 3_600_000;
const ACCOUNTS = [{ accountId: "ig1", platform: "instagram",
  username: "rivala", profileId: "prof-1", ads: false },
{ accountId: "tt1", platform: "tiktok", username: "demobakery",
  profileId: "prof-1", ads: false }];
const story: string[] = [];
const say = (s: string) => { story.push(`[practice] ${s}`); };

/** Only our own side marks a profile a sample; done here as a run of
 * ours would, before the app opens the client. */
async function markPractice(w: World, client: string) {
  const made = await w.h.ports.store.create(client, "profile",
    { ...marketingFixture("client-profile"), client, sample: true } as never);
  if (!made.ok) throw new Error(made.message);
}

it("a free practice order goes from sign-up to its first post",
  async () => {
    process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
      os.tmpdir(), "pf-zips-"));
    const fake = fakeZernio(ACCOUNTS);
    const t = new Trail("social-launch", "en", "SOC-AR");
    const w = await world({ social: true, zernio: fake.http,
      realPrices: true });
    w.clock.set(Date.parse("2026-12-20T09:00:00Z"));
    const rec = pgRecords(w.db, w.h.time.iso);
    const up = await signUp(w, "organic-social");
    if (!("order" in up) || !up.order) throw new Error("refused");
    const { client, order } = up;
    await markPractice(w, client);
    await openAsApp(w, client);
    await writeSocialForm(rec, client, order.id, { ...FORM, package: 1 });
    await briefByChat(w, client, order.id);
    await saidYes(w, client, order);
    say(`signed up, form, brief chat and yes; order ${order.id}`);
    const asked = await w.s.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    expect(asked).toMatchObject({ ok: true, url: "/ok" });
    const kept = (await w.s.book.order(client, order.id))!;
    expect(kept).toMatchObject({ state: "paid", grossFils: 0 });
    expect(kept.session).toBeUndefined();
    expect(kept.invoice).toBeUndefined();
    expect(kept.startedAt).toBeDefined();
    say(`paid at 0, no card page, no invoice, started ${kept.startedAt}`);
    await w.round();
    const run = (hours = 0) => {
      w.clock.add(hours * HOUR);
      return runJobs(jobsEnv(w.h, w.wiring, "journey"), client,
        w.h.time.iso());
    };
    const at = () => w.h.time.iso();
    await run(1);
    await approveScripts(rec, client, order.id, at(), () => run(1));
    const shown = (await queuedMessages(rec, client))
      .filter((m) => m.kind === "preview");
    expect(shown).toHaveLength(1);
    const o = (await rec.get<{ pieces: { id: string }[] }>(
      "social-order", `${client}/${order.id}`))!;
    say(`first set shown: ${o.pieces.length} pieces`);
    for (const p of o.pieces) {
      await recordSocialAct(rec, client, order.id,
        { piece: p.id, kind: "approve" }, at());
    }
    const gate = await w.wiring.schedule!.maySpend(client, order.id, "post");
    say(`spend gate for the first post: ${JSON.stringify(gate)}`);
    expect(gate.ok).toBe(true);
    await run(1);
    await run(1);
    await w.round();
    expect(fake.posts.size).toBeGreaterThan(0);
    say(`zernio holds ${fake.posts.size} scheduled posts`);
    for (let d = 0; d < 8; d++) {
      await run(24);
      await w.round();
    }
    const posts = await w.h.ports.store.list(client, "post",
      (p) => p.state === "public");
    const first = posts.ok ? posts.records : [];
    expect(first.length).toBeGreaterThan(0);
    say(`public after 8 days: ${first.length}; first due `
      + `${first.map((p) => p.record.dueAt).sort()[0]}`);
    t.did("scheduled");
    if (process.env["GU_PROOF_FILE"]) fs.appendFileSync(
      process.env["GU_PROOF_FILE"]!, `${story.join("\n")}\n`);
  }, 400_000);
