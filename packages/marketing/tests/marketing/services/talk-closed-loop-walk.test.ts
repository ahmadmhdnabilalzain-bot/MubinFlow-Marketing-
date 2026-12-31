// One invented client, one store, the real tool host: a meeting, a
// question with a refused answer, a hand-over sent back with a question,
// an escalation and an overridden point. Delivery is asked after each;
// then the same with one confirmation withheld. Seats are scripted.
import { writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { marketingTalkHold } from "../../../src/marketing";
import { marketingToolHost } from "./pointed-host";
import { CLIENT, DATE, runFor, storeDoc } from "./m2a-kit";
import {
  callIdeas, closeMeeting, confirmDecisions, meetingRig, talksOf, walk,
} from "./mt1-kit";
import { answer, asked, call, close, talkOf, type Rig }
  from "./talk-kit";
import { ART, REVIEWER, decide, note, review, talks }
  from "./talk-share-b-kit";

const log: string[] = [];
const ok = (a: { ok: boolean; message: string }) =>
  expect(a.ok, a.message).toBe(true);

async function rig(name: string) {
  const base = await meetingRig(undefined, { silentClose: true });
  await storeDoc(base, ART, 1, "in-review", {}, CLIENT, true);
  const r = { ...base, tools: marketingToolHost(base.ports, base.flagger,
    { answerChars: 10_000_000 }) } as unknown as Rig;
  const say = async (what: string) => {
    const hold = await marketingTalkHold(r.ports.store, CLIENT);
    log.push(`${name} | ${what} | delivery: ${hold ?? "free"}`);
    return hold;
  };
  const told = async (id: string, who: string) =>
    ok(await answer(r, id, who, "Said."));
  const shut = async (id: string, who: string, settled = true) =>
    ok(await close(r, id, who, settled,
      settled ? "Taken." : "Not yet."));
  return { r, say, told, shut };
}
type World = Awaited<ReturnType<typeof rig>>;

async function meeting(w: World, confirmLast: boolean) {
  const r = w.r as never;
  const { id } = await callIdeas(r);
  await walk(r, { only: ["meeting-notes"] });
  ok(await closeMeeting(r, id));
  await w.say("meeting: decisions proposed");
  await confirmDecisions(r, id);
  const acts = await talksOf(r, "meeting-action");
  for (const [n, a] of acts.entries()) {
    await w.told(a.id, a.to);
    if (confirmLast || n < acts.length - 1) await w.shut(a.id, a.asker);
  }
  await w.say("meeting: actions reported");
  return acts.at(-1)!.id;
}

async function question(w: World) {
  const q = await asked(w.r);
  await w.told(q.id, "marketing-strategist");
  await w.shut(q.id, "copywriter", false);
  await w.say("question: the first answer refused");
  await w.told(q.id, "marketing-strategist");
  await w.shut(q.id, "copywriter");
}

async function handOver(w: World) {
  await storeDoc(w.r, "creative-direction", 1, "signed-off",
    { signOff: { by: "account-manager", date: DATE } });
  const h = await runFor(w.r, "copywriter", "start", "copy-deliverable");
  ok(await call(h.host, "artifact_read",
    { artifact: "creative-direction" }));
  const l = await w.r.ports.store.list(CLIENT, "consult", (c) =>
    c.channel === "hand-over" && c.asker === "copywriter");
  const id = l.ok ? l.records[0]!.record.id : "";
  // the first word goes from the task that reads the document
  ok(await call(h.host, "talk_close",
    { talk: id, settled: false, words: "Which tone?" }));
  await w.say("hand-over: sent back with a question");
  await w.told(id, (await talkOf(w.r, id)).to);
  await w.shut(id, "copywriter");
}

async function escalation(w: World) {
  const h = await runFor(w.r, "copywriter", "start", "copy-deliverable");
  const e = await call(h.host, "escalate", { to: "creative-director",
    reason: "conflict", summary: "Two directions disagree.",
    urgent: false });
  ok(e);
  const id = e.output.talk as string;
  await w.told(id, "creative-director");
  await w.say("escalation: answered");
  await w.shut(id, "copywriter");
}

async function override(w: World) {
  const r = w.r as never;
  ok(await review(r, 1, { points: [note("p-2")] }));
  ok(await decide(r, 1, "pass",
    { items: [{ item: "Kept for later.", point: "p-2" }] }));
  const t = (await talks(r, "override"))[0]!;
  await w.say("override: the reviewer told");
  await w.shut(t.id, REVIEWER);
}

/** Every receiver the walk did not run confirms its own hand-over. */
async function handOvers(w: World) {
  const l = await w.r.ports.store.list(CLIENT, "consult", (c) =>
    c.channel === "hand-over" && c.state !== "confirmed");
  for (const { record } of l.ok ? l.records : []) {
    const h = await runFor(w.r, record.asker, "start", "consult");
    ok(await call(h.host, "talk_close", { talk: record.id,
      settled: true, words: "Received and usable." }));
  }
}

async function walked(name: string, confirmLast: boolean) {
  const w = await rig(name);
  const last = await meeting(w, confirmLast);
  for (const step of [question, handOver, escalation, override]) {
    await step(w);
  }
  await handOvers(w);
  const l = await w.r.ports.store.list(CLIENT, "consult");
  const all = l.ok ? l.records.map((x) => x.record) : [];
  for (const t of all) {
    log.push(`${name} | talk ${t.channel}: ${t.asker} -> ${t.to} `
      + `[${t.state}] ` + t.turns.map((x) => x.kind).join(","));
  }
  return { hold: await w.say("end"), all, last };
}

describe("the closed loop, walked", () => {
  it("frees delivery only with every talk confirmed", async () => {
    const got = await walked("all confirmed", true);
    expect(got.all.filter((t) => t.state !== "confirmed")).toEqual([]);
    expect(got.hold).toBeNull();
  }, 60000);
  it("holds delivery with one confirmation withheld", async () => {
    const got = await walked("one withheld", false);
    expect(got.all.filter((t) => t.state !== "confirmed")
      .map((t) => t.id)).toEqual([got.last]);
    expect(got.hold).toContain(got.last);
  }, 60000);
  afterAll(() => {
    if (process.env.TALK_PROOF) {
      writeFileSync(process.env.TALK_PROOF, `${log.join("\n")}\n`);
    }
  });
});
