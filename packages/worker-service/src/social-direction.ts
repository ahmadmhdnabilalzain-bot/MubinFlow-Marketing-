// The campaign's direction, once an order, before anything is designed
// (LEDGER 4zh): three ideas in plain words, the client taps one or says
// what they would rather. It waits on the order's own acts, with the
// order's one reminder; unanswered for the client's window, the
// recommended one is used and said plainly. A client who chose that
// silence never approves is asked and waited for.
import { noteNudge, reminded } from "./silence-nudge";
import { MARKETING_REMINDER_HOURS } from "@payroll/engine/marketing";
import {
  marketingShownOptions, marketingShownOptionsKey,
} from "@payroll/marketing/marketing";
import { later } from "./answer-window";
import { ideaPicked, ideaWaiting, promised } from "./social-promise";
import { heardAt, lineFor, save, tell, type Ctx }
  from "./social-order-ctx";
import { runSlot } from "./jobs";
import { noted } from "./social-order-comments";
import { socialLine } from "./social-order-lines";
import { hoursSince } from "./social-order-rules";
import type { ClientAct, Direction } from "./social-order-types";

export const DIRECTION = "direction";
const link = (c: Ctx) => `/client/month/${c.order}#direction`;

const numbered = (d: Direction) => d.options.map((o, i) =>
  `${i + 1}. ${o.say}`).join(" ");

async function ask(c: Ctx, d: Direction) {
  if (c.unread) return;
  if (await tell(c, "direction/choose", "preview", lineFor(c.hours,
    "direction-choose", { list: numbered(d), pick: d.pick + 1 }),
  link(c))) d.told = c.hours;
}

async function show(c: Ctx) {
  const made = await c.p.directions!(c.client, c.order);
  c.rec.direction = { ...made, shownAt: c.at, reminded: false };
  await save(c);
  await ask(c, c.rec.direction);
}

/** Makes the ideas, a paid call, under the job's rests and stops. */
async function propose(c: Ctx) {
  const ran = await runSlot(c.e, c.row, c.client, `${c.order}:direction`,
    `social-order:${c.order}`, c.at, c.zone, async () => {
      await show(c);
      return { ok: true };
    });
  if (ran) c.out.push(ran);
  // the ideas only help: without them the pieces are made straight away
  if (ran?.state === "gave-up") {
    c.rec.noDirection = true;
    await save(c);
  }
}

/** The three ideas shown and the one taken, added to and never changed
 * (4nz); their words stay on the order's record. */
async function keepShown(c: Ctx, d: Direction, text: string) {
  const ids = d.options.map((_o, i) => `idea-${i + 1}`);
  const n = d.options.findIndex((o) => o.say === text);
  const shown = n < 0 ? [...ids, "own-words"] : ids;
  const rec = marketingShownOptions(c.client, { order: c.order,
    step: "campaign-direction", shown,
    picked: n < 0 ? "own-words" : ids[n]! }, c.at);
  await c.e.records.put("shown-options",
    `${c.client}/${marketingShownOptionsKey(rec)}`, rec);
}

async function choose(c: Ctx, d: Direction, text: string,
  by: "client" | "own-words" | "silence") {
  await keepShown(c, d, text);
  d.chosen = text; d.by = by; d.chosenAt = c.at;
  await ideaPicked(c);
  await save(c);
  await tell(c, "direction/chosen", "stage", socialLine(by === "silence"
    ? "direction-silence" : "direction-chosen", { idea: text }), link(c));
}

/** A tapped number picks that idea; anything else is their own words. */
async function answer(c: Ctx, d: Direction, a: ClientAct) {
  if (a.kind !== "direction") return;
  const n = /^[123]$/.test(a.text.trim()) ? Number(a.text.trim()) : 0;
  if (n) await choose(c, d, d.options[n - 1]!.say, "client");
  else {
    await noted(c, a, DIRECTION, a.text);
    await choose(c, d, a.text.trim(), "own-words");
  }
}

async function watch(c: Ctx, d: Direction) {
  const told = await heardAt(c, "direction/choose");
  // never told: nothing counts until they are
  if (told === null) return ask(c, d);
  const held = await promised(c, d, later(d.shownAt, told), c.hours);
  const hours = hoursSince(held?.since ?? later(d.shownAt, told), c.at);
  await ideaWaiting(c, hours);
  const base = `social/${c.order}/direction`;
  if (held && hours >= held.hours) {
    if (!await reminded(c.e, c.client, { base, scope: `social/${c.order}`,
      now: c.at,
      end: Date.parse(held.since) + held.hours * 3_600_000 })) {
      d.reminded = true;
      return save(c);
    }
    await choose(c, d, d.options[d.pick]!.say, "silence");
  } else if (hours >= MARKETING_REMINDER_HOURS && !d.reminded
    && !c.unread) {
    d.reminded = true;
    await save(c);
    await tell(c, "direction/reminder", "reminder", c.hours === null
      ? lineFor(null, "direction-reminder")
      : socialLine("direction-reminder", { left: Math.max(1,
        Math.round((held?.hours ?? c.hours) - hours)) }), link(c));
    if (held) await noteNudge(c.e.records, c.client, base, { at: c.at,
      key: `${base}/reminder`, rel: true, until: new Date(Date.parse(
        held.since) + held.hours * 3_600_000).toISOString() });
  } else if (held) {
    await reminded(c.e, c.client, { base, scope: `social/${c.order}`,
      now: c.at,
      end: Date.parse(held.since) + held.hours * 3_600_000 });
  }
}

const needed = (c: Ctx) => !!c.p.directions && !c.rec.direction?.chosen
  && !c.rec.noDirection && c.rec.pieces.length === 0 && !c.rec.made;

/** True once the order may make its pieces. */
export async function directionSettled(c: Ctx): Promise<boolean> {
  if (!needed(c)) return true;
  if (!c.rec.direction) await propose(c);
  const d = c.rec.direction;
  if (!d) return c.rec.noDirection === true;
  for (const a of await c.p.acts(c.client, c.order)) {
    if (a.piece !== DIRECTION) continue;
    if (!d.chosen) await answer(c, d, a);
    await c.p.settle(c.client, c.order, a.id);
  }
  if (!d.chosen) await watch(c, d);
  if (d.chosen) return true;
  c.out.push({ job: `social-order:${c.order}`, slot: DIRECTION,
    state: "waiting-client" });
  return false;
}
