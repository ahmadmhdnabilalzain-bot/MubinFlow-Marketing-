// The set-up screens' own fields, kept through the intake record, and
// the list of what is still missing. Nothing is added that the client
// did not give.
import { MarketingClientIntake } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingDoor, marketingNow } from "./common";
import {
  MarketingIntakeDetailsIn, MarketingIntakeGapsIn,
} from "./intake-input";
import {
  MARKETING_INTAKE_ROLES, type MarketingIntakeAnswer,
  type MarketingIntakePorts,
} from "./intake-types";

/** Keeps the website, social links and notes the client gave. */
export async function marketingIntakeDetails(
  ports: MarketingIntakePorts, input: unknown,
): Promise<MarketingIntakeAnswer<{ saved: string[] }>> {
  const d = marketingDoor(MarketingIntakeDetailsIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await ports.identity.require(i.session, i.client,
    MARKETING_INTAKE_ROLES);
  if (!who.ok) return who;
  const now = await marketingNow(ports);
  if (!now.ok) return marketingRefuse("no-clock", now.message);
  const given = (["website", "socialLinks", "notesData"] as const)
    .filter((k) => i[k] !== undefined);
  const done = await ports.store.transaction(i.client, async (tx) => {
    const held = await tx.get(i.client, "intake", i.client);
    const base = held.ok ? held.record : MarketingClientIntake.parse({
      client: i.client, files: [], socialLinks: [], notesData: "",
      submittedAt: now.instant });
    const next = { ...base, submittedAt: now.instant,
      ...(i.website !== undefined ? { website: i.website } : {}),
      ...(i.socialLinks !== undefined ? { socialLinks: i.socialLinks }
        : {}),
      ...(i.notesData !== undefined ? { notesData: i.notesData } : {}) };
    const w = held.ok
      ? await tx.replace(i.client, "intake", next, held.version)
      : await tx.create(i.client, "intake", next);
    return w.ok ? marketingOk({ saved: given })
      : marketingRefuse("store-failed", w.message);
  });
  return done.ok ? marketingOk({ saved: given })
    : marketingRefuse("store-failed", done.message);
}

/** What the onboarding agent still has to ask the client for. */
export async function marketingIntakeGaps(
  ports: MarketingIntakePorts, input: unknown,
): Promise<MarketingIntakeAnswer<{ missing: string[] }>> {
  const d = marketingDoor(MarketingIntakeGapsIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await ports.identity.require(i.session, i.client,
    MARKETING_INTAKE_ROLES);
  if (!who.ok) return who;
  const profile = await ports.store.get(i.client, "profile", i.client);
  const held = await ports.store.get(i.client, "intake", i.client);
  const have = (p: string) => held.ok
    && held.record.files.some((f) => f.purpose === p);
  const missing = [
    ...(profile.ok ? [] : ["profile"]),
    ...(["logo", "profile", "licence", "catalogue"] as const)
      .filter((p) => !have(p)).map((p) => `file-${p}`),
    ...(held.ok && held.record.website ? [] : ["website"]),
    ...(held.ok && held.record.socialLinks.length > 0 ? []
      : ["social-links"]),
  ];
  return marketingOk({ missing });
}
