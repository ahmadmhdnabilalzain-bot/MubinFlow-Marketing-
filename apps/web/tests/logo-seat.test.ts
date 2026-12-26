// Who may see and act on a logo order: the signed-in client's own, a
// logo order, and for an act the owner.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ideaPicture, logoDo, logoScreen } from
  "../src/server/logo-view";
import { logoEvents } from "@payroll/marketing-worker-service";
import { threadSay } from "../src/server/data/mine-thread";
import { openQuestionFor } from "../src/server/open-question";
import { profileFor } from "../src/server/profile-view";
import { serviceRecords } from "../src/server/social-view-node";
import { CLIENT, jobWorld } from "./job-world";

const OTHER = "other-client";
let w: Awaited<ReturnType<typeof jobWorld>>;
let order: string;

beforeAll(async () => {
  process.env["MARKETING_SERVICE_FOLDER"] = mkdtempSync(
    path.join(tmpdir(), "logo-seat-"));
  w = await jobWorld();
  const start = new Date(Date.now() + 90 * 86_400_000).toISOString()
    .slice(0, 10);
  const c = await w.w.flow.choose(CLIENT, "lean", { start, days: 30 },
    "logo-identity");
  if (!c.ok) throw new Error(c.message);
  order = c.order.id;
  const s = w.kit.ports.store;
  const rec = await s.get(CLIENT, "signup-order", order);
  if (!rec.ok) throw new Error(rec.message);
  const theirs = await s.create(OTHER, "signup-order", { ...rec.record,
    client: OTHER, id: `${OTHER}-logo` });
  if (!theirs.ok) throw new Error(theirs.message);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("the logo screen's seat", () => {
  it("opens the client's own logo order, to owner and member",
    async () => {
      expect((await logoScreen(w.owner, CLIENT, order)).ok).toBe(true);
      expect((await logoScreen(w.member, CLIENT, order)).ok).toBe(true);
    });
  it("opens no other client's order", async () => {
    for (const [client, id] of [[OTHER, `${OTHER}-logo`],
      [CLIENT, `${OTHER}-logo`]] as const) {
      expect((await logoScreen(w.owner, client, id)).ok).toBe(false);
      expect(await ideaPicture(w.owner, client, id, "c1-1"))
        .toBeUndefined();
      expect(await logoDo(w.owner, client, id, { kind: "more" }))
        .not.toBe("ok");
    }
  });
  it("opens no other service's order", async () => {
    const r = await logoScreen(w.owner, CLIENT, w.orderId);
    expect(r).toMatchObject({ ok: false, code: "not-found" });
    expect(await logoDo(w.owner, CLIENT, w.orderId,
      { kind: "feedback", text: "Warmer" })).not.toBe("ok");
  });
  it("lets no member act", async () => {
    for (const a of [{ kind: "feedback", text: "Warmer" },
      { kind: "pick", concept: "c1-1" }, { kind: "accept" }] as const) {
      expect(await logoDo(w.member, CLIENT, order, a)).toBe("owner-only");
    }
  });
});

describe("a fact asked on the thread", () => {
  it("takes the answer there, and the owner's words are kept", async () => {
    const r = serviceRecords()!;
    const events = logoEvents(r);
    await events.add(CLIENT, order, { kind: "facts-asked",
      fact: "public phone", at: new Date().toISOString() });
    expect(await openQuestionFor(w.owner, CLIENT))
      .toEqual({ job: order, ask: null });
    expect(await threadSay(w.owner, CLIENT, { chat: "facts", job: order },
      "+971 4 555 0182")).toMatchObject({ ok: true });
    expect((await events.list(CLIENT, order)).at(-1)).toMatchObject({
      kind: "facts-given", text: "+971 4 555 0182" });
    expect((await openQuestionFor(w.owner, CLIENT))?.job).not.toBe(order);
  });
});

describe("the logo brief on the thread", () => {
  it("is read there and only the owner's yes approves it", async () => {
    const events = logoEvents(serviceRecords()!);
    const at = new Date().toISOString();
    for (const e of [{ kind: "intake" }, { kind: "brief-confirmed" },
      { kind: "paid" }, { kind: "brief-written", at,
        text: "Demo Bakery bakes bread.", by: "account-manager" }] as const) {
      await events.add(CLIENT, order, e);
    }
    expect(await openQuestionFor(w.owner, CLIENT)).toEqual({ job: order,
      ask: "Demo Bakery bakes bread.", brief: true });
    const say = (text: string, who = w.owner) => threadSay(who, CLIENT,
      { chat: "facts", job: order }, text);
    expect((await say("yes", w.member)).ok).toBe(false);
    expect(await say("make it blue")).toMatchObject({ ok: false,
      code: "not-a-yes" });
    expect(await say("yes")).toMatchObject({ ok: true });
    expect((await events.list(CLIENT, order)).at(-1)).toMatchObject({
      kind: "brief-approved", said: "yes" });
    expect((await openQuestionFor(w.owner, CLIENT))?.job).not.toBe(order);
  });
});

describe("a question of the signed brief", () => {
  it("is answered on the thread and kept with its date", async () => {
    const q = await openQuestionFor(w.owner, CLIENT);
    expect(q?.ask).toBeTruthy();
    const say = (text: string) => threadSay(w.owner, CLIENT,
      { chat: "facts", job: q!.job }, text);
    expect(await say("Pay with 4111 1111 1111 1111"))
      .toMatchObject({ ok: false, code: "card" });
    // more of what we make is a new order; what we do not make is said so
    expect(await say("Can you also design a business card?"))
      .toMatchObject({ ok: false, code: "new-order" });
    expect(await say("Can you also design a menu?"))
      .toMatchObject({ ok: false, code: "not-offered" });
    expect((await openQuestionFor(w.owner, CLIENT))?.job).toBe(q!.job);
    expect(await say("We close on Mondays")).toMatchObject({ ok: true });
    expect((await openQuestionFor(w.owner, CLIENT))?.job).not.toBe(q!.job);
    const kept = (await profileFor(w.owner, CLIENT) as { value: {
      facts: { say: string; at: string }[] } }).value.facts
      .find((f) => f.say.includes("We close on Mondays"));
    expect(kept?.at).toBeTruthy();
    expect(await openQuestionFor(w.member, CLIENT)).toBeNull();
  });
});
