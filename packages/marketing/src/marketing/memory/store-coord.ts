// What the Store holds across calls, not inside one client's records:
// the run lease of each client, and the invoice numbers of all of them.
// Each step that decides is one synchronous run after the clock is
// read, so calls made at the same instant are decided one at a time.
import {
  MarketingClientId, MarketingId, MarketingInvoiceNumber as InvoiceNumber,
} from "@payroll/contract";
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingClock,
  type MarketingInvoiceNumber, type MarketingRunLease, type MarketingStore,
} from "../ports";

type Coord = Pick<MarketingStore, "acquireRunLease" | "renewRunLease"
  | "releaseRunLease" | "issueInvoiceNumber">;

const OWNER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/;
const PURPOSE = /^[a-z][a-z0-9-]{0,39}$/;
const denied = () => marketingRefuse("not-permitted",
  "the capability for this is not held");
const bad = (m: string) => marketingRefuse("invalid-record", m);

async function nowMs(clock: MarketingClock): Promise<number> {
  const t = await clock.now();
  return t.ok ? Date.parse(t.instant) : Number.NaN;
}

function leases(clock: MarketingClock): Pick<Coord, "acquireRunLease"
  | "renewRunLease" | "releaseRunLease"> {
  const held = new Map<string, { owner: string; until: number }>();
  const asLease = (client: string, purpose: string,
    h: { owner: string; until: number }): MarketingRunLease => ({ client,
    purpose, owner: h.owner, expiresAt: new Date(h.until).toISOString() });
  const may = (cap: unknown) => marketingHolds(cap, "worker")
    || marketingHolds(cap, "run");
  const valid = (client: unknown, input: any) =>
    MarketingClientId.safeParse(client).success
    && typeof input?.owner === "string" && OWNER.test(input.owner)
    && (input.purpose === undefined || (typeof input.purpose === "string"
      && PURPOSE.test(input.purpose)));
  const take = (renew: boolean): Coord["acquireRunLease"] =>
    async (cap, client, input) => {
      if (!may(cap)) return denied();
      const ttl = input?.ttlSeconds;
      if (!valid(client, input) || !Number.isInteger(ttl)
        || ttl < 1 || ttl > 86_400) return bad("an owner and a time to live");
      const purpose = input.purpose ?? "worker";
      const slot = `${client}|${purpose}`;
      const now = await nowMs(clock);
      const h = held.get(slot);
      const live = h !== undefined && h.until > now;
      if (live && h.owner !== input.owner) {
        return marketingRefuse("lease-held", "another owner holds it");
      }
      if (renew && !live) {
        return marketingRefuse("lease-lost", "the lease has lapsed");
      }
      const next = { owner: input.owner, until: now + ttl * 1000 };
      held.set(slot, next);
      return marketingOk({ lease: asLease(client, purpose, next) });
    };
  return {
    acquireRunLease: take(false), renewRunLease: take(true),
    releaseRunLease: async (cap, client, input) => {
      if (!may(cap)) return denied();
      if (!valid(client, input)) return bad("an owner");
      const slot = `${client}|${input.purpose ?? "worker"}`;
      const h = held.get(slot);
      if (!h || h.owner !== input.owner) {
        return marketingRefuse("lease-lost", "not the owner of a lease");
      }
      held.delete(slot);
      return marketingOk();
    },
  };
}

function invoices(clock: MarketingClock): Pick<Coord, "issueInvoiceNumber"> {
  const next = new Map<string, number>();
  const byCharge = new Map<string, MarketingInvoiceNumber>();
  return {
    issueInvoiceNumber: async (cap, input) => {
      if (!marketingHolds(cap, "billing")) return denied();
      const { issuer, year, client, charge } = input ?? {} as never;
      if (!MarketingClientId.safeParse(client).success
        || !MarketingId.safeParse(charge).success) {
        return bad("a client and a charge");
      }
      const at = await nowMs(clock);
      const old = byCharge.get(`${client}|${charge}`);
      if (old) {
        return marketingOk({ invoiceNumber: { ...old }, created: false });
      }
      const slot = `${issuer}|${year}`;
      const number = (next.get(slot) ?? 0) + 1;
      const made = InvoiceNumber.safeParse({ issuer, year, number, charge,
        client, issuedAt: new Date(at).toISOString() });
      if (!made.success) {
        return bad("an issuer and a year, the year being this year's");
      }
      next.set(slot, number);
      byCharge.set(`${client}|${charge}`, made.data);
      return marketingOk({ invoiceNumber: { ...made.data },
        created: true });
    },
  };
}

/** The coordination operations of the in-memory Store. */
export function marketingStoreCoord(clock: MarketingClock): Coord {
  return { ...leases(clock), ...invoices(clock) };
}
