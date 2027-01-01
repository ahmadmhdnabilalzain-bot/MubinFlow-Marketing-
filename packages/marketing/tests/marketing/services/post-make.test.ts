import { describe, expect, it } from "vitest";
import {
  marketingMakePosts, marketingPieceIdOf, marketingRecordAct,
} from "../../../src/marketing";
import { marketingAnswerAlarm } from
  "../../../src/marketing/services/figures-learning";
import { marketingConsentLift } from
  "../../../src/marketing/services/consent-lift";
import { document, peopleRig } from "./people-kit";
import { createCited } from "./inputs-kit";

type R = Awaited<ReturnType<typeof peopleRig>>;
const SLOT = "rim_202702_001";
const KEY = "rim-202702-001";
const SIGNED = { signOff: { by: "creative-director", date: "2026-12-05" } };
const S = (r: R) => r.host.ports.store;

async function put(r: R, name: string, more: object = {}, key?: string,
  jobNumber?: string) {
  const d: any = document(name, r.client, more);
  const job = jobNumber
    ?? (name === "content-calendar" ? "C-0001-J001" : undefined);
  const rec = { ...d, key: key ?? d.key,
    ...(job ? { jobNumber: job } : {}) };
  const w = await createCited(S(r), r.client, rec as never);
  if (!w.ok) throw new Error(`${name}: ${w.message}`);
}
const calendar = (r: R) => put(r, "content-calendar",
  { status: "released", clientApproval: { name: "Sam Owner", role:
    "founder", date: "2026-12-05", proof: "signed in" }, release: { by:
    "Sam Owner", date: "2026-12-05", level: 1 } }, undefined);
const exported = (r: R, n: number, profile: string, file: string,
  rateClass?: string) =>
  marketingRecordAct(S(r), { client: r.client, piece:
    marketingPieceIdOf(r.client, KEY, "slot"), pass: "video-deliverable", n,
  act: "export", engine: "resolve", device: "test", machineMs: 1, file,
  docVersion: 1, profile, outcome: "done", at: "2026-12-06T09:00:00Z",
  ...(rateClass ? { rateClass } : {}) });
const posts = async (r: R) => ((await S(r).list(r.client, "post")) as any)
  .records.map((x: any) => x.record);
const actions = async (r: R) => ((await S(r).list(r.client, "action")) as any)
  .records.map((x: any) => x.record);

async function rigged() {
  const r = await peopleRig();
  for (const [kind, record] of [["client-file", { client: r.client,
    number: "C-0001", strict: false, createdAt: "2026-12-01T09:00:00Z" }],
  ["job", { client: r.client, number: "C-0001-J001", n: 1,
    kind: "website", title: "Website",
    openedBy: { kind: "client", id: "u1" },
    openedAt: "2026-12-01T09:00:00Z" }]] as const) {
    const made = await S(r).create(r.client, kind, record as never);
    if (!made.ok && made.code !== "exists") throw new Error(made.message);
  }
  await calendar(r);
  return r;
}

