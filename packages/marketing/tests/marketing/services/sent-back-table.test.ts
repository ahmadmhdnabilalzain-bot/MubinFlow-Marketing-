// A post sent back that no maker takes, against every answer of the
// account manager: what runs, what the client is asked, whether the row
// stays. A cut at any write of "settled" ends the same way.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMakePosts, marketingPieceIdOf,
  marketingRecordAct,
} from "../../../src/marketing";
import { marketingSentBackRow }
  from "../../../src/marketing/services/sent-back";
import { marketingNewestBack }
  from "../../../src/marketing/services/newest-back";
import { document, peopleRig } from "./people-kit";

const KEY = "rim-202702-001";
const CH = "11111111-1111-4111-8111-111111111111";
const WORDS = "say oat milk, not plant milk";
const SUBJECT = `sent back ${CH}`;
const NOW = "2026-12-07T09:00:00.000Z";
const LATE = "2027-09-01T09:00:00.000Z";

async function world() {
  const r = await peopleRig();
  const S = r.host.ports.store;
  const C = r.client;
  const put = async (name: string, more: object = {}) => {
    const d: any = document(name, C, more);
    await S.create(C, "document", { ...d,
      key: name === "content-calendar" ? d.key : KEY });
  };
  await put("content-calendar", { status: "released", clientApproval: {
    name: "Sam Owner", role: "founder", date: "2026-12-05",
    proof: "signed in" }, release: { by: "Sam Owner", date: "2026-12-05",
    level: 1 } });
  await put("design-deliverable");
  await put("copy-deliverable", { signOff: { by: "creative-director",
    date: "2026-12-05" } });
  await marketingRecordAct(S, { client: C,
    piece: marketingPieceIdOf(C, KEY, "slot"), pass: "video-deliverable",
    n: 1, act: "export", engine: "resolve", device: "test", machineMs: 1,
    docVersion: 1, file: `${C}/media/a.jpg`, at: NOW,
    profile: "instagram.carousel-item", outcome: "done" });
  await marketingMakePosts(S as never, C);
  const posts = await S.list(C, "post");
  const actions = await S.list(C, "action");
  if (!posts.ok || !actions.ok) throw new Error("no post");
  const post = posts.records[0]!;
  const action = actions.records[0]!;
  await S.replace(C, "post",
    { ...post.record, state: "changes-requested" }, post.version);
  await S.replace(C, "action",
    { ...action.record, state: "cancelled" }, action.version);
  await S.create(C, "client-change", { id: CH, client: C, by: {
    userId: "u-owner-1", name: "Sam Owner", role: "client-owner" },
    about: { type: "piece", post: post.record.id,
      action: action.record.id }, revision: "minor", wordsData: WORDS,
    at: NOW } as never);
  await marketingSentBackRow(S, C, SUBJECT, "A change on a post.", WORDS,
    NOW);
  const state = async () => {
    const p = await S.get(C, "post", post.record.id);
    const a = await S.list(C, "action", (x) => x.state === "held");
    const row = await S.get(C, "alarm", `talk-held/${SUBJECT}`);
    const back = await S.get(C, "post-answer", CH);
    const asked = await S.list(C, "client-request");
    return { post: p.ok ? p.record : undefined,
      asks: a.ok ? a.records.map((x) => x.record) : [],
      open: row.ok && !row.record.closedAt,
      givenBack: back.ok && back.record.givenBack,
      runsAsked: asked.ok ? asked.records.map((x) => x.record) : [] };
  };
  const answer = (at: string, more: object = {}) => marketingAnswerAlarm(
    S, C, "talk-held", SUBJECT, at, "account-manager",
    { kind: "action", words: "Looked at it.", ...more });
  return { r, S, C, state, answer };
}

describe("no maker took it", () => {
  it("a note: nothing runs, nothing is asked, the row stays", async () => {
    const w = await world();
    expect(await w.answer(NOW)).toEqual({ ok: true });
    expect(await w.state()).toMatchObject({ asks: [], open: true,
      runsAsked: [] });
  });

  it("goOn: exactly one run is asked, with the words", async () => {
    const w = await world();
    expect(await w.answer(NOW, { goOn: true })).toEqual({ ok: true });
    const s = await w.state();
    expect(s.runsAsked.map((x) => x.wordsData)).toEqual([WORDS]);
    expect(s).toMatchObject({ asks: [], open: true });
  });

  it("settled: asked once again, the round given back", async () => {
    const w = await world();
    expect(await w.answer(NOW, { settled: true })).toEqual({ ok: true });
    const s = await w.state();
    expect(s.asks).toHaveLength(1);
    expect(s).toMatchObject({ open: false, givenBack: true,
      runsAsked: [] });
    expect(s.post!.state).toBe("ready");
  });

  it("settled after its date: asked with no date, nothing goes out on the"
    + " old one, and a person is told", async () => {
    const w = await world();
    const old = (await w.state()).post!.dueAt;
    expect(await w.answer(LATE, { settled: true })).toEqual({ ok: true });
    const s = await w.state();
    const [ask] = s.asks;
    expect(s.post).toMatchObject({ state: "ready", undated: true });
    expect(Date.parse(ask!.dueAt)).toBeGreaterThan(Date.parse(LATE));
    expect(ask!.dueAt).not.toBe(old);
    expect(ask).toMatchObject({ silenceUntil: "never" });
    expect(ask!.notAfter).toBeUndefined();
    const rows = await w.S.list(w.C, "alarm",
      (a) => a.subject.startsWith("new date "));
    expect(rows.ok && rows.records).toHaveLength(1);
  });

  it.each([1, 2, 3, 4])("settled cut at write %i, then again: one ask, "
    + "closed", async (cut) => {
    for (const at of [NOW, LATE]) {
      const w = await world();
      const s: any = w.S;
      const real = { create: s.create.bind(s), replace: s.replace.bind(s) };
      let n = 0;
      for (const k of ["create", "replace"] as const) {
        s[k] = async (...a: unknown[]) => (++n === cut
          ? { ok: false, code: "store-failed", message: "down" }
          : (real[k] as any)(...a));
      }
      await w.answer(at, { settled: true }).catch(() => undefined);
      s.create = real.create;
      s.replace = real.replace;
      const half = await w.state();
      // never closed with the client not asked
      if (!half.open) expect(half.asks).toHaveLength(1);
      if (half.open) await w.answer(at, { settled: true });
      const end = await w.state();
      expect(end.asks).toHaveLength(1);
      expect(end).toMatchObject({ open: false, givenBack: true });
      expect(end.post!.state).toBe("ready");
    }
  });
});

describe("the newest version is asked within its job", () => {
  const doc = (job: string, version: number, status: string) => ({
    jobNumber: job, key: "k", envelope: { artifact: "website-copy",
      version, status } }) as never;

  it("another job's newer copy of the same name hides nothing", () => {
    const back = marketingNewestBack([doc("J1", 1, "changes-requested"),
      doc("J2", 2, "draft")]);
    expect(back.map((d) => d.jobNumber)).toEqual(["J1"]);
  });

  it("its own job's newer version does", () => {
    expect(marketingNewestBack([doc("J1", 1, "changes-requested"),
      doc("J1", 2, "draft")])).toEqual([]);
  });
});
