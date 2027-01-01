// The seats of the hard website order: each checker is silent once and
// says no once, each maker is silent once and refuses once, the ruler
// changes its ruling once; the clock moves in ten-minute steps. Copied
// into tests/journeys by website-hard.py. No paid call, no model call.
import fs from "node:fs";
import { vi } from "vitest";
import { queuedMessages } from "../../packages/worker-service/src";
import { pointedReply } from "../../tools/lib/points-testkit.mjs";
import { had, ruled, tookIt } from "../../tools/lib/had-testkit.mjs";

const LOG = () => process.env.OUT!;
const seen = new Map<string, number>();
let now = () => "";
const put = (x: object) => fs.appendFileSync(LOG(),
  `${JSON.stringify({ at: now(), ...x })}\n`);

// read from where website-hard.py copies this file
const { models } = JSON.parse(fs.readFileSync(
  new URL("../../org/runtime.json", import.meta.url), "utf8"));
const said = (text: string) => ({ text, costUsd: 0,
  model: models["account-manager"] as string });
const no = (w: string) => said(JSON.stringify({ score: 40, words: w,
  adjustments: [{ what: w, where: "the first screen", rule: "the bar" }] }));

type Q = { system?: string; task?: string; unit?: string; step?: string };

/** Which seat a model call is, and whether it makes or checks. */
export function seatOf(q: Q): { who: string; makes: boolean } | null {
  const t = q.task ?? "";
  if (t.includes("You did not write this plan")) {
    return { who: "plan-reviewer", makes: false };
  }
  if (t.includes("You did not write this module")) {
    return { who: "module-reviewer", makes: false };
  }
  if (t.includes('"stands"')) return { who: "ruler", makes: false };
  if (t.includes('{"settled":true|false')) {
    return { who: "asker", makes: false };
  }
  if (/Before any technique|Plan the live 3D|Name the four moments/
    .test(t)) return { who: "planner", makes: true };
  if (q.unit) return { who: "designer", makes: true };
  if (/Web Developer/.test(q.system ?? "")) {
    return { who: "builder", makes: true };
  }
  const head = (q.system ?? "").slice(0, 40);
  if (head.startsWith("You write one image prompt")) {
    return { who: "prompt-writer", makes: true };
  }
  if (head.startsWith("You are the generation specialist")) {
    return { who: "second-reader", makes: true };
  }
  return { who: `other: ${head || t.slice(0, 40)}`, makes: false };
}

const NO: Record<string, (t: string) => ReturnType<typeof said>> = {
  "plan-reviewer": () => no("The plan leaves the visitor nothing to do."),
  "module-reviewer": () => no("The module does not answer a tap."),
  asker: (t) => said(pointedReply(t, JSON.stringify({ settled: false,
    words: "It is not there yet: the headline is still missing." }))),
  ruler: () => said(JSON.stringify({ stands: false,
    words: "Put the headline on the first screen." })),
  planner: () => said("I cannot plan this: the brief names no product."),
  designer: () => said("I cannot design this unit as asked."),
  builder: () => said("I cannot build the page as asked."),
  "prompt-writer": () => said("I cannot write that prompt."),
  "match-judge": () => said(JSON.stringify({ verdict: "differs",
    note: "the headline differs from the picture" })),
};

const YES = JSON.stringify({ settled: true, words: "I have it." });
let rulings = 0;

/** A talk question answered in its own form, or null: the manager rules
 * against the work once and changes that ruling the next time. */
function talking(t: string) {
  if (/"takeBack"/.test(t)) return said(tookIt("I take it back."));
  if (/"stands"/.test(t)) {
    const stands = ++rulings > 1;
    put({ ruling: rulings, stands });
    return said(ruled(stands ? "It stands as it is."
      : "Put the headline on the first screen.", stands));
  }
  if (/"confirmed"/.test(t)) return said(had("I have it and do it."));
  if (t.includes('{"settled":true|false')) {
    return said(pointedReply(t, YES));
  }
  return null;
}

/** One call of `who`: silent the first time, its no the second. */
async function fault<T>(who: string, task: string, run: () => Promise<T>) {
  const n = (seen.get(who) ?? 0) + 1;
  seen.set(who, n);
  const only = process.env.ONLY;
  const how = process.env.HOW ?? "both";
  const planted = !only || only.split(",").includes(who);
  if (planted && n === 1 && how !== "no") {
    put({ who, what: "silent (the call is lost)" });
    throw new Error(`the ${who} gave no answer`);
  }
  if (planted && NO[who] && how !== "silent"
    && n === (how === "no" ? 1 : 2)) {
    put({ who, what: "said no / refused" });
    // the seat's own call, with other words: a real answer has its call id
    const real = await run() as object;
    return { ...real, text: NO[who]!(task).text } as T;
  }
  put({ who, what: "answered", task: task.slice(0, 80) });
  return run();
}

