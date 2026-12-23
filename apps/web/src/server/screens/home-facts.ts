// The facts the home screen states: the order's true state, the one
// next action, the figures against their path.
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import type { Orders, Reports } from "@payroll/marketing-client-api";
import type { Locale } from "../../i18n/config";
import { num } from "../../lib/format";
import type { HomeFigure, HomeNext, HomeOrder, NextKind }
  from "../../screens/home/props";
import type { Lines } from "./words";

export type OrderRow = Orders["orders"][number];

/** An unpaid order has not started: it never reads as in progress. */
export const shownStage = (o: OrderRow, pay: boolean) =>
  pay && o.state !== "paid" && o.stage === "in-progress"
    ? "received" as const : o.stage;

export function orderOf(o: OrderRow | null, pay: boolean,
  tier: (t: string) => string, period: string): HomeOrder | null {
  return o ? { tier: tier(o.tier), period, stage: shownStage(o, pay),
    state: o.state, job: o.job } : null;
}

const HREF: Record<Exclude<NextKind, "pay" | "pay-failed" | "clear">,
string> = { docs: "/client/documents", waiting: "/client/waiting",
  questions: "/client/chat" };

export function nextOf(o: OrderRow | null, pay: boolean, client: string,
  open: { docs: boolean; waiting: number; questions: number },
  L: Lines): HomeNext {
  const unpaid = pay && o && o.stage !== "closed" && o.state !== "paid";
  const kind: NextKind = unpaid ? o.state === "payment-failed"
    ? "pay-failed" : "pay" : open.docs ? "docs" : open.waiting > 0
    ? "waiting" : open.questions > 0 ? "questions" : "clear";
  const href = kind === "pay" || kind === "pay-failed"
    ? `/checkout/${client}` : kind === "clear" ? null : HREF[kind];
  return { kind, title: L(`next.${kind}.title`),
    lead: L(`next.${kind}.lead`),
    action: href ? { label: L(`next.${kind}.action`), href } : null };
}

export function figuresOf(r: Reports | null, l: Locale,
  name: (m: string) => HomeFigure["name"],
  platform: (p: string) => HomeFigure["platform"],
  word: (s: string) => HomeFigure["standingWord"]): HomeFigure[] {
  return (r?.targets ?? []).map((c) => {
    const fig = marketingFigureOfMeasure(c.measure);
    const read = c.standing !== "not-read";
    return { key: c.key, name: name(fig ?? c.measure),
      platform: platform(c.platform), standing: c.standing,
      standingWord: word(c.standing),
      value: read && c.actual !== null ? num(l, c.actual, 0) : null,
      path: read && c.pathLow !== null && c.pathHigh !== null
        ? `${num(l, c.pathLow, 0)}–${num(l, c.pathHigh, 0)}` : null };
  });
}