describe("a signed piece becomes a post", () => {
  it("is not made while the deliverable or the copy is unsigned",
    async () => {
      const r = await rigged();
      const out = await marketingMakePosts(S(r) as any, r.client);
      expect(out.find((x) => x.slot === SLOT)).toMatchObject({
        why: "the deliverable is not signed" });
      await put(r, "design-deliverable", {}, KEY);
      const next = await marketingMakePosts(S(r) as any, r.client);
      expect(next.find((x) => x.slot === SLOT)).toMatchObject({
        why: "the copy is not signed" });
      expect(await posts(r)).toEqual([]);
    });
  it("is not made without a file exported for its platform, and says so",
    async () => {
      const r = await rigged();
      await put(r, "design-deliverable", {}, KEY);
      await put(r, "copy-deliverable", SIGNED, KEY);
      await exported(r, 1, "tiktok.video", `${r.client}/media/aa.mp4`);
      const out = await marketingMakePosts(S(r) as any, r.client);
      expect(out.find((x) => x.slot === SLOT)).toMatchObject({
        why: "no file is exported for instagram" });
      expect(await posts(r)).toEqual([]);
    });
  it("stores the post and the held action once, with the platform's "
    + "files", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY, "C-0001-J001");
    await put(r, "copy-deliverable", SIGNED, KEY);
    await exported(r, 1, "instagram.carousel-item", `${r.client}/media/a1.jpg`);
    await exported(r, 2, "instagram.carousel-item", `${r.client}/media/a2.jpg`);
    await exported(r, 3, "tiktok.video", `${r.client}/media/aa.mp4`);
    const out = await marketingMakePosts(S(r) as any, r.client);
    const mine = out.find((x) => x.slot === SLOT)!;
    expect(mine.why).toBeUndefined();
    const [p] = await posts(r);
    expect(p).toMatchObject({ id: mine.post, platform: "instagram",
      state: "ready", kind: "carousel", dueAt: "2027-02-01T08:30:00.000Z",
      media: [`${r.client}/media/a1.jpg`, `${r.client}/media/a2.jpg`] });
    expect(p.words).toBeTruthy();
    const cal = await S(r).list(r.client, "document", (d: any) =>
      d.envelope.artifact === "content-calendar") as any;
    expect(cal.records[0].record.jobNumber).toBe("C-0001-J001");
    expect(p.jobNumber).toBe("C-0001-J001");
    const [a] = (await actions(r)).filter((x: any) => x.payload.ref === p.id);
    expect(a).toMatchObject({ state: "held", allowedBy: { by: "awaiting",
      person: "client" }, platform: "instagram", item: { type:
      "calendar-slot", id: KEY } });
    expect(a.jobNumber).toBe("C-0001-J001");
    // asked again: nothing is made twice
    await marketingMakePosts(S(r) as any, r.client);
    expect((await posts(r)).filter((x: any) => x.id === p.id)).toHaveLength(1);
    expect((await actions(r)).filter((x: any) => x.payload.ref === p.id))
      .toHaveLength(1);
  });
  it("gives the post the class its film was exported as, and none "
    + "where none was named", async () => {
    for (const [cls, want] of [["cinematic", "cinematic"],
      [undefined, undefined]] as const) {
      const r = await rigged();
      await put(r, "design-deliverable", {}, KEY);
      await put(r, "copy-deliverable", SIGNED, KEY);
      await exported(r, 1, "instagram.reel", `${r.client}/media/f.mp4`, cls);
      await marketingMakePosts(S(r) as any, r.client);
      expect((await posts(r))[0].rateClass).toBe(want);
    }
  });
  it("gives the post the holds its film was exported with", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY);
    await put(r, "copy-deliverable", SIGNED, KEY);
    const file = `${r.client}/media/a1.mp4`;
    const holds = [{ from: 4, to: 6, name: "end card" }];
    await marketingRecordAct(S(r), { client: r.client, piece:
      marketingPieceIdOf(r.client, KEY, "slot"), pass: "video-deliverable",
    n: 1, act: "export", engine: "resolve", device: "test", machineMs: 1,
    file, profile: "instagram.reel", rateClass: "film", holds,
    docVersion: 1,
    outcome: "done", at: "2026-12-06T09:00:00Z" });
    await marketingMakePosts(S(r) as any, r.client);
    expect((await posts(r))[0].holds).toEqual({ [file]: holds });
  });

  it("is not made from films of two classes, and says why", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY);
    await put(r, "copy-deliverable", SIGNED, KEY);
    await exported(r, 1, "instagram.carousel-item", `${r.client}/media/a.mp4`,
      "film");
    await exported(r, 2, "instagram.carousel-item", `${r.client}/media/b.mp4`,
      "cinematic");
    const out = await marketingMakePosts(S(r) as any, r.client);
    expect(out.find((x) => x.slot === SLOT)!.why).toMatch(/two classes|class/);
    expect(await posts(r)).toEqual([]);
  });
  it("replaces the content of a returned piece and asks again",
    async () => {
      const r = await rigged();
      await put(r, "design-deliverable", {}, KEY);
      await put(r, "copy-deliverable", SIGNED, KEY);
      await exported(r, 1, "instagram.carousel-item",
        `${r.client}/media/a1.jpg`);
      await marketingMakePosts(S(r) as any, r.client);
      const [p] = await posts(r);
      const g: any = await S(r).get(r.client, "post", p.id);
      await S(r).replace(r.client, "post", { ...g.record, state:
        "changes-requested" }, g.version);
      const old = (await actions(r)).find((x: any) => x.payload.ref === p.id);
      const ga: any = await S(r).get(r.client, "action", old.id);
      await S(r).replace(r.client, "action", { ...ga.record, state:
        "cancelled" }, ga.version);
      // the same versions: still returned
      await marketingMakePosts(S(r) as any, r.client);
      expect((await posts(r))[0].state).toBe("changes-requested");
      // a new version of the copy
      await put(r, "copy-deliverable", { ...SIGNED, version: 9 }, KEY);
      const again = await marketingMakePosts(S(r) as any, r.client);
      expect(again.find((x) => x.slot === SLOT), JSON.stringify(again))
        .toMatchObject({ post: p.id });
      expect((await posts(r))[0].state).toBe("ready");
      const held = (await actions(r)).filter((x: any) =>
        x.payload.ref === p.id && x.state === "held");
      expect(held).toHaveLength(1);
    });
  it("publishes every language of the copy and sets the Arabic flag "
    + "from the words", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY);
    await put(r, "copy-deliverable", SIGNED, KEY);
    await exported(r, 1, "instagram.carousel-item", `${r.client}/media/a1.jpg`);
    await marketingMakePosts(S(r) as any, r.client);
    const [p] = await posts(r);
    expect(p.words).toContain("AC Repair Abu Dhabi");
    expect(p.words).toMatch(/[\u0600-\u06FF]/);
    const a = (await actions(r)).find((x: any) => x.payload.ref === p.id);
    expect(a.carriesArabic).toBe(true);
  });
  it("sets the flag false for words with no Arabic", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY);
    const d: any = document("copy-deliverable", r.client, SIGNED);
    d.body.assets = d.body.assets.filter((b: any) => b.language === "en");
    d.body.attentionCase[0].assets = d.body.assets.map((b: any) =>
      b.assetId);
    const w = await S(r).create(r.client, "document", { ...d, key: KEY });
    expect(w.ok ? "" : w.message).toBe("");
    await exported(r, 1, "instagram.carousel-item", `${r.client}/media/a1.jpg`);
    await marketingMakePosts(S(r) as any, r.client);
    const [p] = await posts(r);
    expect(p.words).not.toMatch(/[\u0600-\u06FF]/);
    const a = (await actions(r)).find((x: any) => x.payload.ref === p.id);
    expect(a.carriesArabic).toBe(false);
  });
});

