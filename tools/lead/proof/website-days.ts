// Forty days of one website order: the client does their part at each
// turn, one seat is silent for the first five days. Copied into
// tests/journeys of a throwaway tree. No paid call, no model call.
// PLANT: none judge maker builder. CLOSE: none goon page.
// BACK: silent days (5). DAYS: length (40). RESTART: the day of a new
// host over the same store. TWO=1: two passes at once. SKEW: machine
// clock days from the order's. ANSWER_AT: a go-on while still silent.
// PLAIN=1: the part fails and does not merely stay silent. PASSES: job
// passes a day (6).
import fs from "node:fs";
import { queuedMessages } from "../../packages/worker-service/src";
import { jobRowsStep } from "../../packages/host-prod/src/job-rows-step";
import { finishItem, listQueue } from
  "../../packages/host-prod/src/team-queue";
import { marketingAnswerAlarm } from
  "../../packages/marketing/src/marketing/services/figures-learning";
import { shownCards } from "./website-cards";

const DAY = 24 * 3_600_000;
const PLANT = process.env.PLANT ?? "none";
const CLOSE = process.env.CLOSE ?? "none";
const clock = { back: 0, now: () => 0 };
const BACK = Number(process.env.BACK ?? 5);
const DAYS = Number(process.env.DAYS ?? 40);
const ANSWER_AT = Number(process.env.ANSWER_AT ?? 0);
const SKEW = Number(process.env.SKEW ?? 0);
const RESTART = Number(process.env.RESTART ?? 0);
const TWO = process.env.TWO === "1";
const n = { images: 0, builds: 0, judged: 0 };
const PLAIN = process.env.PLAIN === "1";

const silent = (who: string) => PLANT === who && clock.now() < clock.back;
const gone = (who: string) => {
  if (silent(who)) {
    throw Object.assign(new Error(`the ${who} gave no answer`),
      PLAIN ? {} : { noAnswer: true });
  }
};

/** The website seams, each of which may be silent. */
export function planted(o: any) {
  const { ask, matchAsk, image, cards } = o;
  o.ask = async (q: any, ...r: unknown[]) => {
    if (/Web Developer/.test(q.system)) { gone("builder"); n.builds++; }
    return ask(q, ...r);
  };
  if (matchAsk) {
    o.matchAsk = async (...a: unknown[]) => {
      gone("judge");
      n.judged++;
      return matchAsk(...a);
    };
  }
  if (image) o.image = async (...a: unknown[]) => {
    gone("maker");
    n.images++;
    return image(...a);
  };
  if (cards?.image) o.cards = new Proxy(cards, { get: (t, k) => k
    === "image" ? async (...a: unknown[]) => {
      gone("maker");
      n.images++;
      return t.image(...a);
    } : (t as any)[k] });
  count(o);
  return o;
}

/** Every seat call, by seam and by the seat asked. */
const asked: Record<string, number> = {};
function count(o: any) {
  const who = (a: any[]) => {
    const m = /You are (?:the |an? )?([^.,\n]{3,40})/.exec(
      String(a[0]?.system ?? ""));
    return m ? `:${m[1]}` : `:[${String(a[0]?.system ?? a[0]?.task ?? "")
      .replace(/\s+/g, " ").slice(0, 70)}]`;
  };
  for (const k of ["ask", "studiesAsk", "arabicGate", "matchAsk",
    "momentsCheck", "clip", "interact", "trial", "image"]) {
    const f = o[k];
    if (typeof f !== "function") continue;
    o[k] = (...a: any[]) => {
      const key = k + who(a);
      asked[key] = (asked[key] ?? 0) + 1;
      return f(...a);
    };
  }
}


type Order = { w: any; s: any; client: string; job: string; rec: any;
  restart: () => Promise<void> };

/** The machine's own clock, set days apart from the order's. */
function skew(days: number) {
  const Real = Date;
  const off = days * DAY;
  globalThis.Date = class extends Real {
    constructor(...a: any[]) {
      if (a.length) super(...(a as [string]));
      else super(Real.now() + off);
    }
    static now() { return Real.now() + off; }
  } as DateConstructor;
}

/** What the client does at this step; true once delivered. */
async function clientTurn({ s, job }: Order, at: string) {
  if (at === "pick") {
    const shown = shownCards(s.file());
    await s.pick(shown[2]!, "Warmer colours, please", shown);
  } else if (at === "approve") {
    await s.approve(job);
    await s.chooseZip(job);
    await s.siteBar(job);
  } else if (at === "hosting" || at === "handover") {
    await s.nameDomain(job, "demo-bakery.ae").catch(() => false);
    return (await s.handOver()).delivered.length > 0;
  }
  return false;
}

