// The campaign's direction, once an order, before anything is designed
// (LEDGER 4zh): three ideas in plain words, the client taps one or says
// what they would rather. It waits on the order's own acts, with the
// order's one reminder; unanswered for the window, the recommended one
// is used and said plainly. A client who is silent is never blocked.
import { MARKETING_REMINDER_HOURS } from "@payroll/engine/marketing";
import { save, tell, WINDOW, type Ctx } from "./social-order-ctx";
import { noted } from "./social-order-comments";
import { socialLine } from "./social-order-lines";
import { hoursSince } from "./social-order-rules";
import type { ClientAct, Direction } from "./social-order-types";

export const DIRECTION = "direction";
const link = (c: Ctx) => `/client/month/${c.order}#direction`;

const numbered = (d: Direction) => d.options.map((o, i) =>
  `${i + 1}. ${o.say}`).join(" ");

async function propose(c: Ctx) {
  const made = await c.p.directions!(c.client, c.order);
  c.rec.direction = { ...made, shownAt: c.at, reminded: false };
  await save(c);
  await tell(c, "direction/choose", "preview", socialLine("direction-choose",
    { list: numbered(c.rec.direction), pick: made.pick + 1,
      hours: WINDOW }), link(c));
}

async function choose(c: Ctx, d: Direction, text: string,
  by: "client" | "own-words" | "silence") {
  d.chosen = text; d.by = by; d.chosenAt = c.at;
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
  const hours = hoursSince(d.shownAt, c.at);
  if (hours >= WINDOW) {
    await choose(c, d, d.options[d.pick]!.say, "silence");
  } else if (hours >= MARKETING_REMINDER_HOURS && !d.reminded) {
    d.reminded = true;
    await save(c);
    await tell(c, "direction/reminder", "reminder",
      socialLine("direction-reminder", {
        left: Math.max(1, Math.round(WINDOW - hours)) }), link(c));
  }
}

const needed = (c: Ctx) => !!c.p.directions && !c.rec.direction?.chosen
  && c.rec.pieces.length === 0 && !c.rec.made;

/** True once the order may make its pieces. */
export async function directionSettled(c: Ctx): Promise<boolean> {
  if (!needed(c)) return true;
  if (!c.rec.direction) await propose(c);
  const d = c.rec.direction!;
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
