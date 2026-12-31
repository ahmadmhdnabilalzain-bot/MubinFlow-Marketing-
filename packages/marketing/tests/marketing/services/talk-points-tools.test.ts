// The agent tools refuse a turn that lacks a point (org/talk-content.json):
// nothing is filed, the reasons come back, a send-back is marked apart
// from silence, and the last one says who left out what.
import { describe, expect, it } from "vitest";
import { ALL_POINTS } from "../../../../../tools/lib/points-testkit.mjs";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import { call, moveOf, Q, talkOf } from "./talk-kit";

const BY = "marketing-strategist";
const ask = { to: BY, question: Q };

async function opened() {
  const r = await m2aRig();
  const h = await runFor(r, "copywriter", "start", "copy-deliverable");
  const a = await call(h.host, "consult", ask);
  return { r, h, id: a.output.consult as string };
}

describe("the talk tools hold the points", () => {
  it("opens no talk for a question without them", async () => {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const a = await call(h.host, "consult", { ...ask, points: {} });
    expect(a.ok).toBe(false);
    expect(a.message).toContain("Nothing is filed");
    expect(a.message).toContain("what was tried");
    const l = await r.ports.store.list(CLIENT, "consult");
    expect(l.ok && l.records).toHaveLength(0);
  });

  it("files the points beside the words", async () => {
    const { r, id } = await opened();
    expect((await talkOf(r, id)).turns[0]!.points).toEqual(ALL_POINTS);
  });

  it("sends an answer back, apart from silence, then names who",
    async () => {
      const { r, id } = await opened();
      const h = (await moveOf(r, id, BY)).host;
      const bare = { consult: id, answer: "Warm.", points: {} };
      for (let n = 0; n < 3; n += 1) {
        expect((await call(h, "consult_answer", bare)).ok).toBe(false);
      }
      const t = await talkOf(r, id);
      const said = t.turns.map((x) => x.text).join("\n");
      expect(t.state).toBe("open");
      expect(t.turns.filter((x) => x.kind === "answer")).toHaveLength(0);
      expect(said).toContain(`${BY} was sent back: `);
      expect(said).toContain(`${BY} left out: `);
      expect(said).not.toContain("gave no words");
    });

  it("closes no talk on a bare yes", async () => {
    const { r, id } = await opened();
    await call((await moveOf(r, id, BY)).host, "consult_answer",
      { consult: id, answer: "Warm.", points: ALL_POINTS });
    const back = (await moveOf(r, id, "copywriter")).host;
    const a = await call(back, "talk_close",
      { talk: id, settled: true, words: "Good.", points: {} });
    expect(a.ok).toBe(false);
    expect((await talkOf(r, id)).state).toBe("answered");
  });
});