describe("a post that waits is a row", () => {
  const rows = async (r: R) => ((await S(r).list(r.client, "alarm")) as any)
    .records.map((x: any) => x.record).filter((x: any) => !x.closedAt
      && x.figures.startsWith("A post waits"));
  const make = (r: R, at: string) =>
    marketingMakePosts(S(r) as any, r.client, at);

  it("for films of two frame-rate classes, once", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY);
    await put(r, "copy-deliverable", SIGNED, KEY);
    await exported(r, 1, "instagram.carousel-item",
      `${r.client}/media/a.mp4`, "film");
    await exported(r, 2, "instagram.carousel-item",
      `${r.client}/media/b.mp4`, "cinematic");
    await make(r, "2026-12-06T10:00:00.000Z");
    await make(r, "2026-12-07T10:00:00.000Z");
    const told = await rows(r);
    expect(told.filter((x: any) => x.figures.includes("frame-rate")))
      .not.toHaveLength(0);
    expect(new Set(told.map((x: any) => x.subject)).size).toBe(told.length);
  });

  it("for a piece still unsigned when its day comes, and closes once "
    + "the post is made", async () => {
    const r = await rigged();
    await make(r, "2026-12-06T10:00:00.000Z");
    expect(await rows(r)).toEqual([]);
    await make(r, "2028-01-01T10:00:00.000Z");
    const told = await rows(r);
    expect(told.some((x: any) => x.figures.includes("is not signed")))
      .toBe(true);
    await make(r, "2028-01-02T10:00:00.000Z");
    expect(await rows(r)).toHaveLength(told.length);
    await put(r, "design-deliverable", {}, KEY);
    await put(r, "copy-deliverable", SIGNED, KEY);
    await exported(r, 1, "instagram.carousel-item",
      `${r.client}/media/a1.jpg`);
    await exported(r, 2, "instagram.carousel-item",
      `${r.client}/media/a2.jpg`);
    const out = await make(r, "2028-01-02T11:00:00.000Z");
    const made = out.find((x) => x.slot === SLOT)!.post!;
    await marketingConsentLift(S(r) as any, r.client,
      "2028-01-02T11:00:00.000Z");
    expect((await rows(r)).some((x: any) => x.subject.includes(made)))
      .toBe(false);
  });
});

