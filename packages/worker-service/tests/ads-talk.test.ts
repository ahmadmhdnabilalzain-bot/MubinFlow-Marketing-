import { marketingTalkRetry } from "@payroll/engine/marketing";
// The ad-reading talk: a point the reader raises goes to the writer, and
// only the reader's pass on the rewrite confirms it. Runs the real
// preview door with stand-in seats; no paid call.
import { yesSigner } from "./ads-sign-kit";
import { describe, expect, it } from "vitest";
import { GATE, preflightMaker, type PanelRead } from "../src/ads-preflight";
import { ADS_TALKS, type AdsTalks } from "../src/ads-talk";
import { adsPreviewOver } from "../src/ads-preview";
import type { AdsCreative, AdsPlan } from "../src/ads-ports";
import { queuedMessages } from "../src/client-messages";
import { C, ORDER, rig, START } from "./ads-kit";
import { passClock } from "./pass-clock-kit";
import { ALL_POINTS, pointedRead }
  from "../../../tools/lib/points-testkit.mjs";

const PLAN: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
  totalAed: 3000, startDate: "2026-12-02", platforms: [
    { platform: "meta", adAccountId: "meta-1", dailyAed: 50, days: 30,
      totalAed: 1500 }] };
const ad = (en: string): AdsCreative => ({ id: "cr-meta",
  platform: "meta", text: { en, ar: "" } });
const BAD = "The best bread, guaranteed.", GOOD = "Fresh bread in Dubai.";

/** Stops any ad that says "best" (a claim) or "stuff" (unclear);
 * rules as `ruling`. */
function reader(ruling: "clear" | "stop" = "stop", dead = () => false) {
  const asked: string[] = [];
  const read: PanelRead = async (q) => {
    asked.push(q.question);
    if (dead()) return { verdict: "failed", why: "no answer",
      costMicros: 0 };
    const stop = q.question === GATE.question ? q.material.includes("best")
      : /stuff/i.test(q.material) && q.question.startsWith("Are the");
    const verdict = q.question.startsWith("May the ad") ? ruling
      : stop ? "stop" : "clear";
    return { verdict, why: stop ? "not passed" : "plain", costMicros: 1 };
  };
  return { read, asked };
}

/** The word a side is asked for on a ruling, by the side's role. */
const receiptOf = (q: Parameters<PanelRead>[0], side: string) =>
  q.question.startsWith("The manager has ruled") && q.role.startsWith(side);

const FORM = async () => ({ goal: "more walk-ins" });

function door(versions: string[], read: PanelRead) {
  const r = rig();
  const notes: string[] = [], olds: string[] = [];
  const clock = passClock(START);
  const preview = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
    async (_c, _o, _p, change) => {
      if (change) {
        notes.push(`${change.from}: ${change.note}`);
        olds.push(change.old.text.en);
      }
      return [ad(versions[Math.min(notes.length, versions.length - 1)]!)];
    }, pointedRead(read), yesSigner, FORM, clock.now), clock.now);
  preview.show = clock.pass(preview.show.bind(preview));
  const talks = async () => (await r.records.get<AdsTalks>(ADS_TALKS,
    `${C}/${ORDER}/${PLAN.id}`))?.talks ?? [];
  /** A person's "try again", put on the record. */
  const retry = async () => {
    const key = `${C}/${ORDER}/${PLAN.id}`;
    const was = (await r.records.get<AdsTalks>(ADS_TALKS, key))!;
    await r.records.put(ADS_TALKS, key, { ...was,
      talks: was.talks.map((t) => marketingTalkRetry(t, clock.now())) });
  };
  return { r, notes, olds, preview, talks, retry };
}
const turns = (t: AdsTalks["talks"][number], kind: string) =>
  t.turns!.filter((x) => x.kind === kind);

