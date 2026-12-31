// The stand-in client, seat and reader of the random chats.
import { MARKETING_INTAKE_SERVICES, type MarketingIntakeChatState }
  from "@payroll/contract";
import { marketingIntakeOpen, marketingReadApply, marketingReadLines,
  type MarketingStore } from "../../../src/marketing";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingAsking }
  from "../../../src/marketing/services/intake-ask-once";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";
import { marketingMustRows }
  from "../../../src/marketing/services/legal-must-rows";
import { chatRig, CLIENT } from "./intake-chat-kit";
import { valueOf } from "./list-kit";

const AT = "2026-12-07T09:00:00.000Z";
type St = MarketingIntakeChatState;
type Line = { field: string; kind: "words" | "must" | "list" | "file";
  true: string[]; bad: string[] };

const LINES: Line[] = [
  { field: "offer", kind: "words",
    true: ["Custom cakes", "Cakes for offices"],
    bad: ["later", "I will send it later", "what do you mean?", "eh?"] },
  { field: "licence", kind: "must",
    true: ["DED licence 100200", "DED licence 4432"],
    bad: ["none", "in process", "later", "applied, application 5567"] },
  { field: "language", kind: "list", true: ["english", "arabic"],
    bad: ["Urdu", "both of them", "later"] },
  { field: "logoFiles", kind: "file", true: ["our logo file"],
    bad: ["we will send it", "it is on our van", "later"] },
];
// a true answer comes often, so the door does open
const PUT = ["true", "true", "true", "true", "true", "true", "bad",
  "bad", "yes", "no", "question",
  "refuse", "correct", "repeat", "takeback", "retry", "restart",
  "second"] as const;

/** A small seeded generator. */
const rng = (seed: number) => {
  let a = seed * 2654435761 >>> 0;
  return (n: number) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
    return ((t ^ t >>> 14) >>> 0) % n;
  };
};

/** What the client truly gave on a line, and what they insisted on. */
type Truth = { now?: string | undefined; insisted: Set<string>;
  said: string[]; unmet: number; silent: number };

function fresh(service: string, order: string): St {
  const st: any = { client: CLIENT, order, service, sector: "food-drink",
    status: "open", floor: {}, turns: [], uploads: [], benchmarks: [],
    brief: {}, briefVersion: 1, startedAt: AT, assetsMissing: { copy:
      false, photos: false, logo: false }, deliverables: { list: ["x"],
      sha256: "a".repeat(64), confirmedSha256: "a".repeat(64),
      confirmedAt: AT } };
  return st;
}

/** Every line but the played ones, already in hand and read. */
function filled(service: string, order: string, played: string[]) {
  const st = fresh(service, order);
  for (let n = 0; n < 4; n += 1) {
    for (const f of marketingIntakeOpen(st)) {
      if (played.includes(f) || !marketingIntakeLine(st.service, f)) {
        continue;
      }
      st.floor[f] = { value: valueOf(st.service, f), at: AT, said: "0" };
    }
  }
  return ruled(st, new Map());
}

/** The closing reader, by the truth. */
function ruled(st: St, truth: Map<string, Truth>): St {
  const lines = marketingReadLines(st);
  if (lines.length === 0) return st;
  const r = marketingReadApply(st, lines.map((l) => {
    const t = truth.get(l.field);
    if (!t) return { field: l.field, whole: true };
    if (t.now === undefined) {
      return t.insisted.has(l.saved) ? { field: l.field, whole: true }
        : { field: l.field, whole: false, missing: "their answer" };
    }
    // words of their own reply may change it; a junk value is not whole
    return l.reply !== undefined || l.saved === t.now
      || t.insisted.has(l.saved)
      ? { field: l.field, whole: true,
        value: t.insisted.has(l.saved) ? l.saved : t.now }
      : { field: l.field, whole: false, missing: "their answer" };
  }));
  if ("error" in r) throw new Error(r.error);
  return { ...r.state, review: { enough: true, gaps: [], later: [],
    by: "account-manager", briefVersion: 1, scenario: "new", at: AT,
    whole: r.whole } };
}

const openOf = (st: St, played: Line[]) => {
  const open = new Set(marketingIntakeOpen(st));
  return played.filter((l) => open.has(l.field) || !st.floor[l.field]);
};

/** Turns seen with the door open, so the first rule is truly tried. */
export const seen = { open: 0 };

