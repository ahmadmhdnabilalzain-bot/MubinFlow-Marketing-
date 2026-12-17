// The plan as data you can see: where one package's money goes (a bar
// cut by the real lines of the order) and where the order stands (a
// timeline of its real state). Colours are palette tokens; the bars
// draw themselves and stop for reduced motion.
import { getLocale, getTranslations } from "next-intl/server";
import { lineNamer } from "../../lib/line-text";
import { aed, day, pct } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { PricedLine } from "../../server/data/mine-money";

const TONES = ["bg-deep-glow", "bg-deep-ink", "bg-deep-mute",
  "bg-deep-ink/45", "bg-deep-glow/50"] as const;

/** Each line's share of the net, in percent, to one place; lines with
 * nothing to pay are left out. The shares add up to 100. */
export function shares(lines: readonly { netFils: number }[]): number[] {
  const total = lines.reduce((t, l) => t + Math.max(0, l.netFils), 0);
  if (total <= 0) return lines.map(() => 0);
  return lines.map((l) => Math.round(1000 * Math.max(0, l.netFils)
    / total) / 10);
}

export type Step = { key: "chosen" | "payment" | "month";
  state: "done" | "now" | "next" };

/** Where an order stands: chosen is always done; payment is now until
 * it is paid; the month starts once it is. */
export function stepsOf(state: string): Step[] {
  const paid = state === "paid";
  return [{ key: "chosen", state: "done" },
    { key: "payment", state: paid ? "done" : "now" },
    { key: "month", state: paid ? "now" : "next" }];
}

export async function OrderViz({ lines, state, month }: {
  lines: PricedLine[]; state: string; month: string }) {
  const t = await getTranslations("me.plan.viz");
  const name = await lineNamer();
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const s = shares(lines);
  const at = (k: Step["key"]) => k === "month"
    ? day(locale, `${month}-01`) : "";
  return <div data-testid="order-viz" className="grid min-w-0 gap-6">
    <div>
      <p className="mb-2 text-sm text-deep-mute">{t("spend")}</p>
      <div role="img" aria-label={t("spend")} dir="ltr" className={
        "flex h-4 overflow-hidden rounded-full bg-deep-ink/10"}>
        {lines.map((l, i) => s[i]! > 0 ? <span key={i}
          data-testid="viz-segment" style={{ width: `${s[i]}%` }}
          className={`bar-fill ${TONES[i % TONES.length]} border-e-2
            border-deep`} /> : null)}
      </div>
      <ul className="mt-3 grid gap-1.5 text-sm">
        {lines.map((l, i) => s[i]! > 0 ? <li key={i}
          className="flex items-center gap-2">
          <span aria-hidden className={`size-2.5 shrink-0 rounded-full
            ${TONES[i % TONES.length]}`} />
          <span dir="auto" className="min-w-0 flex-1 truncate">
            {name(l.description)}</span>
          <span className="figure text-deep-mute">
            {pct(locale, s[i]! / 100)}</span>
          <span dir="ltr" className="figure shrink-0 text-end font-semibold">
            {aed(locale, l.netFils / 100)}</span>
        </li> : null)}
      </ul>
    </div>
    <ol className="grid grid-cols-3 gap-2" aria-label={t("timeline")}>
      {stepsOf(state).map((x) => <li key={x.key} data-state={x.state}
        data-testid="viz-step">
        <span aria-hidden className={`mb-2 block h-1 rounded-full ${
          x.state === "done" ? "bg-deep-glow" : x.state === "now"
            ? "bg-deep-glow/50" : "bg-deep-ink/15"}`} />
        <p className={`text-sm font-semibold ${x.state === "next"
          ? "text-deep-mute" : ""}`}>{t(x.key)}</p>
        <p className="text-xs text-deep-mute">{at(x.key)}</p>
      </li>)}
    </ol>
  </div>;
}
