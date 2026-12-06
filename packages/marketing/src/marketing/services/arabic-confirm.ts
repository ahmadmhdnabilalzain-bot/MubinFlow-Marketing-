// The client's confirmation of a file: given by the client's owner or
// a member (never the operator), stored against the file's hash, so a
// new render needs a new one. It does not lift a failed comparison:
// the engine alone decides what a confirmation counts for.
import { z } from "zod";
import { MarketingClientId, MarketingId } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingPorts } from "../ports";
import {
  marketingAuditNow, marketingDoor, marketingKeyedId, marketingNow,
} from "./common";
import { marketingArabicFacts } from "./arabic-facts";

const Confirm = z.strictObject({ session: z.string().min(1).max(200),
  client: MarketingClientId, piece: MarketingId });

/** Why a confirmation was refused. */
export type MarketingArabicConfirmCode = "bad-input" | "card-number-refused"
  | "not-permitted" | "not-found" | "no-file" | "no-clock" | "store-failed";

type Ports = Pick<MarketingPorts, "store" | "identity" | "audit" | "clock">;

/** Confirms the current file of a piece for its client. */
export async function marketingArabicConfirm(ports: Ports, raw: unknown) {
  const d = marketingDoor(Confirm, raw);
  if (!d.ok) return d;
  const { session, client, piece } = d.value;
  const who = await ports.identity.require(session, client,
    ["client-owner", "client-member"]);
  if (!who.ok) return marketingRefuse("not-permitted" as const, who.message);
  const f = await marketingArabicFacts(ports.store, client, piece);
  if (!f.texts) return marketingRefuse("not-found" as const, "no texts");
  if (!f.file) return marketingRefuse("no-file" as const, "no file hash");
  const now = await marketingNow(ports);
  if (!now.ok) return marketingRefuse("no-clock" as const, now.message);
  const record = { client, piece, fileHash: f.file.hash, by: who.signer,
    at: now.instant };
  const made = await ports.store.create(client, "arabic-confirmation",
    record);
  if (!made.ok && made.code !== "exists") {
    return marketingRefuse("store-failed" as const, made.message);
  }
  if (made.ok) {
    await marketingAuditNow(ports, client, { kind: "signer",
      signer: who.signer }, "arabic-confirmation", [piece],
    marketingKeyedId("arabic-confirm", client, piece, f.file.hash));
  }
  return marketingOk({ fileHash: f.file.hash, duplicate: !made.ok });
}
