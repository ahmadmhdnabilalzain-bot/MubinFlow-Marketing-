// open-hours: open or closed now by the clock in Dubai, from the client's
// own rows; today's row is marked. A day may close after midnight.
import type { Adapter } from "../core";
import { styleOnce } from "./dom";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const CSS = "[data-day][aria-current=date]{font-weight:700}"
  + "[data-state]{font-weight:600;font-variant-numeric:tabular-nums}";
const minutes = (t: string): number => {
  const [h, m] = t.split(":").map(Number);
  return h! * 60 + m!;
};

/** The weekday and minute of the day in Dubai. */
function dubai(now: Date): [number, number] {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dubai", weekday: "short", hour: "2-digit",
    minute: "2-digit", hourCycle: "h23" }).formatToParts(now)
    .map((x) => [x.type, x.value]));
  return [DAYS.indexOf(String(p["weekday"]).toLowerCase()),
    Number(p["hour"]) * 60 + Number(p["minute"])];
}

/** The closing time of the opening that holds now, or null. */
function openUntil(rows: HTMLElement[], day: number, at: number):
string | null {
  for (const r of rows) {
    const d = DAYS.indexOf(r.dataset["day"]!);
    const { open, close } = r.dataset;
    if (r.hasAttribute("data-closed") || !open || !close) continue;
    const a = minutes(open), b = minutes(close);
    const late = b <= a;
    if (d === day && at >= a && (late || at < b)) return close;
    if (late && d === (day + 6) % 7 && at < b) return close;
  }
  return null;
}

export const openHours: Adapter = (host) => {
  const rows = [...host.querySelectorAll<HTMLElement>("[data-day]")];
  const state = host.querySelector<HTMLElement>("[data-state]");
  if (!rows.length || !state) throw new Error("no hours to read");
  styleOnce("hours", CSS);
  const written = state.textContent;
  const show = (): void => {
    const [day, at] = dubai(new Date());
    const until = openUntil(rows, day, at);
    const words = until === null ? state.dataset["closedWord"]
      : state.dataset["openWord"]?.replace("{time}", until);
    state.textContent = words ?? "";
    state.dataset["open"] = String(until !== null);
    rows.forEach((r) => r.dataset["day"] === DAYS[day]
      ? r.setAttribute("aria-current", "date")
      : r.removeAttribute("aria-current"));
  };
  show();
  const timer = setInterval(show, 30_000);
  return { dispose: () => { clearInterval(timer);
    state.textContent = written; delete state.dataset["open"];
    rows.forEach((r) => r.removeAttribute("aria-current")); } };
};