export async function play(seed: number): Promise<string | undefined> {
  const pick = rng(seed);
  const service = MARKETING_INTAKE_SERVICES[
    pick(MARKETING_INTAKE_SERVICES.length)]!;
  const lines = LINES.filter((l) => marketingIntakeLine(service, l.field)
    && (l.kind !== "file"
      || marketingIntakeLine(service, l.field)!.waitsFor !== undefined));
  const store: MarketingStore = (await chatRig([], [])).r.ports.store;
  let order = 1;
  const start = () => ({ st: filled(service, `o-${order}`,
    lines.map((l) => l.field)), truth: new Map<string, Truth>(lines.map(
    (l) => [l.field, { insisted: new Set<string>(), said: [], unmet: 0,
      silent: 0 }])) });
  let { st, truth } = start();
  let line = lines[pick(lines.length)]!;
  let last: { st: St; turn: any } | undefined;
  const log: string[] = [];
  const fail = (what: string) => `${what} [${service} ${log.join(" / ")}]`;
  for (let n = 0; n < 18; n += 1) {
    const move = PUT[pick(PUT.length)]!;
    if (move === "second") {
      order += 1;
      ({ st, truth } = start());
      last = undefined;
      log.push("second order");
      continue;
    }
    if (move === "restart") {
      st = JSON.parse(JSON.stringify(st));
      continue;
    }
    if (move === "retry") {
      if (!last) continue;
      const again = marketingFloorOf(last.st, last.turn, AT);
      await marketingMustRows(store, { ...last.st, floor: again.floor,
        musts: again.musts } as St, AT);
      continue;
    }
    if (pick(3) === 0) line = lines[pick(lines.length)]!;
    const t = truth.get(line.field)!;
    const held = st.sentBack?.[line.field]?.value;
    const words = move === "true" || move === "correct"
      ? line.true[pick(line.true.length)]!
      : move === "bad" ? line.bad[pick(line.bad.length)]!
        : move === "repeat" ? t.said.at(-1) ?? line.bad[0]!
          : move === "takeback" ? "take that back, it is wrong"
            : move === "question" ? ["what do you mean?", "eh?", "why?"]
              [pick(3)]! : move === "refuse" ? "I will not say"
              : move;
    log.push(`${line.field}:${words}`);
    const ask = `About ${line.field}${held ? `, you said "${held}"` : ""}?`;
    st = { ...st, turns: [...st.turns,
      { from: "agent", text: ask, at: AT },
      { from: "client", text: words, at: AT }],
    ...(held ? { askedBack: { field: line.field,
      turn: st.turns.length } } : {}) };
    const real = line.true.includes(words);
    if (real) t.now = words;
    else if (move === "takeback") {
      t.now = undefined;
      t.insisted.clear();
    } else if (line.kind === "words" && (t.said.at(-1) === words
      || move === "yes" && held !== undefined)) {
      t.insisted.add(held ?? words);
    }
    t.said.push(words);
    if (real && line.kind === "file") {
      st = { ...st, uploads: [{ name: "logo.svg", ref: "evidence/logo",
        read: true, summary: "Their logo.", at: AT }] };
    }
    // the seat records their words, or "yes", or resends what was held
    const value = move === "yes" || move === "no" || move === "question"
      ? [words, held ?? words, "yes"][pick(3)]! : words;
    const turn = { say: "", floor: [{ field: line.field, value,
      ...(real && line.kind === "file" ? { file: "evidence/logo" } : {}) }],
    ...(held ? { asksBack: line.field } : {}) };
    last = { st, turn };
    const r = marketingFloorOf(st, turn as never, AT);
    st = { ...st, floor: r.floor, sentBack: r.sentBack,
      ...(r.musts ? { musts: r.musts } : {}),
      ...(r.askedLogo ? { askedLogo: r.askedLogo } : {}),
      askedBack: marketingAsking(st, r.sentBack, undefined) } as St;
    await marketingMustRows(store, st, AT);
    const told = r.problems.join(" ").includes(line.field)
      || r.problems.join(" ").includes("is this your logo")
      || st.floor[line.field]?.toRead !== undefined;
    st = ruled(st, truth);
    const open = openOf(st, lines);
    // 1: the door is open only on true values of this order
    if (marketingIntakeOpen(st).length === 0
      && marketingReadLines(st).length === 0) {
      seen.open += 1;
      for (const l of lines) {
        const v = st.floor[l.field]?.value;
        const k = truth.get(l.field)!;
        const ok = l.kind === "file" ? k.now !== undefined
          : v === k.now || v !== undefined && k.insisted.has(v);
        if (!ok) return fail(`door open on a ${l.kind} line not given`);
      }
    }
    // 2: a true value given is not lost unless they changed it
    for (const l of lines) {
      const k = truth.get(l.field)!;
      if (k.now !== undefined && l.kind !== "file"
        && st.floor[l.field]?.value !== k.now
        && !(st.floor[l.field]?.value !== undefined
          && k.insisted.has(st.floor[l.field]!.value))) {
        return fail(`a true ${l.kind} value lost`);
      }
    }
    // 3: unmet twice on a must: told, and one open row
    const still = open.some((l) => l.field === line.field);
    if (still && !real && move !== "takeback") t.unmet += 1;
    if (!still) t.unmet = 0;
    if (line.kind === "must" && t.unmet >= 2) {
      const got = await store.list(CLIENT, "task", (x) =>
        x.state === "waiting-for-person"
        && x.todo.includes(`(order o-${order})`)
        && x.todo.includes("licence"));
      if (!got.ok) throw new Error(got.message);
      if (got.records.length !== 1) {
        return fail(`must unmet twice with ${got.records.length} open rows`);
      }
    }
    // 4: no line stays open turn after turn with nobody told
    t.silent = still && !told ? t.silent + 1 : 0;
    if (t.silent >= 6) return fail(`a ${line.kind} line silent six turns`);
  }
  return undefined;
}
