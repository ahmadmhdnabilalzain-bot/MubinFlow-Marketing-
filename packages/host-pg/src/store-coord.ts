// What the Store holds across calls: the run lease of each client and
// the invoice numbers of all of them. Each decision is one statement
// (a lease) or one transaction holding a lock (an invoice number), so
// two connections racing cannot both pass the same check.
import {
  MarketingClientId, MarketingId,
  MarketingInvoiceNumber as InvoiceNumber,
} from "@payroll/contract";
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingClock,
  type MarketingRunLease, type MarketingStore,
} from "@payroll/marketing/marketing";
import { forClient, acrossClients } from "./scope";
import type { SqlRunner } from "./sql";
import { S } from "./stmts";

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

const asLease = (client: string, purpose: string, owner: string,
  until: number): MarketingRunLease => ({ client, purpose, owner,
  expiresAt: new Date(until).toISOString() });

const may = (cap: unknown) => marketingHolds(cap, "worker")
  || marketingHolds(cap, "run");

const valid = (client: unknown, input: any) =>
  MarketingClientId.safeParse(client).success
  && typeof input?.owner === "string" && OWNER.test(input.owner)
  && (input.purpose === undefined || (typeof input.purpose === "string"
    && PURPOSE.test(input.purpose)));

function leases(db: SqlRunner, clock: MarketingClock): Pick<Coord,
  "acquireRunLease" | "renewRunLease" | "releaseRunLease"> {
  const take = (renew: boolean): Coord["acquireRunLease"] =>
    async (cap, client, input) => {
      if (!may(cap)) return denied();
      const ttl = input?.ttlSeconds;
      if (!valid(client, input) || !Number.isInteger(ttl)
        || ttl < 1 || ttl > 86_400) return bad("an owner and a time to live");
      const purpose = input.purpose ?? "worker";
      const now = await nowMs(clock);
      if (Number.isNaN(now)) return bad("the clock gave no time");
      const until = now + ttl * 1000, c = forClient(db, client);
      const won = (await c.run(renew ? S.leaseRenew : S.leaseTake, purpose,
        input.owner, until, now)).rows.length > 0;
      if (won) {
        return marketingOk({ lease: asLease(client, purpose, input.owner,
          until) });
      }
      const h = (await c.run(S.leaseGet, purpose)).rows[0];
      return h && Number(h.until_ms) > now && h.owner !== input.owner
        ? marketingRefuse("lease-held", "another owner holds it")
        : marketingRefuse("lease-lost", "the lease has lapsed");
    };
  return {
    acquireRunLease: take(false), renewRunLease: take(true),
    releaseRunLease: async (cap, client, input) => {
      if (!may(cap)) return denied();
      if (!valid(client, input)) return bad("an owner");
      const r = await forClient(db, client).run(S.leaseDrop,
        input.purpose ?? "worker", input.owner);
      return r.rows.length === 0
        ? marketingRefuse("lease-lost", "not the owner of a lease")
        : marketingOk();
    },
  };
}

function invoices(db: SqlRunner, clock: MarketingClock):
Pick<Coord, "issueInvoiceNumber"> {
  return {
    issueInvoiceNumber: async (cap, input) => {
      if (!marketingHolds(cap, "billing")) return denied();
      const { issuer, year, client, charge } = input ?? {} as never;
      if (!MarketingClientId.safeParse(client).success
        || !MarketingId.safeParse(charge).success) {
        return bad("a client and a charge");
      }
      const at = await nowMs(clock);
      if (Number.isNaN(at)) return bad("the clock gave no time");
      return db.transaction(async (tx) => {
        const wide = acrossClients(tx);
        await wide.run(S.invoiceLock);
        const old = (await forClient(tx, client).run(S.invoiceOf, charge))
          .rows[0];
        if (old) return marketingOk({ created: false, invoiceNumber:
          { ...(old.invoice as object) } as never });
        const next = (await wide.run(S.invoiceNext, issuer, year))
          .rows[0]!.next;
        const made = InvoiceNumber.safeParse({ issuer, year,
          number: Number(next), charge, client,
          issuedAt: new Date(at).toISOString() });
        if (!made.success) {
          return bad("an issuer and a year, the year being this year's");
        }
        const d = made.data;
        await wide.run(S.invoicePut, d.issuer, d.year, d.number, client,
          charge, JSON.stringify(d));
        return marketingOk({ invoiceNumber: { ...d }, created: true });
      });
    },
  };
}

/** The coordination operations of the Store. */
export function pgStoreCoord(db: SqlRunner, clock: MarketingClock): Coord {
  return { ...leases(db, clock), ...invoices(db, clock) };
}