describe("the reader's point is told to the writer and confirmed", () => {
  it("shows the rewrite only after the reader passes it", async () => {
    const d = door([BAD, GOOD], reader().read);
    const shown = await d.preview.show(C, ORDER, PLAN);
    expect(shown.creatives[0]!.text.en).toBe(GOOD);
    expect(d.notes).toEqual(["reader: claims: not passed"]);
    const [t] = await d.talks();
    expect(t!.state).toBe("confirmed");
    expect(turns(t!, "confirm").map((x) => x.by))
      .toEqual(["quality-reviewer"]);
  });
  it("opens no talk on an ad the reader passes", async () => {
    const d = door([GOOD], reader().read);
    await d.preview.show(C, ORDER, PLAN);
    expect(d.notes).toEqual([]);
    expect(await d.talks()).toEqual([]);
  });
  it("shows nothing while the talk is not confirmed, then takes it up",
    async () => {
      let down = false, gone = false;
      const d = door([BAD, GOOD], reader("stop", () => down).read);
      const first = d.r.records.put.bind(d.r.records);
      // the reader goes away once the writer has answered
      d.r.records.put = async (k, key, v) => {
        await first(k, key, v);
        if (k === ADS_TALKS && d.notes.length === 1 && !gone) {
          down = gone = true;
        }
      };
      await expect(d.preview.show(C, ORDER, PLAN)).rejects
        .toThrow("not confirmed");
      expect((await d.talks())[0]!.state).toBe("answered");
      expect(await queuedMessages(d.r.records, C)).toEqual([]);
      down = false;
      const shown = await d.preview.show(C, ORDER, PLAN);
      expect(shown.creatives[0]!.text.en).toBe(GOOD);
      expect(d.notes).toHaveLength(1);
      expect((await d.talks())[0]!.state).toBe("confirmed");
    });
  it("goes up after three rewrites; both act on the ruling", async () => {
    const d = door([BAD], reader("stop").read);
    await d.preview.show(C, ORDER, PLAN);
    const [t] = await d.talks();
    expect(turns(t!, "again")).toHaveLength(3);
    expect(turns(t!, "ruling").map((x) => x.by))
      .toEqual(["managing-director"]);
    expect(turns(t!, "confirm").map((x) => x.by).sort())
      .toEqual(["copywriter", "quality-reviewer"]);
    expect(t!.state).toBe("confirmed");
    expect(d.notes).toHaveLength(4);
    // the writer gets the ruling whole and the ad it was ruled on
    expect(d.notes.at(-1)).toBe("reader: the manager ruled: plain");
    expect(d.olds.at(-1)).toBe(BAD);
  });
  it("lets the ruling hold an ad but never lift the claims gate", async () => {
    for (const [text, ruling, held] of [["Stuff in Dubai.", "stop", true],
      ["Stuff in Dubai.", "clear", false], [BAD, "clear", true]] as const) {
      const d = door([text], reader(ruling).read);
      await d.preview.show(C, ORDER, PLAN);
      const advice = await d.r.records.get<{ creatives: { held: boolean }[] }>(
        "ads-preflight", `${C}/${ORDER}/${PLAN.id}`);
      expect(advice!.creatives[0]!.held).toBe(held);
    }
  });
});

describe("the ad talk closes only on the reader's own words", () => {
  /** Stops "best"; passes the rest, with no why `empty` times over. */
  const mute = (empty: number) => {
    const base = reader().read;
    let left = empty;
    const read: PanelRead = async (q) => {
      const r = await base(q);
      if (q.material.includes("best") || left <= 0) return r;
      left -= 1;
      return { ...r, why: "" };
    };
    return read;
  };
  it("reads again when a pass comes with no words", async () => {
    const d = door([BAD, GOOD], mute(4));
    // one asking a pass: the words come at a later one
    for (let n = 0; n < 4; n += 1) {
      await d.preview.show(C, ORDER, PLAN).catch(() => undefined);
    }
    const [t] = await d.talks();
    expect(turns(t!, "confirm")[0]!.text).toContain("plain");
  });
  it("stays unconfirmed when the words never come", async () => {
    const d = door([BAD, GOOD], mute(99));
    await expect(d.preview.show(C, ORDER, PLAN))
      .rejects.toThrow(/no words of its own/);
    const [t] = await d.talks();
    expect(t!.state).toBe("answered");
  });
});

describe("the manager's ruling on an ad", () => {
  it("files the manager's own sentence, and still holds", async () => {
    const d = door(["Stuff in Dubai."], reader("stop").read);
    await d.preview.show(C, ORDER, PLAN);
    const [t] = await d.talks();
    expect(turns(t!, "ruling")[0]!.text).toBe("plain");
  });
});