/** A builder told its page differs builds another one: a recorded page
 * that never changes would hold every ruling as "no new work". */
function mended(q: Q, r: any) {
  if (!/compared with the picture the client approved/.test(q.task ?? "")
    || typeof r?.text !== "string") return r;
  put({ who: "builder", what: "built another page on the differences" });
  return { ...r, text: r.text.includes('"css":""')
    ? r.text.replace('"css":""', '"css":"h1{letter-spacing:0.01em}"')
    : r.text.replace("<h1>", "<h1>New: ") };
}

/** The walk's seams, each call of which is planted. */
export function hard(o: any) {
  const { ask, matchAsk, studiesAsk, image, arabicGate } = o;
  o.ask = (q: Q, ...r: unknown[]) => {
    const s = seatOf(q);
    return fault(s!.who, q.task ?? "",
      async () => talking(q.task ?? "")
        ?? mended(q, await ask(q, ...r)));
  };
  o.studiesAsk = (q: Q) => fault(seatOf(q)?.who ?? "studies",
    q.task ?? "", () => studiesAsk(q));
  // the comparing seat also speaks on the talk about its comparison
  o.matchAsk = (q: Q) => {
    const talk = q.step === "talk";
    const who = !talk ? "match-judge"
      : /"stands"/.test(q.task ?? "") ? "ruler" : "build-talker";
    return fault(who, q.task ?? "",
      async () => (talk && talking(q.task ?? "")) || matchAsk(q));
  };
  o.image = (...a: unknown[]) => fault("picture-model", "",
    () => image(...a));
  o.arabicGate = (...a: unknown[]) => fault("arabic-editor", "",
    async () => arabicGate(...a));
  return o;
}

/** Ten-minute steps, and every talk's state as it changes. */
export function watch(s: any, w: any, client: string, rec: any) {
  now = () => w.h.time.iso().slice(5, 19);
  // in production the tools' Date and the store's clock are one clock
  vi.useFakeTimers({ toFake: ["Date"] });
  const line = () => vi.setSystemTime(new Date(w.h.time.iso()));
  const add = w.clock.add.bind(w.clock);
  w.clock.add = (ms: number) => { add(ms); line(); };
  line();
  const kept = new Set<string>();
  const talks = () => {
    const all = fs.readdirSync(w.ordersDir,
      { recursive: true }) as string[];
    for (const f of all.filter((n) => n.endsWith(".json"))) {
      let d: any;
      try {
        d = JSON.parse(fs.readFileSync(`${w.ordersDir}/${f}`, "utf8"));
      } catch { continue; }
      // the held rows, on the order or beside it
      if (/(order|held)\.json$/.test(f)) {
        for (const x of Array.isArray(d.approvals) ? d.approvals : []) {
          once({ held: x.matter ?? x.step ?? x.talk, state: x.state
            ?? x.status ?? "open", seat: x.seat,
            why: String(x.why ?? x.reason ?? "").slice(0, 200) });
        }
      }
      for (const t of Array.isArray(d) ? d
        : d.talks ?? d.record?.talks ?? []) {
        const last = t.turns?.at(-1);
        const key = `${f} ${t.id} ${t.state} ${t.turns?.length}`;
        if (kept.has(key)) continue;
        kept.add(key);
        put({ talk: t.id, channel: t.channel, opener: t.opener, to: t.to,
          state: t.state, turns: t.turns?.length, last: last
            && `${last.by} ${last.kind}: ${last.text.slice(0, 250)}` });
      }
    }
  };
  const once = (x: object) => {
    const key = JSON.stringify(x);
    if (!kept.has(key)) { kept.add(key); put(x); }
  };
  // client notices and held rows, each as it first appears
  const kept_ = async () => {
    for (const m of await queuedMessages(rec, client)) {
      once({ notice: m.key, en: m.en.slice(0, 160) });
    }
    const rows = await w.db.query("select value from host_kv where area = "
      + "'svc/senior-queue'");
    for (const r of rows.rows) {
      const v = JSON.parse(String(r.value));
      once({ row: v.kind, status: v.status ?? v.state,
        subject: v.subject ?? v.id });
    }
  };
  const tick = s.tick.bind(s);
  s.tick = async (h = 0) => {
    const r = await tick(h === 1 ? 1 / 6 : h);
    talks();
    for (const x of r ?? []) once({ job: x.slot, state: x.state,
      why: String(x.why ?? "").slice(0, 900) });
    await kept_();
    return r;
  };
  const advance = s.advance.bind(s);
  s.advance = (max = 12) => advance(max * 4);
  return async () => { talks(); await kept_(); };
}
