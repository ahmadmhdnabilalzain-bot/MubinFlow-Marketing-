// The three channels of share S, each run through its real function:
// a lesson decided, a changed site checked, a support matter passed up.
import { expect } from "vitest";
import {
  marketingAdjustmentAsked, marketingAdjustmentMade,
  marketingAdjustmentReviewed,
  marketingAnswerSupport, marketingFileSupport, marketingOpenJob,
  marketingSaveVersion,
  marketingTalkHold, MARKETING_BUILD_MAKER, MARKETING_BUILD_REVIEWER,
  type MarketingSupportDrafter,
} from "../../../src/marketing";
import { loadFixture } from "../../../../contract/tests/marketing-fixture";
import { tryCounter } from "../try-counter-kit";
import { approved, rig as lessonRig } from "./lesson-kit";
import { CLIENT, m2aRig } from "./m2a-kit";
import { answer, close, done, moveOf, talkOf, type Rig }
  from "./talk-kit";

/** The one talk of a channel in this store. */
export async function only(r: Rig, channel: string) {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === channel);
  if (!l.ok) throw new Error(l.message);
  expect(l.records).toHaveLength(1);
  return l.records[0]!.record;
}
export const hold = async (r: Rig) =>
  await marketingTalkHold(r.ports.store, CLIENT) ?? "";

/** `creative-director` proposes, `account-manager` approves. */
export async function lessonTalk() {
  const x = await lessonRig();
  await approved(x, {}, true);
  return { r: x.r, id: (await only(x.r, "lesson")).id };
}

export const drafts = (settled: boolean): MarketingSupportDrafter =>
  async (a) => ({ ok: true, en: "We have sent it again.", ar: "أرسلناه.",
    settled: a.round > 1 && settled });
/** A support entry whose first seat passes it up. */
export async function supportTalk(settled = true,
  draft = drafts(settled)) {
  const r = await m2aRig();
  const now = () => "2026-12-06T09:00:00.000Z";
  const env = { limit: tryCounter(), store: r.ports.store, now,
    fallbackClient: CLIENT };
  const f = await marketingFileSupport(env, { client: CLIENT,
    topic: "delivery", visitor: "v-1", email: "v@placeholder.example",
    message: "Where is my file?", lang: "en" });
  if (!f.ok) throw new Error(f.message);
  // the operator's view of the clients holds this one
  await r.ports.store.create(CLIENT, "client-number", { client: CLIENT,
    n: 7, owner: CLIENT, at: now() });
  await marketingAnswerSupport(env, draft);
  return { r, env, entry: f.entry };
}

const maker = { kind: "agent", id: MARKETING_BUILD_MAKER } as const;
const checker = { kind: "agent", id: MARKETING_BUILD_REVIEWER } as const;
/** A website job with its first round of change. */
export async function buildWorld() {
  const r = await m2aRig();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 6, 9, 0, t++))
    .toISOString();
  const env = { store: r.ports.store, now };
  await r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: false, createdAt: now() });
  const j = await marketingOpenJob(env, { client: CLIENT, kind: "website",
    title: "Site", by: { kind: "agent", id: "operations-manager" } });
  if (!j.ok) throw new Error(j.message);
  const job = j.job.number;
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const d = await r.ports.store.create(CLIENT, "document", { client: CLIENT,
    jobNumber: job, envelope: { ...base, client: CLIENT, version: 40,
      status: "signed-off", signOff: { by: "operations-manager",
        date: "2027-07-01" } }, body: f["body"] } as never);
  if (!d.ok) throw new Error(d.message);
  const asked = await marketingAdjustmentAsked(env, CLIENT, job,
    { kind: "agent", id: "operations-manager" }, "Larger phone number.");
  if (!asked.ok) throw new Error(asked.message);
  const k = { client: CLIENT, job, round: asked.round };
  const made = async () => {
    const m = await marketingAdjustmentMade(env, k, maker, "Made larger.");
    expect(m.ok, m.ok ? "" : m.message).toBe(true);
  };
  const ask = async (words = "Still too small.") => {
    const a = await marketingAdjustmentReviewed(env, k, checker,
      "changes-asked", words);
    expect(a.ok, a.ok ? "" : a.message).toBe(true);
  };
  let version = 40;
  /** A further build of the site, filed as the runner files it. */
  const build = async (contentHash?: string) => {
    version += 1;
    const doc = { client: CLIENT, jobNumber: job, envelope: { ...base,
      client: CLIENT, version, status: "signed-off",
      signOff: { by: "operations-manager", date: "2027-07-01" } },
    body: { ...f["body"] as object,
      ...contentHash === undefined ? {} : { contentHash } } };
    const b = await marketingSaveVersion(env, maker, doc);
    expect(b.ok, b.ok ? "" : b.message).toBe(true);
  };
  return { r, env, k, made, ask, build };
}

const byOpener = async (r: Rig, id: string, settled: boolean, n = 0) => {
  const t = await talkOf(r, id);
  const c = await close(r, id, t.asker, settled,
    settled ? "Noted, I go on." : `Not yet ${n}.`);
  expect(c.ok, c.message).toBe(true);
};
/** A talk that opens answered: confirmed, and refused to the end. */
async function toldProbe(open: () => Promise<{ r: Rig; id: string }>,
  say = (words: string) => words) {
  const { r, id } = await open();
  const t = await talkOf(r, id);
  const block = [await hold(r),
    (await done((await moveOf(r, id, t.asker)) as never)).message];
  await byOpener(r, id, true);
  const s = await open();
  for (let n = 1; n <= 3; n += 1) {
    await byOpener(s.r, s.id, false, n);
    if (n < 3) await answer(s.r, s.id, t.to, say(`Again ${n}.`));
  }
  await ruled(s.r, s.id);
  return { block, confirmed: await talkOf(r, id),
    third: await talkOf(s.r, s.id) };
}
/** The manager rules and both sides confirm having it. */
export async function ruled(r: Rig, id: string, skip?: string) {
  const t = await talkOf(r, id);
  await answer(r, id, t.ruler!, "This stands.");
  for (const a of [t.asker, t.to]) {
    if (a !== skip) await close(r, id, a, true);
  }
}

async function buildProbe() {
  const w = await buildWorld();
  await w.made();
  await w.ask();
  const id = (await only(w.r, "build-review")).id;
  const block = [await hold(w.r)];
  await w.made();
  await marketingAdjustmentReviewed(w.env, w.k, checker, "approved", "Ok.");
  const s = await buildWorld();
  await s.made();
  await s.ask();
  for (let n = 1; n <= 3; n += 1) {
    await s.made();
    await s.ask(`Not yet ${n}.`);
  }
  const two = (await only(s.r, "build-review")).id;
  await ruled(s.r, two);
  return { block, confirmed: await talkOf(w.r, id),
    third: await talkOf(s.r, two) };
}

export const SHARE_S = {
  lesson: () => toldProbe(lessonTalk),
  support: () => toldProbe(async () => {
    const x = await supportTalk();
    return { r: x.r, id: (await only(x.r, "support")).id };
  }, (words) => `${words}\nArabic: مرة أخرى.`),
  "build-review": buildProbe,
};
