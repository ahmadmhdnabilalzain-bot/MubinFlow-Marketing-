// A maker may answer that the client's words are not about its part:
// the version on file stands, nothing is filed, and where both answer so
// the round is given back and a person is told.
import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig, runFor, storeDoc, submission } from "./m2a-kit";

const WORDS = "صلحوا الإملاء بالنص";
const CH = "11111111-1111-4111-8111-111111111111";
const POST = "22222222-2222-4222-8222-222222222222";
const ACT = "33333333-3333-4333-8333-333333333333";
const AT = "2026-12-06T09:00:00.000Z";
const PARTS = [["copy-deliverable", "copywriter"],
  ["design-deliverable", "graphic-designer"]] as const;

async function world() {
  const r = await m2aRig();
  for (const [artifact] of PARTS) {
    await storeDoc(r, artifact, 1, "changes-requested");
  }
  const w = await r.ports.store.create(CLIENT, "client-change", {
    id: CH, client: CLIENT, by: { userId: "u-owner-1",
      name: "Sam Owner", role: "client-owner" }, about: { type: "piece",
          post: POST,
      action: ACT, returned: PARTS.map(([artifact]) =>
        ({ artifact, version: 1, key: "k1",
          signOff: { by: "creative-director",
            date: "2026-12-06" } })) }, revision: "minor",
    wordsData: WORDS, at: AT } as never);
  if (!w.ok) throw new Error(w.message);
  const answer = async (artifact: string, agent: string,
    reason = "their words are about the text") => {
    const { host } = await runFor(r, agent, "submit", artifact, 1,
      { key: "k1" });
    return await host.call("artifact_submit", {
      ...submission(artifact, 2, "draft", CLIENT, true),
      as: "draft", unchanged: reason }) as
      { ok: boolean; message?: string };
  };
  const state = async () => {
    const docs = await r.ports.store.list(CLIENT, "document",
      (d) => /-deliverable$/.test(d.envelope.artifact));
    const got = await r.ports.store.get(CLIENT, "post-answer", CH);
    const rows = await r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("unchanged "));
    return { docs: docs.ok ? docs.records.map((d) =>
      `${d.record.envelope.version} ${d.record.envelope.status}`) : [],
    given: got.ok ? got.record.givenBack : undefined,
    rows: rows.ok ? rows.records.map((x) => x.record.figures) : [] };
  };
  return { answer, state };
}

describe("unchanged is an answer", () => {
  it("one says so: its version stands, no row yet", async () => {
    const w = await world();
    const a = await w.answer(PARTS[1][0], PARTS[1][1]);
    expect(a.ok, a.message).toBe(true);
    const s = await w.state();
    expect(s.docs.sort()).toEqual(["1 changes-requested", "1 signed-off"]);
    expect(s.given).toBe(false);
    expect(s.rows).toEqual([]);
  });

  it("another maker's say-so is refused", async () => {
    const w = await world();
    const a = await w.answer(PARTS[1][0], PARTS[0][1]);
    expect(a.ok).toBe(false);
    expect((await w.state()).docs).toEqual(["1 changes-requested",
      "1 changes-requested"]);
  });

  it("both say so: the round is given back and a person told", async () => {
    const w = await world();
    for (const part of PARTS) {
      const a = await w.answer(part[0], part[1]);
      expect(a.ok, a.message).toBe(true);
    }
    const s = await w.state();
    expect(s.docs).toEqual(["1 signed-off", "1 signed-off"]);
    expect(s.given).toBe(true);
    expect(s.rows).toHaveLength(1);
    expect(s.rows[0]).toContain(WORDS);
  });

  it("cuts no maker's reason: the row carries it or says where it is",
    async () => {
      for (const reason of ["their words are about the text, and the "
        + "picture itself already shows exactly what they asked us for",
      "their words are about the text ".repeat(8).trim()]) {
        const w = await world();
        for (const part of PARTS) {
          const a = await w.answer(part[0], part[1], reason);
          expect(a.ok, a.message).toBe(true);
        }
        const [row] = (await w.state()).rows;
        expect(row).not.toContain("…");
        expect(row!.includes(reason)
          || row!.includes("on the post's answer")).toBe(true);
      }
    });
});
