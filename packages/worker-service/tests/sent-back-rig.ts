// A stand-in month run by the real service: the client's plan is waiting
// for them, one post is asked of them, and every prompt given to a
// model seat is kept.
import { createCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import { randomUUID } from "node:crypto";
import { marketingIsPieceDocument } from "@payroll/engine/marketing";
import {
  marketingChanges, marketingMakePosts, marketingPieceIdOf,
  marketingRecordAct, 
} from "@payroll/marketing/marketing";
import { drive } from "@payroll/marketing-pilot";
import { planned } from
  "../../marketing/tests/marketing/services/w1-kit";
import { paidOrder } from
  "../../marketing/tests/marketing/services/paid-kit";
import {
  document, peopleRig,
} from "../../marketing/tests/marketing/services/people-kit";
import { seedClient } from "../../pilot/src/seed";
import { sessions } from "../../pilot/src/enter";
import { answerAll, tempRun } from "../../pilot/tests/kit";
import { memoryRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import { createService } from "../src/service";
import { sending } from "./sender-kit";
import {
  decisionsOf, fakeJobs, movingClock, open, scripted, tickUntilQuiet,
} from "./kit";

export const CLIENT = "demo-bakery";
const KEY = "rim-202702-001";

/** A post and its held action, as the post maker makes them. */
async function madePost() {
  const r = await peopleRig();
  const S = r.host.ports.store;
  const put = async (name: string, more: object, key?: string) => {
    const d: any = document(name, r.client, more);
    await createCited(S, r.client,
      { ...d, key: key ?? d.key } as never);
  };
  await put("content-calendar", { status: "released", clientApproval: {
    name: "Sam Owner", role: "founder", date: "2026-12-05",
    proof: "signed in" }, release: { by: "Sam Owner", date: "2026-12-05",
    level: 1 } });
  await put("design-deliverable", {}, KEY);
  await put("copy-deliverable", { signOff: { by: "creative-director",
    date: "2026-12-05" } }, KEY);
  await marketingRecordAct(S, { client: r.client,
    piece: marketingPieceIdOf(r.client, KEY, "slot"),
    pass: "video-deliverable", n: 1, act: "export", engine: "resolve",
    device: "test", machineMs: 1, file: `${r.client}/media/a1.jpg`,
    docVersion: 1,
    profile: "instagram.carousel-item", outcome: "done",
    at: "2026-12-06T09:00:00Z" });
  await marketingMakePosts(S as never, r.client);
  const posts = await S.list(r.client, "post");
  const actions = await S.list(r.client, "action");
  if (!posts.ok || !actions.ok) throw new Error("no post");
  const post = posts.records[0]!.record;
  const action = actions.records.map((x) => x.record).find((a) =>
    a.payload.type === "post" && a.payload.ref === post.id)!;
  return { post, action };
}

/** What the makers of a returned post do: hand a new version in, say
 * theirs stays, or (the copy's maker) end without handing anything in. */
export type Makers = { does: "submit" | "unchanged" | "silent";
  /** Whose maker stays silent. */
  of?: string;
  /** A document left for the client to answer, beside the calendar. */
  keep?: string; };

export async function month(makers: Makers = { does: "submit" }) {
  const prompts: string[] = [];
  const inner = scripted();
  const session = (t: any) => {
    const s = inner(t);
    return { run: async (q: any) => {
      prompts.push(`${q.system}\n${q.first}`);
      if (makers.does === "silent" && t.step === "submit"
        && t.artifact === (makers.of ?? "copy-deliverable")) {
        return { reason: "finished", turns: 1, costMicros: 1000, usage: {
          inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
      }
      // a judge of an answer to the client says the change is made
      if (String(t.todo).includes("changeMade: true")) {
        return s.run({ ...q, dispatch: (n: string, i: unknown) =>
          q.dispatch(n, n === "signoff_decide"
            ? { ...i as object, changeMade: true } : i) });
      }
      const part = String(t.todo).includes("`unchanged`");
      if (!part || makers.does !== "unchanged") return s.run(q);
      return s.run({ ...q, dispatch: (n: string, i: unknown) =>
        q.dispatch(n, n === "artifact_submit" ? { ...i as object,
          unchanged: `${t.artifact} already reads right` } : i) });
    } };
  };
  const c = movingClock("2026-12-07T09:00:00.000Z");
  const p = await open({ clock: c.clock, folder: tempRun(),
    session: session as never });
  const d = (have: any) => decisionsOf({ decisions: have,
    choices: { settings: { arabicCheck: false } } });
  const seeded = await seedClient(p, d([]));
  if (!seeded.ok) throw new Error(seeded.message);
  await planned({ ports: p.ports } as never);
  // the rounds of changes come with the package of the paid order (5dr)
  await paidOrder({ client: CLIENT, host: { ports: p.ports } } as never,
    { package: 1 });
  let have: any = [];
  for (let i = 0; i < 14; i += 1) {
    const stop = await drive(p, d(have));
    // the calendar is left for the client to answer
    const more = answerAll(stop.waiting.filter((x) =>
      !marketingIsPieceDocument(x.artifact)
      && x.artifact !== "content-calendar"
      && x.artifact !== makers.keep), have);
    if (more.length === have.length) break;
    have = more;
  }
  const store = p.ports.store;
  const made = await madePost();
  /** One more post asked of the client, its own id. */
  const post = async (n: number) => {
    const id = randomUUID(), act = randomUUID();
    void n;
    const a = await store.create(CLIENT, "post", { ...made.post, id,
      client: CLIENT } as never);
    const b = await store.create(CLIENT, "action", { ...made.action,
      id: act, client: CLIENT, payload: { ...made.action.payload,
        ref: id }, idempotencyKey: randomUUID() } as never);
    if (!a.ok || !b.ok) throw new Error(JSON.stringify([a, b]));
    return { post: id, action: act };
  };
  /** The same post asked of the client once more, as after a remake. */
  const asksAgain = async (id: string) => {
    const act = randomUUID();
    const got = await store.get(CLIENT, "post", id);
    if (!got.ok) throw new Error(got.message);
    await store.replace(CLIENT, "post", { ...got.record,
      state: made.post.state }, got.version);
    const b = await store.create(CLIENT, "action", { ...made.action,
      id: act, client: CLIENT, payload: { ...made.action.payload,
        ref: id }, idempotencyKey: randomUUID() } as never);
    if (!b.ok) throw new Error(b.message);
    return { post: id, action: act };
  };
  const svc = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
    records: sending(memoryRecords()) });
  await tickUntilQuiet(svc);
  const session1 = sessions(p, d(have))("owner")!;
  /** Exports the files of the month's signed design, so that the
   * service's own post maker builds its post; returns how it is asked. */
  const ownPost = async () => {
    const all = await store.list(CLIENT, "document");
    const design = (all.ok ? all.records : []).map((r) => r.record)
      .find((d) => d.envelope.artifact === "design-deliverable")!;
    await files(design.key!, 1);
    const why = await marketingMakePosts(store as never, CLIENT);
    return { key: design.key!, asked: () => asked(design.key!), why };
  };
  /** The maker's export of the slot's files, the `n`th round of it. */
  const files = async (key: string, n: number) => {
    for (const platform of ["instagram", "tiktok", "facebook", "x",
      "linkedin", "snapchat"]) {
      await marketingRecordAct(store, { client: CLIENT,
        piece: marketingPieceIdOf(CLIENT, key, "slot"),
        pass: "video-deliverable", n, act: "export", engine: "resolve",
        device: "test", machineMs: 1, docVersion: n,
        file: `${CLIENT}/media/${platform}-${n}.jpg`,
        profile: `${platform}.carousel-item`, outcome: "done",
        at: "2026-12-06T09:00:00Z" });
    }
  };
  /** The post of a slot and the asking open on it. */
  const asked = async (key: string) => {
    const l = await store.list(CLIENT, "action");
    const a = (l.ok ? l.records : []).map((r) => r.record).find((x) =>
      x.item?.id === key && x.payload.type === "post"
      && ["stored", "held", "awaiting-holder"].includes(x.state));
    return a && a.payload.type === "post"
      ? { action: a.id, post: a.payload.ref } : undefined;
  };
  const designs = async () => {
    const all = await store.list(CLIENT, "document");
    return (all.ok ? all.records : []).map((r) => r.record)
      .filter((d) => d.envelope.artifact === "design-deliverable")
      .map((d) => `${d.key ?? ""} v${d.envelope.version} ${
        d.envelope.status}`);
  };
  return { p, store, prompts, post, asksAgain, ownPost, designs, files, svc,
    clock: c, session: session1,
    changes: marketingChanges(p.ports as never),
    ticks: async () => { for (let i = 0; i < 3; i += 1) {
      c.hours(1); await tickUntilQuiet(svc); } } };
}
export type Month = Awaited<ReturnType<typeof month>>;

/** Who was told of the client's words: the prompts that carry them and
 * the rows the account manager has that carry them. */
export async function reached(m: Month, words: string, from: number) {
  const rows = await m.store.list(CLIENT, "alarm");
  return { makers: m.prompts.slice(from).filter((t) =>
    t.includes(words)).length,
  asked: m.prompts.length - from,
  rows: (rows.ok ? rows.records : []).map((r) => r.record)
    .filter((a) => a.figures.includes(words)).length };
}