describe("two slots of one calendar with the same picture", () => {
  it("are two posts, each with its own", async () => {
    const r = await rigged();
    const listed: any = await S(r).list(r.client,
      "document");
    const got = listed.records.find((x: any) =>
      x.record.envelope.artifact === "content-calendar");
    const twice = (rows: any[]) => [...rows, ...rows
      .filter((x) => x.id === "rim_202702_001")
      .map((x) => ({ ...x, id: "rim_202702_009" }))];
    const body = got.record.body;
    const put9: any = await S(r).replace(r.client, "document", {
      ...got.record, body: {
      ...body, postSlots: twice(body.postSlots),
      postContent: twice(body.postContent),
      postMessage: twice(body.postMessage),
      postAttentionCase: twice(body.postAttentionCase),
      postAssetsAndApprovals: twice(body.postAssetsAndApprovals) } },
    got.version);
    expect(put9.message).toBeUndefined();
    for (const key of [KEY, "rim-202702-009"]) {
      await put(r, "design-deliverable", {}, key);
      await put(r, "copy-deliverable", SIGNED, key);
      await marketingRecordAct(S(r), { client: r.client, piece:
        marketingPieceIdOf(r.client, key, "slot"),
      pass: "video-deliverable", n: 1, act: "export", engine: "resolve",
      device: "test", machineMs: 1, file: `${r.client}/media/same.jpg`,
      docVersion: 1, profile: "instagram.carousel-item", outcome: "done",
      at: "2026-12-06T09:00:00Z" });
    }
    const out = await marketingMakePosts(S(r) as any, r.client);
    expect(out.filter((x) => x.post)).toHaveLength(2);
    expect(await posts(r)).toHaveLength(2);
  });
});

describe("a slot answered with another slot's post", () => {
  const ready = async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY);
    await put(r, "copy-deliverable", SIGNED, KEY);
    await exported(r, 1, "instagram.carousel-item",
      `${r.client}/media/a1.jpg`);
    return r;
  };
  const ID = "0b8e4c1a-0000-4000-8000-000000000001";
  /** The same file already in a post of another id. */
  const taken = async (jobNumber?: string) => {
    const first = await ready();
    await marketingMakePosts(S(first) as any, first.client);
    const [made] = await posts(first);
    const r = await ready();
    const w: any = await S(r).create(r.client, "post", { ...made, id: ID,
      ...(jobNumber ? { jobNumber } : {}) });
    expect(w.message).toBeUndefined();
    return r;
  };
  const rows = async (r: R) => ((await S(r).list(r.client, "alarm")) as any)
    .records.map((x: any) => x.record)
    .filter((x: any) => x.figures.includes("post of order"));

  it("is quiet for a renamed slot of the same order", async () => {
    const r = await taken();
    for (let i = 0; i < 3; i += 1) {
      const out = await marketingMakePosts(S(r) as any, r.client);
      expect(out.find((x) => x.slot === SLOT)!.post).toBe(ID);
    }
    expect(((await S(r).list(r.client, "alarm")) as any).records)
      .toEqual([]);
  });
  it("is one row for another order's, closed by its own file", async () => {
    const r = await taken("C-0001-J002");
    await marketingMakePosts(S(r) as any, r.client);
    await marketingMakePosts(S(r) as any, r.client);
    const told = await rows(r);
    expect(told).toHaveLength(1);
    expect(told[0].figures).toContain("C-0001-J002");
    const got: any = await S(r).get(r.client, "post", ID);
    await S(r).replace(r.client, "post", { ...got.record,
      media: [`${r.client}/media/other.jpg`] }, got.version);
    await marketingMakePosts(S(r) as any, r.client);
    await marketingConsentLift(S(r), r.client, "2026-12-07T07:30:00.000Z");
    expect((await rows(r))[0].closedAt).toBeDefined();
  });
  it("is closed by a person's settled, and stays closed", async () => {
    const r = await taken("C-0001-J002");
    await marketingMakePosts(S(r) as any, r.client);
    const [row] = await rows(r);
    const said = await marketingAnswerAlarm(S(r) as any, r.client,
      "talk-held", row.subject, "2026-12-07T07:00:00.000Z",
      "account-manager", { kind: "action", words: "Left as one.",
        settled: true });
    expect(said).toMatchObject({ ok: true });
    await marketingMakePosts(S(r) as any, r.client);
    expect((await rows(r)).filter((x: any) => !x.closedAt)).toEqual([]);
  });
});

