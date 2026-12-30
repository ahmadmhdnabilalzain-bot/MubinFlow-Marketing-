// The client's own file for their paid ads, recorded in their intake
// under its own purpose once it has arrived and been checked. It is
// never read as a paper: a picture or a film states no fact.
import { MarketingClientIntake } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingNow } from "./common";
import type { MarketingIntakePorts } from "./intake-types";

export async function marketingIntakeAdMedia(
  ports: Pick<MarketingIntakePorts, "store" | "clock">, client: string,
  ref: string, purpose: "ad-media" | "logo" | "ad-film" = "ad-media") {
  const now = await marketingNow(ports);
  if (!now.ok) return marketingRefuse("no-clock" as const, now.message);
  return ports.store.transaction(client, async (tx) => {
    const held = await tx.get(client, "intake", client);
    if (!held.ok && held.code !== "not-found") {
      return marketingRefuse("store-failed" as const, held.message);
    }
    const base = held.ok ? held.record : MarketingClientIntake.parse({
      client, files: [], socialLinks: [], notesData: "",
      submittedAt: now.instant });
    if (base.files.some((f) => f.ref === ref && f.purpose === purpose)) {
      return marketingOk({});
    }
    const next = { ...base, submittedAt: now.instant,
      files: [...base.files, { purpose, ref }] };
    const w = held.ok
      ? await tx.replace(client, "intake", next, held.version)
      : await tx.create(client, "intake", next);
    return w.ok ? marketingOk({})
      : marketingRefuse("store-failed" as const, w.message);
  });
}
