// Share N's channels, each run through its real function the three ways
// the talk list asks of it: unconfirmed, confirmed, and past the third
// round. Model seats are scripted; every rule is the real one.
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import {
  marketingTalkHeld, marketingTalkMemory, type MarketingTalk,
  type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import { marketingArabicApproved } from "@payroll/marketing-arabic-gate";
import { readPanel, type PanelOptions } from "@payroll/marketing-reader-panel";
import {
  marketingFloorJudge, marketingIntakeAsked,
  marketingIntakeJudged, marketingTalkHold,
  type MarketingFloorJudgeDeps, type MarketingIntakeRuler,
} from "../../../src/marketing";
import {
  CLEAN, failing, LINES, NOW, PASS, rewrite, seat,
} from "../../../../arabic-gate/tests/kit";
import {
  back, finding, pass, PIECE, recorded, same, type Script,
} from "../../../../reader-panel/tests/kit";
import { CLIENT, m2aRig } from "./m2a-kit";
import { ask, judge, make, maker, mkRig, reviewer } from "./mk-kit";
import { close, moveOf, call, talkOf, type Rig } from "./talk-kit";

export type Shown = { block: string[]; confirmed?: MarketingTalk;
  third?: MarketingTalk };
// on or after the cut of void verdicts, so a verdict counts
const AT = "2026-12-26T09:00:00.000Z";

export const RULER: MarketingTalkSeats = pointedSeats({
  rule: async () => "Keep it back; mend it next week.",
  have: async (who) => ({ confirmed: true,
    words: `${who} has the ruling and goes on.` }),
});

// ---- intake-review ----
export const INTAKE_RULER: MarketingIntakeRuler = pointedSeats({
  rule: async () => ({ enough: true, words: "Go on as it is." }),
  have: RULER.have,
});
export async function intakeRound(r: Rig, enough: boolean, n: number,
  ruler?: MarketingIntakeRuler, at = AT) {
  const c = { client: CLIENT, order: "ord-1", at,
    work: { draft: n } };
  const { open } = await marketingIntakeAsked(r.ports.store,
    { ...c, words: `I named the audience, version ${n}.` });
  const j = await marketingIntakeJudged(r.ports.store, { ...c, enough,
    made: `I named the audience, version ${n}.`,
    words: enough ? "The audience is named now." : "Still no audience.",
    gaps: enough ? [] : ["no audience is named"],
    draft: "the draft brief", form: ["The client typed: families"] },
  ruler);
  return { ...j, open };
}
export async function intakeTalk(r: Rig) {
  const l = await r.ports.store.list(CLIENT, "consult",
    (t) => t.channel === "intake-review");
  if (!l.ok) throw new Error(l.message);
  return l.records[0]!.record;
}
export async function intakeProbe(): Promise<Shown> {
  const r = await m2aRig();
  await intakeRound(r, false, 1);
  const block = [await marketingTalkHold(r.ports.store, CLIENT) ?? ""];
  await intakeRound(r, true, 2);
  const s = await m2aRig();
  for (let n = 1; n <= 4; n += 1) {
    await intakeRound(s, false, n, INTAKE_RULER);
  }
  return { block, confirmed: await intakeTalk(r),
    third: await intakeTalk(s) };
}

// ---- attempt-judge ----
export const ATTEMPT_MAKER = "generation-specialist";
export const ATTEMPT_JUDGE = "quality-reviewer";

/** A made attempt, refused: the talk the refusal opened. */
export async function refusedAttempt() {
  const r = await mkRig();
  const m = await maker(r);
  ask(await m.call("media_make", make("still-one", "key-talk-1")));
  const q = await reviewer(r);
  ask(await q.call("media_make", judge("still-one", 1, "refuse",
    { note: "Cold light" })));
  const l = await r.ports.store.list(CLIENT, "consult",
    (t) => t.channel === "attempt-judge");
  if (!l.ok) throw new Error(l.message);
  return { r, m, q, id: l.records[0]!.record.id };
}
/** The maker's second attempt, from its own task of the talk. */
export async function remake(r: Awaited<ReturnType<typeof mkRig>>,
  id: string) {
  const at = await moveOf(r as never, id, ATTEMPT_MAKER);
  return ask(await at.host.call("media_make", make("still-one",
    "key-talk-2", { redo: { replaces: 1, why: "Cold light" },
      words: "I warmed the light in the prompt." })));
}
export async function attemptProbe(): Promise<Shown> {
  const a = await refusedAttempt();
  const block = [await marketingTalkHold(a.r.ports.store, CLIENT) ?? ""];
  await remake(a.r, a.id);
  ask(await a.q.call("media_make", judge("still-one", 2, "accept",
    { words: "The light is warm now." })));
  const b = await refusedAttempt();
  const rig = b.r as never as Rig;
  await remake(b.r, b.id);
  ask(await b.q.call("media_make", judge("still-one", 2, "refuse",
    { note: "Still cold" })));
  // no attempt is left in the plan: the maker answers in words
  const say = async (by: string, n: string) => call((await moveOf(rig,
    b.id, by)).host, "consult_answer", { consult: b.id, answer: n,
    ...((await talkOf(rig, b.id)).ruler === by ? { stands: true } : {}) });
  for (const n of ["The light is warm.", "Look again, it is warm."]) {
    await say(ATTEMPT_MAKER, n);
    await close(rig, b.id, ATTEMPT_JUDGE, false, "No: it is cold.");
  }
  await say((await talkOf(rig, b.id)).ruler!, "Use it warm in edit.");
  await close(rig, b.id, ATTEMPT_JUDGE, true);
  await close(rig, b.id, ATTEMPT_MAKER, true);
  return { block, confirmed: await talkOf(a.r as never, a.id),
    third: await talkOf(rig, b.id) };
}

// ---- floor-judge ----
const enc = new TextEncoder();
const cap = (who: string) => ({ files: ["desktop.png", "phone.png",
  "film.mp4"].map((name) => ({ name, bytes: enc.encode(who) })),
measures: { lcpMs: 1000, loadMs: 2000 } });
const POINTS = ["type", "colour", "layout", "navigation", "imagery",
  "motion", "interaction", "clarity", "phone"];
/** A judge that scores ours `n` and every floor site 6. */
const floorDeps = (n: number): MarketingFloorJudgeDeps => ({
  capture: async (url) => cap(url), shuffle: <T,>(x: T[]) => x,
  now: () => AT,
  judge: async ({ files }) => {
    const out: Record<string, unknown> = {};
    const reskin: Record<string, unknown> = {};
    for (const f of files) {
      const who = new TextDecoder().decode(f.bytes);
      const score = who === "ours" ? n : 6;
      out[f.name[0]!] = { originality: score,
        ...Object.fromEntries(POINTS.map((p) => [p, score])) };
      if (who !== "ours") reskin[f.name[0]!] = { yes: false };
    }
    return { text: JSON.stringify({ ...out, reskin,
      words: "A holds up best; the rest read alike." }), costUsd: 0,
      model: "gemini-test" };
  } });
export const floorRound = (round: number, score: number,
  more: Partial<MarketingFloorJudgeDeps>) => marketingFloorJudge(
  { ...floorDeps(score), ...more }, { job: "INT-floor", kind: "page",
    subject: "v1", round, sector: "software", ours: cap("ours"),
    words: `I set the type and spacing, round ${round}.` });
export async function floorProbe(): Promise<Shown> {
  const talks = marketingTalkMemory();
  const first = await floorRound(1, 5, { talks });
  const block = [marketingTalkHeld([first.talk]) ?? ""];
  const good = await floorRound(2, 9, { talks });
  const shelf = marketingTalkMemory();
  let last = first;
  // three judgings are all the gate has: then it goes up
  for (let n = 1; n <= 3; n += 1) {
    last = await floorRound(n, 5, { talks: shelf, seats: RULER });
  }
  return { block, confirmed: good.talk!, third: last.talk! };
}

// ---- arabic-approve ----
const line = (n: number) => rewrite("a",
  `سجّل الدخول إلى حسابك على جودادي الآن ${"مرة ".repeat(n)}.`);
export const arabicRun = (editor: string[], more: {
  ruler?: ReturnType<typeof seat> } = {}) => marketingArabicApproved(
  { subject: "talk-n", lines: LINES }, {
    editor: seat("arabic-editor", "sonnet", editor),
    second: seat("second", "opus", [PASS]),
    writer: seat("writer", "sonnet", [line(1), line(2), line(3)]),
    now: NOW, runTools: async () => CLEAN, ...more });
export async function arabicProbe(): Promise<Shown> {
  const held = await arabicRun([failing("a")]);
  const good = await arabicRun([failing("a"), PASS]);
  const up = await arabicRun([failing("a")], { ruler: seat(
    "creative-director", "opus",
    ['{"stands": false, "words": "The text stays held."}']) });
  return { block: [marketingTalkHeld(held.record.talks ?? []) ?? ""],
    confirmed: good.record.talks![0]!,
    third: up.record.talks![0]! };
}

// ---- reader-panel ----
const NO = { verdict: "failed", words: "Stiff.",
  findings: [finding("none", 2, "قهوة")] };
export const panelRun = (editorFails: number,
  more: Partial<PanelOptions> = {}) => {
  const s: Script = (w, n) => w === "back-translation" ? back()
    : w === "compare" ? same
      : w === "editor" && n <= editorFails ? NO : pass;
  return readPanel(PIECE, { client: "demo", session: recorded(s),
    model: "m-test",
    now: () => new Date(AT),
    rewrite: async () => ({ lines: [...PIECE.lines],
      words: "I changed it." }), ...more });
};
const editorTalk = (ts: MarketingTalk[] | undefined) =>
  ts?.find((t) => t.asker === "arabic-editor");
export async function panelProbe(): Promise<Shown> {
  const held = await panelRun(9);
  const good = await panelRun(1);
  const up = await panelRun(9, { ruler: RULER });
  return { block: [marketingTalkHeld(held.talks) ?? ""],
    confirmed: editorTalk(good.talks)!,
    third: editorTalk(up.talks)! };
}

export const N_PROBES = {
  "intake-review": intakeProbe, "attempt-judge": attemptProbe,
  "floor-judge": floorProbe, "arabic-approve": arabicProbe,
  "reader-panel": panelProbe,
};
