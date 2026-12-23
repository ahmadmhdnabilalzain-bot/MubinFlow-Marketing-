// The set-up as it stands: what each step has kept, read through the
// ports with the seat's own check of the client.
import { marketingPeriodOf } from "@payroll/contract";
import { MARKETING_SILENCE_DEFAULT_HOURS }
  from "@payroll/engine/marketing";
import { marketingBudgetPeriodFor }
  from "@payroll/marketing/marketing";
import type { Seat } from "../seat";
import { POSTING, SIGNED } from "../../lib/platforms";
import { no, seatFor, yes, type Result } from "./common";
import { heldIntake } from "./held-intake";
import { parseNotes } from "./mine-notes";
import type { SetupView } from "./mine-types";

/** A link another unit found on the client's own site. The mark is
 * read loosely until that unit's field is final. */
const found = (l: object) => (l as { found?: unknown; source?: unknown })
  .found === true || (l as { source?: unknown }).source === "site";

/** The window in force: never shorter than the standing one (4ry). */
const windowOf = (h: number | null | undefined) => h === null ? null
  : Math.max(h ?? 0, MARKETING_SILENCE_DEFAULT_HOURS);

/** What the client has set up so far. */
export async function setupOf(seat: Seat, client: string):
  Promise<Result<SetupView>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const { store, clock } = s.value.ports;
  const day = await clock.localDate();
  const period = day.ok
    ? await marketingBudgetPeriodFor(store, client, day.date) ?? "" : "";
  // a day alone is no period: the client has not stated one yet
  const fixed = period.endsWith("-1d") ? null : marketingPeriodOf(period);
  const [pr, it, ch, bu, se, cons] = await Promise.all([
    store.get(client, "profile", client),
    heldIntake(s.value, client),
    store.get(client, "content-choice", client),
    store.get(client, "period-budget", period),
    store.get(client, "settings", client),
    // the reading-only advertising link is shown on its own page
    Promise.all([...POSTING, ...SIGNED, "tiktok-ads"].map((p) =>
      store.get(client, "connection", p)))]);
  if (!it.ok) return no("internal-error", it.message);
  const p = pr.ok ? pr.record : null;
  const i = it.record;
  const set = se.ok ? se.record : null;
  const view: SetupView = { period,
    today: day.ok ? day.date : "",
    fixed: fixed && { start: fixed.start, days: fixed.days },
    steps: { business: p !== null, files: (i?.files.length ?? 0) > 0,
      platforms: (i?.socialLinks.length ?? 0) > 0, content: ch.ok,
      budgets: bu.ok, people: set?.replies != null },
    business: { en: p?.names.en ?? "", ar: p?.names.ar ?? "",
      sector: p?.sector ?? "", languages: p?.languages ?? ["en"],
      where: parseNotes(i?.notesData ?? "").where },
    files: i?.files ?? [], website: i?.website ?? "",
    notes: parseNotes(i?.notesData ?? "").notes,
    links: (i?.socialLinks ?? []).map((l) => ({ platform: l.platform,
      url: l.url, found: found(l) })),
    connections: cons.flatMap((c) => c.ok && c.record.state !== "not-linked"
      ? [{ platform: c.record.platform, state: c.record.state,
        label: c.record.accountLabelData ?? "",
        ...(c.record.lapsesOn ? { lapsesOn: c.record.lapsesOn } : {}) }]
      : []),
    content: ch.ok ? { mode: ch.record.mode, kinds:
      ch.record.mode === "boxes" ? ch.record.kinds : [] }
      : { mode: null, kinds: [] },
    budgets: { contentCreating: bu.ok
      ? bu.record.budgets.contentCreating : "",
    boostingAndOthers: bu.ok ? bu.record.budgets.boostingAndOthers : "" },
    choices: { ...(set?.offers ? { offers: set.offers } : {}),
      ...(set?.leads ? { leads: set.leads } : {}),
      ...(set?.focus ? { focus: set.focus } : {}),
      ...(set?.messages ? { messages: set.messages } : {}),
      ...(set?.comments ? { comments: set.comments } : {}),
      considerArabic: set?.considerArabic === true },
    replies: set?.replies ?? null,
    silence: windowOf(set?.silenceApprovesAfterHours) };
  return yes(view);
}
