// Who an e-mail address is, in the product's own records: the
// operator's addresses are named by the environment, a client's owner
// is the address that signed the client up. The sign-in provider says
// only that an address is real; this says what it may do.
import { storeBook } from "@payroll/marketing-signup";
import type { MarketingSigner } from "@payroll/contract";
import type { HostKit } from "./kit";
import type { Directory } from "./supabase";

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** The operator's addresses: `MARKETING_OPERATOR_EMAILS`, comma-set. */
export function operatorEmails(env = process.env): string[] {
  return (env.MARKETING_OPERATOR_EMAILS ?? "").split(",")
    .map((e) => e.trim()).filter((e) => e !== "");
}

/** The owner's addresses: `MARKETING_OWNER_EMAILS`, comma-set. The
 * owner reads the owner's dashboard (LEDGER 4ra); an owner's address
 * is also an operator's, so the data loaders answer it. */
export function ownerEmails(
  env: Record<string, string | undefined> = process.env): string[] {
  return (env.MARKETING_OWNER_EMAILS ?? "").split(",")
    .map((e) => e.trim().toLowerCase()).filter((e) => e !== "");
}

/** The user id the directory gives an owner's address. */
export const ownerUserId = (email: string): string =>
  `owner-dashboard-${email.toLowerCase()}`.slice(0, 80);

/** The directory over a host's records. */
export function directoryOf(k: HostKit, env = process.env): Directory {
  const book = storeBook(k.ports.store, k.capabilities.billing);
  return async (email) => {
    if (ownerEmails(env).some((e) => same(e, email))) {
      return { client: null, signer: { userId: ownerUserId(email),
        name: "Owner", role: "operator" } as MarketingSigner };
    }
    if (operatorEmails(env).some((e) => same(e, email))) {
      return { client: null, signer: { userId: `operator-${email}`
        .slice(0, 80), name: "Operator", role: "operator" } as
        MarketingSigner };
    }
    for (const client of await book.clientIds()) {
      const a = await book.account(client);
      if (a && same(a.email, email)) {
        return { client, signer: { userId: `owner-${a.email}`
          .slice(0, 80), name: a.business, role: "client-owner" } as
          MarketingSigner };
      }
    }
    return null;
  };
}
