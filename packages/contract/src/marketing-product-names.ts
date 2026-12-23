// LEDGER 4me: the Arabic names and plain lines of the services and
// routes live in the gated store (org/client-arabic/groups/services.json),
// not in the product constants. Until the group has a passing record the
// client reads the English.
import { marketingClientLine } from "./marketing-client-arabic";

/** A service's or route's name in both languages. */
export const marketingProductName = (id: string) =>
  marketingClientLine(`services.${id}.name`);

/** The plain lines of a service's description, `count` of them. */
export const marketingProductLines = (id: string, count: number) =>
  Array.from({ length: count }, (_, i) =>
    marketingClientLine(`services.${id}.d${i}`));
