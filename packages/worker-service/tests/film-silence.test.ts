// Silence approves only what our team has let go (LEDGER 4ry): a film
// nobody watched is left out of it and of every "all" or "complete" line,
// with one item for the team, until a person has looked.
import { marketingAnswerOrderFilm, marketingMemoryHost }
  from "@payroll/marketing/marketing";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { PieceState, SocialPiece } from "../src/social-order-types";
import { orderNet } from "../src/order-net";
import { booked, C, type Extra } from "./booked-kit";
import { piece } from "./social-order-kit";

// the bytes the scheduler reads for every file of the order
const SHA = createHash("sha256").update(new Uint8Array(8).fill(3))
  .digest("hex");
const COMPLETE = /\/(delivery|done)$/;

type Look = { day: number; verdict: "goes-on" | "not-good" };

async function run(look?: Look, yesOn?: number, changeOn?: number,
  net = false) {
  const host = marketingMemoryHost({ start: "2026-12-21T08:00:00.000Z" });
  let looked = false;
  let e: any, books: any;
  let changed = false;
  const after = async (r: Parameters<NonNullable<Extra["after"]>>[0]) => {
    if (net) await orderNet(r.e, C, r.now());
  };
  const t = await booked(false, 1e9, { books: (p) => { books = p; }, after,
    setup:
    (s) => {
    s.facts.perPeriod = { static: 2, motion: 1 };
    const set = [1, 2, 3].map((i) => ({ ...piece(`p${i}`), ...(i === 2
      ? { kind: "reel", form: "motion", script: { en: "a", ar: "ب" } }
      : {}) }) as SocialPiece);
    s.ports.makePlan = async () => ({ ok: true, pieces: set });
    s.ports.makeVideo = async () => ({ ...set[1]!, files: ["p2.mp4"],
      film: { file: "p2.mp4", frames: 90, uses: ["motion"] } }) as never;
    s.ports.fileSha = async () => SHA;
  }, each: async (r, day) => {
    if (!e) {
      e = r.e;
      const st = host.ports.store;
      Object.assign(e.host.ports.store, { get: st.get.bind(st),
        list: st.list.bind(st), create: st.create.bind(st),
        replace: st.replace.bind(st) });
    }
    if (yesOn !== undefined && day === yesOn) {
      r.s.acts.push({ id: "yes", piece: "p2", kind: "approve",
        at: r.now() } as never);
    }
    if (day === changeOn && !changed) {
      changed = true;
      r.s.acts.push({ id: "ch", piece: "p2", kind: "comment",
        text: "warmer light", at: r.now() } as never);
    }
    if (!look || looked || day < look.day) return;
    looked = true;
    // one set of records in a real host; this kit has the scheduler's own
    for (const store of [host.ports.store, books.store]) {
      expect(await marketingAnswerOrderFilm({ ...host.ports, store }, C,
        { order: "o1", piece: "p2", sha: SHA }, look.verdict,
        { userId: "u", name: "Sara" }, "the logo is wrong")).toBe("ok");
    }
  } });
  const p2 = t.pieces.find((p: PieceState) => p.id === "p2") as PieceState;
  const items = await t.r.rec.list<{ status: string }>("senior-queue",
    `${C}/film/`);
  const key = (re: RegExp) => t.msgs.filter((m) => re.test(m.key));
  return { t, p2, items, key };
}

