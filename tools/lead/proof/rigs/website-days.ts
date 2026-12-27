// Forty days of one website order: the client does their part at each
// turn, one seat is silent for the first five days. Copied into
// tests/journeys of a throwaway tree. No paid call, no model call.
// PLANT: none judge maker builder. CLOSE: none goon page.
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

const silent = (who: string) => PLANT === who && clock.now() < clock.back;
const gone = (who: string) => {
  if (silent(who)) throw new Error(`the ${who} gave no answer`);
};

/** The website seams, each of which may be silent. */
export function planted(o: any) {
  const { ask, matchAsk, image, cards } = o;
  o.ask = async (q: any, ...r: unknown[]) => {
    if (/Web Developer/.test(q.system)) gone("builder");
    return ask(q, ...r);
  };
  if (matchAsk) {
    o.matchAsk = async (...a: unknown[]) => {
      gone("judge");
      return matchAsk(...a);
    };
  }
  o.image = async (...a: unknown[]) => {
    gone("maker");
    return image(...a);
  };
  if (cards?.image) o.cards = new Proxy(cards, { get: (t, k) => k
    === "image" ? async (...a: unknown[]) => {
      gone("maker");
      return t.image(...a);
    } : (t as any)[k] });
  return o;
}

type Order = { w: any; s: any; client: string; job: string; rec: any };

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
  for (const a of alarms) {
    await marketingAnswerAlarm(w.h.ports.store, client, a.kind, a.subject,
      w.h.time.iso(), "operations-manager", { kind: "action", goOn: true,
        words: "The seat is back: go on with it." });
  }
}

async function oneDay(o: Order, day: number, lines: string[]) {
  let at: string;
  try {
    const r = await o.s.advance(6);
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
  if (!done && day > 5) await teamTurn(o, day, alarms);
  return { at, done };
}

export async function fortyDays(o: Order) {
  const now = () => Date.parse(o.w.h.time.iso());
  const start = now();
  Object.assign(clock, { back: start + 5 * DAY, now });
  const lines: string[] = [];
  let delivered = 0, last = "";
  for (let i = 0; i < 400 && !delivered && now() < start + 40 * DAY; i++) {
    const day = Math.floor((now() - start) / DAY) + 1;
    const r = await oneDay(o, day, lines);
    if (r.at !== last) lines.push(`d${day} now at ${r.at}`);
    last = r.at;
    if (r.done) delivered = day;
    else await o.s.tick(24);
  }
  lines.push(`END case=${PLANT} close=${CLOSE} delivered=${delivered} `
    + `at=${last}`);
  for (const m of await queuedMessages(o.rec, o.client)) {
    lines.push(`NOTICE ${m.en}`);
  }
  fs.writeFileSync(process.env.OUT!, lines.join("\n") + "\n");
}
