// A client of a running ads order writes "stop my ads": one row on that
// order for the account manager with their words; a manager's "done" at 0
// pauses every campaign; a pause not confirmed keeps the row and is told
// to the client; "settled" with the reason closes it. Stand-ins only.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { at, C, ORDER, own, rig, type Rig } from "./ads-kit";

type Row = { subject: string; order?: string; owner: string;
  figures: string; closedAt?: string };

async function open(r: Rig): Promise<Row[]> {
  const got = await r.e.host.ports.store.list(C, "alarm",
    (a) => !a.closedAt && a.subject.startsWith("ads-wrote "));
  if (!got.ok) throw new Error("rows not read");
  return got.records.map((x) => x.record as Row);
}

const writes = (r: Rig, id: string, message: string, when: string) =>
  r.e.host.ports.store.create(C, "support-entry", { id, client: C,
    signedIn: true, topic: "other", email: "o@demo.example", message,
    lang: "en", at: when, matter: "client-comms", seat: "account-manager",
    escalatesTo: "managing-director", forward: "no-address",
    state: "open" } as never);

/** A running order; the platform says what `seen` holds. */
async function running() {
  const r = rig();
  const platform = { down: false, seen: new Map<string, string>() };
  r.ports.writers.meta!.start = r.ports.writers.tiktok!.start = async (
    _c, _o, b) => { platform.seen.set(b.campaignId, "live"); };
  r.ports.run.status = async (_c, _o, _p, id) =>
    (platform.seen.get(id) ?? "paused") as never;
  r.ports.run.pause = async (_c, _o, _p, id) => {
    if (platform.down) throw new Error("down");
    platform.seen.set(id, "paused");
  };
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  for (let h = 0; h < 8; h++) {
    await r.tick(at(h));
    const s = await r.state();
    if (s.step === "creatives" && s.link) {
      for (const id of Object.keys(s.creatives)) await r.yes(id);
    }
    if (s.step === "money" && s.moneyAsked && !s.money) {
      await r.yesMoney(at(h));
    }
  }
  expect((await r.state()).step).toBe("running");
  return { r, platform };
}

async function answer(r: Rig, a: object) {
  const out = await marketingAnswerAlarm(r.e.host.ports.store, C,
    "talk-held", (await open(r))[0]!.subject, at(30), "account-manager",
    { kind: "action", words: "read it", ...a });
  expect(out).toEqual({ ok: true });
}

const said = async (r: Rig) => (await r.msgs()).map((m) => m.en).join(" ");
const live = (p: { seen: Map<string, string> }) =>
  [...p.seen.values()].filter((x) => x === "live").length;

describe("a client of a running ads order writes", () => {
  it("raises one row with their words, however often", async () => {
    const { r } = await running();
    await writes(r, "sp-1", "Please stop my ads", at(10));
    await r.tick(at(11));
    await r.tick(at(12));
    await writes(r, "sp-2", "I said stop", at(13));
    await r.tick(at(14));
    const rows = await open(r);
    expect(rows).toMatchObject([{ order: ORDER, owner: "account-manager",
      subject: `ads-wrote ${ORDER}` }]);
    expect(rows[0]!.figures).toContain("I said stop");
    // a later message is kept even where it ends an earlier one
    await writes(r, "sp-3", "said stop", at(15));
    await r.tick(at(16));
    expect((await open(r))[0]).toMatchObject({ words:
      "Please stop my ads\nI said stop\nsaid stop" });
  });

  it("is paused by done 0, confirmed, and then told", async () => {
    const { r, platform } = await running();
    await writes(r, "sp-1", "Please stop my ads", at(10));
    await r.tick(at(11));
    await answer(r, { reply: { do: "done", dailyAed: 0 } });
    await r.tick(at(31));
    expect(live(platform)).toBe(0);
    expect(await open(r)).toEqual([]);
    expect(await said(r)).toContain("Your ads are stopped");
  });

  it("keeps the row and tells the truth while the pause fails",
    async () => {
      const { r, platform } = await running();
      await writes(r, "sp-1", "Please stop my ads", at(10));
      await r.tick(at(11));
      platform.down = true;
      await answer(r, { reply: { do: "done", dailyAed: 0 } });
      await r.tick(at(31));
      await r.tick(at(32));
      expect(live(platform)).toBe(2);
      expect(await open(r)).toHaveLength(1);
      expect(await said(r)).toContain("could not pause");
      expect(await said(r)).not.toContain("Your ads are stopped");
      platform.down = false;
      await r.tick(at(33));
      expect(live(platform)).toBe(0);
      expect(await open(r)).toEqual([]);
      expect(await said(r)).toContain("Your ads are stopped");
    });

  it("words alone leave it open; settled closes it unchanged",
    async () => {
      const { r, platform } = await running();
      await writes(r, "sp-1", "Lovely ads, thank you", at(10));
      await r.tick(at(11));
      await answer(r, {});
      await r.tick(at(12));
      expect(await open(r)).toHaveLength(1);
      await answer(r, { settled: true, words: "Thanks: nothing to change" });
      await r.tick(at(31));
      expect(await open(r)).toEqual([]);
      expect(live(platform)).toBe(2);
      // the same words again are a new writing
      await writes(r, "sp-2", "Lovely ads, thank you", at(40));
      await r.tick(at(41));
      expect(await open(r)).toHaveLength(1);
    });

  it("before the start, done 0 means nothing starts", async () => {
    const r = rig();
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(0));
    await writes(r, "sp-1", "Stop, do not start", at(1));
    await r.tick(at(2));
    await answer(r, { reply: { do: "done", dailyAed: 0 } });
    for (let h = 31; h < 40; h++) {
      await r.tick(at(h));
      const s = await r.state();
      if (s.step === "creatives" && s.link) {
        for (const id of Object.keys(s.creatives)) await r.yes(id);
      }
      if (s.step === "money" && s.moneyAsked && !s.money) {
        await r.yesMoney(at(h));
      }
    }
    expect(r.log.filter((l) => l.startsWith("start:"))).toEqual([]);
  });
});