describe("a silent client and a film nobody has watched", () => {
  it("never looked at: one item, nothing approved or complete", async () => {
    const x = await run();
    expect(x.p2.status).toBe("waiting");
    expect(x.items).toHaveLength(1);
    expect(x.key(COMPLETE)).toEqual([]);
    expect(x.key(/p2\/video-follows$/)).toHaveLength(1);
    expect(x.key(/p2\/waits$/)).toEqual([]);
    expect(x.t.msgs.map((m) => m.en).join(" ")).not.toContain("fixing");
  }, 60_000);

  it("looked at before its day: approved, its own day, complete", async () => {
    const x = await run({ day: 6, verdict: "goes-on" });
    expect([x.p2.status, x.p2.approvedBy]).toEqual(["approved", "silence"]);
    expect(x.p2.moved).toBeUndefined();
    expect(x.key(COMPLETE)).toHaveLength(2);
    expect(x.items.map((i) => i.value.status)).toEqual(["released"]);
  }, 60_000);

  it("looked at after its day: the next free day, said once", async () => {
    const x = await run({ day: 30, verdict: "goes-on" });
    expect(x.p2.status).toBe("approved");
    expect(x.p2.moved).toBe(1);
    expect(x.key(/p2\/video-day$/)).toHaveLength(1);
    expect(x.key(COMPLETE)).toHaveLength(2);
  }, 60_000);

  it("refused: it goes back to its maker, nothing complete yet", async () => {
    const x = await run({ day: 6, verdict: "not-good" });
    expect(x.p2.teamAsked).toEqual([SHA]);
    expect(x.key(/p2\/video-day$/)).toEqual([]);
  }, 60_000);

  it("refused: one line for the new one, promising no silence", async () => {
    const x = await run({ day: 6, verdict: "not-good" });
    const after = x.key(/p2\/(revised|team:)/);
    expect(after.map((m) => m.en.includes("only with your yes")))
      .toEqual([true]);
    expect(after[0]!.link).toContain("piece=o1/p2");
  }, 60_000);

  it("the client's own yes stands, and the item says why", async () => {
    const x = await run(undefined, 3);
    expect([x.p2.status, x.p2.approvedBy]).toEqual(["approved", "client"]);
    expect(x.items.map((i) => [(i.value as { why?: string }).why,
      i.value.status])).toEqual([["the client watched it and said yes",
      "released"]]);
  }, 60_000);
});

// every state of the film against every line the client reads
const TIMED = /approved for you in \d+ hours/;
const states = [["never watched", undefined, undefined],
  ["changed by the client, never watched", undefined, 3],
  ["refused and made again", { day: 6, verdict: "not-good" } as Look,
    undefined]] as const;

describe.each(states)("a film %s", (_name, look, changeOn) => {
  it("is promised no approval by time and no work of ours", async () => {
    const x = await run(look, undefined, changeOn, true);
    for (const m of x.t.msgs) {
      // a line about many posts may name the hours only with the film out
      if (TIMED.test(m.en) && /p2|month\//.test(m.key)) {
        expect(m.en, m.key).toContain("video");
      }
      expect(m.en, m.key).not.toContain("is holding");
    }
  }, 90_000);
});

describe("the date we showed passes and our team has not looked", () => {
  it("silent client: told that day, once, asked nothing false", async () => {
    const x = await run();
    const [late, ...more] = x.key(/p2\/video-late$/);
    expect(more).toEqual([]);
    expect(late!.en).toContain("has not gone out");
    expect(late!.en).not.toContain("do anything");
    // at the first tick after its time (six hours apart in this run)
    const past = Date.parse(late!.at) - Date.parse(x.p2.publishAt!);
    expect(past).toBeGreaterThanOrEqual(0);
    expect(past).toBeLessThanOrEqual(6 * 3_600_000);
  }, 60_000);

  it("client said yes: it goes out, and nothing is said late", async () => {
    const x = await run(undefined, 3);
    expect(Object.keys(x.t.sched!.sent)).toContain("p2");
    expect(x.key(/p2\/video-late$/)).toEqual([]);
  }, 60_000);

  it("looked at later: the late line, then the new day", async () => {
    const x = await run({ day: 30, verdict: "goes-on" });
    expect(x.key(/p2\/video-(late|day)$/).sort((a, b) =>
      a.at.localeCompare(b.at)).map((m) => m.key.split("/").pop()))
      .toEqual(["video-late", "video-day"]);
  }, 60_000);
});
