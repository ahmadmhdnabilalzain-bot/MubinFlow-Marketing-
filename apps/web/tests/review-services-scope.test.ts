import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { jobAct } from "../src/server/data/mine-job";
import { scopeFailures, setScopeJudge }
  from "../src/server/scope-guard";
import { CLIENT, jobWorld } from "./job-world";

// The lead's rule on the clear-out: what is outside the five services is
// answered with one plain sentence; nothing is recorded as a change and
// no round is used. A real change in the same message goes on. The
// judgement is a model step, so a recorded stand-in plays it (4sm).
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const PHONE = "My phone number is now 050 111 2222";
const PHOTO = "Can you send a photographer to the shop?";
const MAIL = "Please run an email campaign for us";
const MIXED = `${PHONE}. ${PHOTO}`;
const DOWN = "My address has changed";
const SAID: Record<string, { outside: boolean; rest: string }> = {
  [PHOTO]: { outside: true, rest: "" },
  [MAIL]: { outside: true, rest: "" },
  [MIXED]: { outside: true, rest: PHONE },
  "made up": { outside: true, rest: "words the client never wrote" },
};
const asked: string[] = [];
beforeAll(async () => {
  w = await jobWorld();
  setScopeJudge(async (i) => {
    asked.push(i.words);
    if (i.words === DOWN) throw new Error("no model");
    return SAID[i.words] ?? { outside: false, rest: i.words };
  });
}, 120_000);
afterAll(async () => { setScopeJudge(null); await w?.kit.close(); });

const ask = (act: "askChange" | "adjustSay" | "sceneSay", words: string) => {
  const f = new FormData();
  f.set(act === "askChange" ? "request" : "words", words);
  return jobAct(w.owner, CLIENT, w.job, act, f);
};
const kept = async () => {
  const s = w.kit.ports.store;
  const [a, r] = await Promise.all([s.list(CLIENT, "job-adjustment"),
    s.list(CLIENT, "client-request")]);
  return { rounds: a.ok ? a.records.length : -1,
    requests: r.ok ? r.records.map((x) => x.record.wordsData) : [] };
};

describe("outside the five services", () => {
  it("says no to a photographer and an email campaign, records nothing",
    async () => {
      for (const words of [PHOTO, MAIL]) {
        expect(await ask("askChange", words))
          .toMatchObject({ ok: false, code: "not-offered" });
      }
      // the keyword guard would have sent this to social campaigns
      for (const act of ["adjustSay", "sceneSay"] as const) {
        expect(await ask(act, MAIL))
          .toMatchObject({ ok: false, code: "not-offered" });
      }
      expect(await kept()).toEqual({ rounds: 0, requests: [] });
    });
  it("goes on with the real change in a mixed message", async () => {
    expect(await ask("askChange", MIXED))
      .toEqual({ ok: true, note: "not-offered" });
    const now = await kept();
    expect(now.rounds).toBe(0);
    expect(now.requests).toHaveLength(1);
    expect(now.requests[0]).toContain(PHONE);
    expect(now.requests[0]).not.toContain("photographer");
  });
  it("leaves ordinary chat words to the chat's own agent", async () => {
    const before = asked.length;
    await ask("adjustSay", PHOTO);
    expect(asked).toHaveLength(before);
  });
  it("lets the words go on when the judge fails, and counts it",
    async () => {
      const before = scopeFailures();
      expect(await ask("askChange", DOWN)).toMatchObject({ ok: true });
      expect(scopeFailures()).toBe(before + 1);
    });
  it("never takes words the judge made up", async () => {
    const r = await ask("askChange", "made up");
    expect(r).not.toMatchObject({ code: "not-offered" });
    expect((await kept()).requests.join(" "))
      .not.toContain("never wrote");
  });
});
