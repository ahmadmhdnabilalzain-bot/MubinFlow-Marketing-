// Share D of the talk rule: the floor guidelines and the team queue. A
// talk ends only on the opener's own confirmation; until then the set is
// not written and the order is not delivered.
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MarketingConsult, MarketingFloorGuidelines, marketingSeatsAbove,
} from "@payroll/contract";
import type { MarketingTalk } from "@payroll/engine/marketing";
import {
  marketingFloorGuidelines, marketingMemoryStore, marketingTalkHold,
  marketingTeamTalkId, marketingTeamTalkOpen, marketingTeamTalkRun,
  MarketingTeamActFailed, type MarketingTeamSeats,
} from "../../../src/marketing";
import {
  checkerOn, floorRoot, goodDraft, onceRefusing, rulerOn, studyOf,
  verdicts, writerOn,
} from "../floor-guide-kit";

const NOW = () => "2026-12-25T08:00:00Z";
const written = (root: string) =>
  existsSync(path.join(root, "org/floor-guidelines.json"));
const kinds = (t: MarketingTalk) => t.turns!.map((x) => `${x.by}:${x.kind}`);
const draftOf = (root: string) =>
  JSON.stringify(goodDraft(studyOf(root).sites));
const VAGUE = "vague: it names no number a gate can read";

describe("floor-guide: the checker ends its own refusal", () => {
  it("writes nothing while its refusal is open, and names the talk",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      let checks = 0;
      const out = await marketingFloorGuidelines({ root, now: NOW,
        writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn((_, k) => (checks += 1) > 1
          ? new Error("relay down") : verdicts(k.prompt,
            { "general-speed": VAGUE })) });
      expect(out.status).toBe("held");
      expect(written(root)).toBe(false);
      if (out.status !== "held") return;
      expect(out.why).toContain("talks still open: general-speed (");
      expect(out.why).toContain("web-developer with creative-director");
      expect(out.talks[0]!.state).not.toBe("confirmed");
    });
  it("ends on the checker's verdict on the revision, by no one else",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const out = await marketingFloorGuidelines({ root, now: NOW,
        writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn(onceRefusing({ "general-speed": VAGUE })) });
      expect(out.status).toBe("accepted");
      expect(written(root)).toBe(true);
      expect(kinds(out.talks[0]!)).toEqual(["web-developer:ask",
        "creative-director:answer", "web-developer:confirm"]);
    });
  it("takes the third refusal up, and both seats have the ruling",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const ruler = rulerOn();
      const out = await marketingFloorGuidelines({ root, now: NOW, ruler,
        writer: writerOn(() => d),
        checker: checkerOn((_, k) => verdicts(k.prompt,
          { "general-speed": VAGUE })) });
      expect(out.status).toBe("accepted");
      expect(ruler.calls).toHaveLength(1);
      expect(kinds(out.talks[0]!).slice(-3)).toEqual([
        "managing-director:ruling", "web-developer:confirm",
        "creative-director:confirm"]);
    });
  it("holds a run whose seat will not confirm the ruling", async () => {
    const root = floorRoot();
    const d = draftOf(root);
    const w = writerOn(() => d);
    const ask = w.ask.bind(w);
    w.ask = async (a) => a.prompt.startsWith("RULINGS:")
      ? { text: "{}", costUsd: 0 } : ask(a);
    const out = await marketingFloorGuidelines({ root, now: NOW,
      writer: w, ruler: rulerOn(),
      checker: checkerOn((_, k) => verdicts(k.prompt,
        { "general-speed": VAGUE })) });
    expect(out.status).toBe("held");
    expect(written(root)).toBe(false);
  });
  it("is taken up again from the kept answers after a lost call",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const parts = mkdtempSync(path.join(tmpdir(), "floor-talks-"));
      const c = onceRefusing({ "general-speed": VAGUE });
      let n = 0;
      let down = true;
      const run = () => marketingFloorGuidelines({ root, now: NOW,
        partsDir: parts, writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn((k, q) => down && (n += 1) > 1
          ? new Error("relay down") : c(k, q)) });
      expect((await run()).status).toBe("held");
      const kept = JSON.parse(readFileSync(path.join(parts, "talks.json"),
        "utf8")) as MarketingTalk[];
      expect(kept.map((t) => t.id)).toEqual(["general-speed"]);
      down = false;
      const again = await run();
      expect(again.status).toBe("accepted");
      expect(again.talks[0]!.state).toBe("confirmed");
    });
});

const CLIENT = "cafe";
const open = (store: ReturnType<typeof marketingMemoryStore>) =>
  marketingTeamTalkOpen(store, { client: CLIENT, key: "cafe/launch/J1",
    filed: NOW(), raiser: "operations-manager",
    decider: "account-manager", matter: "launch-stuck: it failed",
    decision: "the launch is tried again: the record shows it",
    now: NOW() });
const ID = marketingTeamTalkId(CLIENT, "cafe/launch/J1", NOW());
const talk = async (s: ReturnType<typeof marketingMemoryStore>) => {
  const t = await s.get(CLIENT, "consult", ID);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};
/** Seats that say `settled`, and note who was asked for what. */
const seats = (settled: boolean | null, asked: string[] = []):
  MarketingTeamSeats => ({
  async decide(_t, seat) { asked.push(`decide:${seat}`); return "again"; },
  async confirm(_t, seat) {
    asked.push(`confirm:${seat}`);
    return settled === null ? null : { settled, words: "as I see it" };
  } });
const run = (s: ReturnType<typeof marketingMemoryStore>,
  t: MarketingTeamSeats) => marketingTeamTalkRun(s, CLIENT, t, NOW());

