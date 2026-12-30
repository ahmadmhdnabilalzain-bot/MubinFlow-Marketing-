// The signed intake of one order: what the client said in the chat and
// confirmed, read from the file kept at hand-over. It is found by the
// job's order, never guessed, and checked to be that client's and that
// order's.
import {
  marketingDossierArea, MarketingSignedIntake,
} from "@payroll/contract";
import type { MarketingFiles, MarketingStoreOps } from "../ports";

export type MarketingSignedPorts = {
  store: Pick<MarketingStoreOps, "get" | "list">;
  files: Pick<MarketingFiles, "read">;
};

/** The services whose order answers travel beside the brief. */
const CARRIED = ["organic-social", "paid-social", "search-optimisation"];

export async function marketingSignedFor(p: MarketingSignedPorts,
  client: string, job: string): Promise<MarketingSignedIntake | null> {
  const j = await p.store.get(client, "job", job);
  const order = j.ok ? j.record.order : undefined;
  if (order === undefined) return null;
  const chats = await p.store.list(client, "intake-chat", (c) =>
    c.order === order && c.status === "handed-over");
  const ref = chats.ok ? chats.records[0]?.record.signedRef : undefined;
  if (ref === undefined) return null;
  const got = await p.files.read(client, ref);
  if (!got.ok) return null;
  const signed = MarketingSignedIntake.safeParse(
    JSON.parse(new TextDecoder().decode(got.bytes)));
  return signed.success && signed.data.client === client
    && signed.data.order === order ? signed.data : null;
}

/** The answers of the order itself, word for word; what the client's
 * profile already keeps is not given twice. */
export function marketingOrderAnswers(s: MarketingSignedIntake):
  Record<string, string> | undefined {
  if (!CARRIED.includes(s.service)) return undefined;
  const own = Object.entries(s.floor)
    .filter(([f]) => marketingDossierArea(f) === null)
    .map(([f, x]) => [f, x.value] as const);
  return own.length === 0 ? undefined : Object.fromEntries(own);
}