async function openAlarms({ w, client }: Order) {
  const al = await w.h.ports.store.list(client, "alarm",
    (a: any) => !a.closedAt && !a.answer);
  return al.ok ? al.records.map((x: any) => x.record) : [];
}

async function teamTurn(o: Order, day: number, alarms: any[]) {
  const { w, client, rec } = o;
  if (CLOSE === "page") {
    for (const it of await listQueue(rec)) {
      if (it.state !== "open") continue;
      if (/client-not-told|port-missing/.test(it.kind)) continue;
      await finishItem(rec, it.id, { id: "amal", name: "Amal" }, "go on",
        w.h.time.iso(), it.at);
    }
  }
  if (CLOSE !== "goon" || day % 3 !== 0) return;
  await goOn(o, alarms);
}

async function goOn({ w, client }: Order, alarms: any[]) {
  for (const a of alarms) {
    await marketingAnswerAlarm(w.h.ports.store, client, a.kind, a.subject,
      w.h.time.iso(), "operations-manager", { kind: "action", goOn: true,
        words: "The seat is back: go on with it." });
  }
}

async function oneDay(o: Order, day: number, lines: string[]) {
  let at: string;
  try {
    const r = await o.s.advance(
      Number(process.env.PASSES ?? 6));
    at = r.st.of ?? r.st.step;
  } catch (e) {
    at = `threw ${String((e as Error).message).slice(0, 80)}`;
  }
  try {
    await jobRowsStep(o.w.h, { MF_JOBS_ROOT: o.w.jobsRoot }).run();
  } catch (e) {
    lines.push(`rows ${String((e as Error).message).slice(0, 80)}`);
  }
  const alarms = await openAlarms(o);
  let done = false;
  try {
    done = await clientTurn(o, at);
  } catch (e) {
    lines.push(`d${day} ${at}: ${String((e as Error).message)
      .slice(0, 120)}`);
  }
  if (ANSWER_AT && day === ANSWER_AT) {
    lines.push(`d${day} answered while silent: ${alarms.length}`);
    await goOn(o, alarms);
  }
  if (TWO) {
    await Promise.all([o.s.tick(0), o.s.tick(0)]).catch((e) =>
      lines.push(`two ${String((e as Error).message).slice(0, 80)}`));
  }
  if (!done && day > BACK) await teamTurn(o, day, alarms);
  return { at, done };
}

export async function fortyDays(o: Order) {
  const now = () => Date.parse(o.w.h.time.iso());
  const start = now();
  if (SKEW) skew(SKEW);
  Object.assign(clock, { back: start + BACK * DAY, now });
  const lines: string[] = [];
  const push = lines.push.bind(lines);
  lines.push = (...x: string[]) => {
    fs.appendFileSync(`${process.env.OUT}.live`, x.join("\n") + "\n");
    return push(...x);
  };
  let delivered = 0, last = "", again = false;
  for (let i = 0; i < 400 && !delivered && now() < start + DAYS * DAY; i++) {
    const day = Math.floor((now() - start) / DAY) + 1;
    if (RESTART && day >= RESTART && !again) {
      again = true;
      await o.restart();
      lines.push(`d${day} restarted`);
    }
    const r = await oneDay(o, day, lines);
    if (r.at !== last) lines.push(`d${day} now at ${r.at}`);
    last = r.at;
    if (r.done) delivered = day;
    else await o.s.tick(24);
  }
  lines.push(`END case=${PLANT} close=${CLOSE} delivered=${delivered} `
    + `at=${last} images=${n.images} builds=${n.builds} `
    + `judged=${n.judged} notices=`
    + `${(await queuedMessages(o.rec, o.client)).length}`);
  for (const m of await queuedMessages(o.rec, o.client)) {
    lines.push(`NOTICE ${m.en}`);
  }
  for (const j of await o.rec.list("job-state")) {
    lines.push(`JOB ${j.key} ${j.value.state} ${j.value.silent ?? ""} `
      + String(j.value.lastError ?? "").slice(0, 300));
  }
  for (const a of await openAlarms(o)) {
    lines.push(`ALARM ${a.kind} ${String(a.subject).slice(0, 120)}`);
  }
  lines.push(`ASKED ${JSON.stringify(asked)}`);
  fs.writeFileSync(process.env.OUT!, lines.join("\n") + "\n");
}
