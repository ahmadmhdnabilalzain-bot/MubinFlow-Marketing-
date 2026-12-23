// Sorts the notes a client wrote and keeps the result on the intake
// record, beside the notes themselves. The notes are never changed.
import { marketingOk, marketingRefuse } from "../ports";
import { marketingDoor, marketingNow, marketingUnread,
} from "./common";
import { MarketingIntakeGapsIn } from "./intake-input";
import { MARKETING_SORT_MAX, marketingSortNotes }
  from "./intake-sort";
import {
  MARKETING_INTAKE_ROLES, type MarketingIntakeAnswer,
  type MarketingIntakePorts, type MarketingIntakeSettings,
} from "./intake-types";

/** Sorts the stored notes; says how many statements of each kind. */
export async function marketingIntakeSort(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, input: unknown,
): Promise<MarketingIntakeAnswer<{ count: number; held: number }>> {
  const d = marketingDoor(MarketingIntakeGapsIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await ports.identity.require(i.session, i.client,
    MARKETING_INTAKE_ROLES);
  if (!who.ok) return who;
  if (!s.sorter) return marketingRefuse("no-sorter",
    "no sorter is set up, so the notes stay as they were written");
  const now = await marketingNow(ports);
  if (!now.ok) return marketingRefuse("no-clock", now.message);
  const screen = s.screen ?? (async () => false);
  const done = await ports.store.transaction(i.client, async (tx) => {
    const held = await tx.get(i.client, "intake", i.client);
    if (marketingUnread(held)) {
      return marketingRefuse("store-failed", "the intake cannot be read");
    }
    if (!held.ok) return marketingRefuse("no-intake", "no intake is stored");
    const sorted = await marketingSortNotes({ sorter: s.sorter!, screen,
      atMost: MARKETING_SORT_MAX }, i.client, held.record.notesData);
    const w = await tx.replace(i.client, "intake",
      { ...held.record, sorted, submittedAt: now.instant }, held.version);
    return w.ok ? marketingOk({ count: sorted.length,
      held: sorted.filter((x) => x.held).length })
      : marketingRefuse("store-failed", w.message);
  });
  return done.ok ? done : marketingRefuse(
    done.code === "no-intake" ? "no-intake" : "store-failed", done.message);
}