describe("a signed piece with no exported file", () => {
  const rows = async (r: R) => ((await S(r).list(r.client, "alarm")) as any)
    .records.map((x: any) => x.record)
    .filter((a: any) => a.subject.startsWith("export "));
  const signedPiece = async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY, "C-0001-J001");
    await put(r, "copy-deliverable", SIGNED, KEY);
    return r;
  };
  const task = async (r: R, state: string) => {
    const w = await S(r).create(r.client, "task", { id:
      "00000000-0000-4000-8000-0000000000a1", client: r.client,
    jobNumber: "C-0001-J001", agent: "graphic-designer",
    artifact: "design-deliverable", step: "start", version: 2, key: KEY,
    todo: "Make it.", builtFrom: [], period: "2027-02-01-30d", state,
    createdAt: "2026-12-06T09:00:00Z" } as never);
    if (!w.ok) throw new Error(w.message);
  };

  for (const state of ["queued", "running", "failed"]) {
    it(`files no row while its maker's task is ${state}`, async () => {
      const r = await signedPiece();
      await task(r, state);
      await marketingMakePosts(S(r) as any, r.client);
      expect(await rows(r)).toEqual([]);
    });
  }

  it("files no row while the host holds a finishing job of it", async () => {
    const r = await signedPiece();
    await task(r, "done");
    const asked: unknown[] = [];
    await marketingMakePosts(S(r) as any, r.client, undefined,
      async (...a) => { asked.push(a); return true; });
    expect(await rows(r)).toEqual([]);
    expect(asked).toEqual([[r.client, KEY, "C-0001-J001"]]);
  });

  it("files one row, which closes by itself when the file comes",
    async () => {
      const r = await signedPiece();
      await task(r, "done");
      await marketingMakePosts(S(r) as any, r.client);
      await marketingMakePosts(S(r) as any, r.client);
      expect(await rows(r)).toHaveLength(1);
      await exported(r, 1, "instagram.feed-image",
        `${r.client}/media/a1.jpg`);
      await marketingMakePosts(S(r) as any, r.client);
      await marketingConsentLift(S(r), r.client, "2026-12-07T07:30:00.000Z");
      expect((await rows(r))[0].closedAt).toBeDefined();
    });
});

describe("a pulled slot", () => {
  const pulled = async (r: R, status = "pulled") => {
    const l: any = await S(r).list(r.client, "document");
    const got = l.records.find((x: any) =>
      x.record.envelope.artifact === "content-calendar");
    const body = structuredClone(got.record.body);
    body.postAssetsAndApprovals[0].publishStatus = status;
    const w: any = await S(r).replace(r.client, "document",
      { ...got.record, body }, got.version);
    expect(w.message).toBeUndefined();
  };
  const signed = async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY);
    await put(r, "copy-deliverable", SIGNED, KEY);
    await exported(r, 1, "instagram.carousel-item",
      `${r.client}/media/a1.jpg`);
    return r;
  };

  it("gets no post and no row, and gets its post set back", async () => {
    const r = await signed();
    await pulled(r);
    const out = await marketingMakePosts(S(r) as any, r.client);
    expect(out.map((x) => x.slot)).not.toContain(SLOT);
    expect(await posts(r)).toEqual([]);
    const rows: any = await S(r).list(r.client, "alarm");
    expect(rows.records.filter((x: any) => !x.record.closedAt
      && x.record.subject.startsWith("order "))).toEqual([]);
    await pulled(r, "planned");
    await marketingMakePosts(S(r) as any, r.client);
    expect(await posts(r)).toHaveLength(1);
  });
  const open = async (r: R) => ((await S(r).list(r.client, "alarm")) as any)
    .records.map((x: any) => x.record).filter((x: any) => !x.closedAt)
    .map((x: any) => String(x.subject).split(" ")[0]);

  it("tells our team once of a post the platform already has", async () => {
    const r = await signed();
    await marketingMakePosts(S(r) as any, r.client);
    const [p] = await posts(r);
    const g: any = await S(r).get(r.client, "post", p.id);
    expect(await S(r).replace(r.client, "post", { ...g.record,
      state: "publishing" }, g.version)).toMatchObject({ ok: true });
    await pulled(r);
    await marketingMakePosts(S(r) as any, r.client);
    await marketingMakePosts(S(r) as any, r.client);
    expect((await open(r)).filter((x: string) => x === "pulled"))
      .toHaveLength(1);
    expect((await posts(r))[0].state).toBe("publishing");
  });

  it("closes the row that waited for the slot", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", {}, KEY);
    await marketingMakePosts(S(r) as any, r.client, "2027-03-01T00:00:00Z");
    const waiting = async () => (await open(r))
      .filter((x: string) => x === "unsigned").length;
    const before = await waiting();
    await pulled(r);
    await marketingMakePosts(S(r) as any, r.client, "2027-03-01T00:00:00Z");
    // the pulled slot's own row alone
    expect(await waiting()).toBe(before - 1);
  });
});