describe("team-queue: the raiser confirms the decision", () => {
  it("holds delivery until the raiser's own confirmation", async () => {
    const s = marketingMemoryStore();
    expect(await open(s)).toBe(true);
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    const asked: string[] = [];
    await run(s, seats(true, asked));
    expect(asked).toEqual(["confirm:operations-manager"]);
    expect(kinds(await talk(s))).toEqual(["operations-manager:ask",
      "account-manager:answer", "operations-manager:confirm"]);
    expect(await marketingTalkHold(s, CLIENT)).toBeNull();
  });
  it("asks the decider again, and takes the third round up", async () => {
    const s = marketingMemoryStore();
    await open(s);
    const asked: string[] = [];
    let ruled = false;
    await run(s, { ...seats(false, asked),
      async decide(t, seat) {
        asked.push(`decide:${seat}`);
        ruled ||= t.ruler !== undefined;
        return "again";
      } });
    const t = await talk(s);
    expect(ruled).toBe(true);
    expect(t.ruler).toBe("managing-director");
    expect(t.state).toBe("confirmed");
    // after the ruling the raiser's "not settled" no longer reopens it
    expect(kinds(t).slice(-3)).toEqual(["managing-director:ruling",
      "operations-manager:confirm", "account-manager:confirm"]);
    expect(asked.filter((a) => a === "decide:account-manager"))
      .toHaveLength(2);
  });
  it("is taken up again when the seat gave nothing", async () => {
    const s = marketingMemoryStore();
    await open(s);
    await run(s, seats(null));
    expect((await talk(s)).state).toBe("answered");
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    await run(s, seats(true));
    expect((await talk(s)).state).toBe("confirmed");
  });
  it("opens one talk for one filing, whatever the turn", async () => {
    const s = marketingMemoryStore();
    await open(s);
    await run(s, seats(true));
    await open(s);
    expect((await talk(s)).state).toBe("confirmed");
  });
});

/** Seats where `dead` cannot be asked at all; the rest say `settled`. */
const without = (dead: string, settled: boolean, asked: string[] = []):
  MarketingTeamSeats => {
  const call = (act: string, seat: string) => {
    asked.push(`${act}:${seat}`);
    if (seat === dead) throw new Error(`no seat for ${seat}`);
  };
  return {
    async decide(_t, seat) { call("decide", seat); return "again"; },
    async confirm(_t, seat) {
      call("confirm", seat);
      return { settled, words: "as I see it" };
    } };
};

describe("team-queue: a seat that cannot be asked", () => {
  const RAISER = "operations-manager";

  it("is asked again, then the manager above it decides", async () => {
    const s = marketingMemoryStore();
    await open(s);
    const asked: string[] = [];
    await run(s, without(RAISER, true, asked));
    await run(s, without(RAISER, true, asked));
    expect((await talk(s)).state).toBe("answered");
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    await run(s, without(RAISER, true, asked));
    const t = await talk(s);
    const above = marketingSeatsAbove(RAISER)[0]!;
    expect(t.state).toBe("confirmed");
    expect(t.unable).toEqual([RAISER]);
    expect(asked).toContain(`decide:${above}`);
    expect(kinds(t)).toContain(`${above}:ruling`);
    // nothing is written in the name of the seat that could not speak
    expect(kinds(t).filter((k) => k.startsWith(`${RAISER}:`)))
      .toEqual([`${RAISER}:ask`]);
    expect(await marketingTalkHold(s, CLIENT)).toBeNull();
    expect(MarketingConsult.safeParse(t).success).toBe(true);
  });
  it("lets the other side confirm with its own seat", async () => {
    const s = marketingMemoryStore();
    await open(s);
    const asked: string[] = [];
    const dead = "account-manager";
    for (let n = 0; n < 3; n += 1) {
      await run(s, without(dead, false, asked));
    }
    const t = await talk(s);
    expect(t.state).toBe("confirmed");
    expect(t.ruler).toBe(marketingSeatsAbove(dead)[0]);
    expect(kinds(t).slice(-1)).toEqual([`${RAISER}:confirm`]);
    expect(kinds(t).filter((k) => k === `${dead}:confirm`)).toEqual([]);
  });
  it("does not stop the client's other talks", async () => {
    const s = marketingMemoryStore();
    await open(s);
    await marketingTeamTalkOpen(s, { client: CLIENT, key: "cafe/two",
      filed: NOW(), raiser: "copywriter", decider: "account-manager",
      matter: "comment-unread: nobody could read it", decision: "held: x",
      now: NOW() });
    await run(s, without(RAISER, true));
    const two = await s.get(CLIENT, "consult",
      marketingTeamTalkId(CLIENT, "cafe/two", NOW()));
    expect(two.ok && two.record.state).toBe("confirmed");
  });
  it("does not blame the seat when its decision could not be done",
    async () => {
      const s = marketingMemoryStore();
      await open(s);
      const seats: MarketingTeamSeats = {
        async decide() {
          throw new MarketingTeamActFailed("the message was not sent");
        },
        async confirm() {
          return { settled: false, words: "still open" };
        } };
      for (let n = 0; n < 4; n += 1) await run(s, seats);
      const t = await talk(s);
      expect([t.state, t.ruler, t.unable, t.missed])
        .toEqual(["open", undefined, undefined, undefined]);
    });
  it("stays open at the top, where nobody is above", async () => {
    const s = marketingMemoryStore();
    await marketingTeamTalkOpen(s, { client: CLIENT, key: "cafe/launch/J1",
      filed: NOW(), raiser: "managing-director", decider: "account-manager",
      matter: "launch-stuck: it failed", decision: "held: x", now: NOW() });
    for (let n = 0; n < 4; n += 1) {
      await run(s, without("managing-director", true));
    }
    expect((await talk(s)).state).toBe("answered");
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
  });
});