describe("the reader's receipt of a ruling on an ad", () => {
  /** Answers the receipt question with `answer` while `on`. */
  const receipt = (answer: "stop" | "failed", on: () => boolean) => {
    const base = reader("clear");
    const read: PanelRead = async (q) => {
      const r = await base.read(q);
      return receiptOf(q, "You read") && on()
        ? { ...r, verdict: answer, why: "I do not accept it." } : r;
    };
    return read;
  };
  it("closes nothing on silence; only a try again restarts", async () => {
    let on = true;
    const d = door(["Stuff in Dubai."], receipt("failed", () => on));
    const run = () => d.preview.show(C, ORDER, PLAN);
    await expect(run()).rejects.toThrow(/not confirmed/);
    expect(turns((await d.talks())[0]!, "confirm").map((x) => x.by))
      .toEqual(["copywriter"]);
    const written = d.notes.length;
    // one asking a pass: at 0, 10 and 60 minutes
    await expect(run()).rejects.toThrow();
    await expect(run()).rejects.toThrow();
    on = false;
    await expect(run()).rejects.toThrow(/gave no words when asked/);
    await d.retry();
    await run();
    const [t] = await d.talks();
    expect(t!.state).toBe("confirmed");
    expect(d.notes).toHaveLength(written);
    expect(turns(t!, "ruling")).toHaveLength(1);
  });
  it("never asks the reader again on a ruling it refused", async () => {
    let on = true;
    const d = door(["Stuff in Dubai."], receipt("stop", () => on));
    const run = () => d.preview.show(C, ORDER, PLAN);
    // asked at 0, 10 and 60 minutes; no asking is left before six hours
    for (let n = 0; n < 3; n += 1) {
      await expect(run()).rejects.toThrow(/not confirmed/);
    }
    const [held] = await d.talks();
    // the same question, once answered, rests: two rulings, one row
    expect(turns(held!, "ruling")).toHaveLength(2);
    const alarms = await d.r.e.host.ports.store.list(C, "alarm");
    expect(alarms.ok && alarms.records.map((x) => x.record.kind))
      .toEqual(["talk-held"]);
    on = false;
    await expect(run()).rejects.toThrow(/not confirmed/);
    expect((await d.talks())[0]).toEqual(held);
  });
});

describe("no turn of the ad talk is written by code", () => {
  it("files the reader's words; the labelled point is an event", async () => {
    const d = door([BAD, GOOD], reader().read);
    await d.preview.show(C, ORDER, PLAN);
    const [t] = await d.talks();
    expect(turns(t!, "ask").map((x) => x.text)).toEqual(["not passed"]);
    expect(turns(t!, "event").map((x) => x.text))
      .toContain("claims: not passed");
  });
  it("files a rewrite as an event, never as the writer's speech",
    async () => {
      const d = door([BAD, GOOD], reader().read);
      await d.preview.show(C, ORDER, PLAN);
      const [t] = await d.talks();
      expect(turns(t!, "answer")).toEqual([]);
      expect(turns(t!, "event").map((x) => x.text))
        .toContain(`the ad was rewritten: ${GOOD}`);
    });
  /** A writer that says no to the first `noes` rulings; `asked` counts
   * every seat call. */
  const refusing = (noes: number) => {
    const seen = { asked: 0, rulings: 0 };
    const base = reader("clear").read;
    const read: PanelRead = async (q) => {
      seen.asked += 1;
      const r = await base(q);
      if (q.question.startsWith("May the ad")) seen.rulings += 1;
      return receiptOf(q, "You write") && seen.rulings <= noes
        ? { ...r, verdict: "stop", why: "I will not." } : r;
    };
    return { seen, d: door(["Stuff in Dubai."], read) };
  };
  it("has the manager answer the writer's no, then asks again",
    async () => {
      const { d, seen } = refusing(1);
      await d.preview.show(C, ORDER, PLAN);
      const [t] = await d.talks();
      expect(seen.rulings).toBe(2);
      expect(t!.state).toBe("confirmed");
      expect(turns(t!, "again").filter((x) => x.by === "copywriter"))
        .toHaveLength(1);
    });
  it("rests on the same question; ten runs on call no seat", async () => {
    const { d, seen } = refusing(99);
    const run = () => d.preview.show(C, ORDER, PLAN);
    // the no is answered at the first pass, the new ruling asked on next
    await expect(run()).rejects.toThrow(/not confirmed/);
    await expect(run()).rejects.toThrow(/not confirmed/);
    await expect(run()).rejects.toThrow(/not confirmed/);
    expect(seen.rulings).toBe(2);
    const spent = seen.asked;
    for (let n = 0; n < 10; n += 1) {
      await expect(run()).rejects.toThrow(/not confirmed/);
    }
    expect(seen.asked).toBe(spent);
  });
});

describe("a silent seat on the ad's talk", () => {
  /** `mute` says which question gets no words; `asked` counts them. */
  const silent = (mute: (q: Parameters<PanelRead>[0]) => boolean) => {
    const seen = { asked: 0 };
    const base = reader("clear").read;
    const read: PanelRead = async (q) => {
      const r = await base(q);
      if (!mute(q)) return r;
      seen.asked += 1;
      return { ...r, why: " " };
    };
    return { seen, read };
  };
  for (const [seat, mute] of [
    ["writer", (q: Parameters<PanelRead>[0]) => receiptOf(q, "You write")],
    ["manager", (q: Parameters<PanelRead>[0]) =>
      q.question.startsWith("May the ad")]] as const) {
    it(`asks a silent ${seat} three times over ten runs`, async () => {
      const { read, seen } = silent(mute);
      // a reader that is never content takes the talk to the manager
      const stubborn = door(["Stuff in Dubai."], read);
      for (let n = 0; n < 10; n += 1) {
        await expect(stubborn.preview.show(C, ORDER, PLAN)).rejects
          .toThrow();
      }
      expect(seen.asked).toBe(3);
      // the account manager is told of the hold, once
      const l = await stubborn.r.e.host.ports.store.list(C, "alarm");
      expect(l.ok && l.records.map((x) => [x.record.kind, x.record.owner]))
        .toEqual([["talk-held", "account-manager"]]);
    });
  }
});

describe("the manager who rules on an ad", () => {
  it("is shown the signed brief, the client's words and the ad", async () => {
    const seen: string[] = [];
    const inner = reader("clear").read;
    const d = door([BAD], async (q) => {
      if (q.question.startsWith("May the ad")) seen.push(q.material);
      return inner(q);
    });
    await d.preview.show(C, ORDER, PLAN).catch(() => undefined);
    expect(seen.length).toBeGreaterThan(0);
    for (const part of ["sell more bread", "keep it warm, please", BAD,
      "goal: more walk-ins",
      "The signed brief"]) {
      expect(seen[0]).toContain(part);
    }
  });
});

describe("the manager's \"stands\" after \"does not stand\"", () => {
  it("is put back to the manager before the ad is shown", async () => {
    let rulings = 0, noes = 0;
    const base = reader("stop").read;
    const read: PanelRead = async (q) => {
      if (q.question.startsWith("May the ad")) {
        return { verdict: (rulings += 1) > 1 ? "clear" : "stop",
          why: rulings > 1 ? "It stands." : "Cut it.", costMicros: 1 };
      }
      if (q.question.startsWith("The manager has ruled")
        && (noes += 1) === 1) {
        return { verdict: "stop", why: "Cut what?", costMicros: 1 };
      }
      return base(q);
    };
    const asked: string[] = [];
    const r = rig();
    const preview = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
      async () => [ad(BAD)], pointedRead(read), yesSigner, FORM,
      () => START, async (_role, q, material) => {
        asked.push(`${q}\n${material}`);
        return { takeBack: false, words: "Cut the claim.", points: ALL_POINTS };
      }), () => START);
    await preview.show(C, ORDER, PLAN);
    expect(asked).toHaveLength(1);
    // a take-back is a ruling: the whole case goes with it (5dp)
    expect(asked[0]).toContain("sell more bread");
    expect(asked[0]).toContain("keep it warm");
    const t = (await r.records.get<AdsTalks>(ADS_TALKS,
      `${C}/${ORDER}/${PLAN.id}`))!.talks[0]!;
    expect(t).toMatchObject({ stands: false, state: "confirmed" });
  });
});

describe("a hard rule under a take-back", () => {
  it("holds the ad even where the manager takes the ruling back",
    async () => {
      let rulings = 0, noes = 0;
      const base = reader("stop").read;
      const read: PanelRead = async (q) => {
        if (q.question.startsWith("May the ad")) {
          return { verdict: (rulings += 1) > 1 ? "clear" : "stop",
            why: rulings > 1 ? "It stands." : "Cut it.", costMicros: 1 };
        }
        if (q.question.startsWith("The manager has ruled")
          && (noes += 1) === 1) {
          return { verdict: "stop", why: "Cut what?", costMicros: 1 };
        }
        return base(q);
      };
      const r = rig();
      const preview = adsPreviewOver(r.e as never, preflightMaker(
        r.e as never, async () => [ad(BAD)], pointedRead(read), yesSigner,
        FORM, () => START,
        async () => (
          { takeBack: true, words: "Show it.", points: ALL_POINTS })),
        () => START);
      await preview.show(C, ORDER, PLAN);
      const advice = await r.records.get<{
        creatives: { held: boolean }[] }>("ads-preflight",
        `${C}/${ORDER}/${PLAN.id}`);
      expect(advice!.creatives[0]!.held).toBe(true);
    });
});
