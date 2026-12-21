// The logo order's records (LEDGER 4rp, 4qx, 4rn): the events of an
// order and its file, kept in the service's own records so the host
// needs no folder. The order is paid only by the verified payment the
// host hands to `markLogoPaid`; nothing else adds the `paid` event.
import type { LogoEvent } from "./logo-order";
import type { LogoEvents } from "./logo-ports";
import type { ServiceRecords } from "./records";

const EVENTS = "logo-events";
const FILE = "logo-order-file";

/** The logo form's answers: the name, the sector, the feelings, the
 * uses and the style direction the client picked. */
export type LogoIntake = { name: string; sector?: string;
  feelings: string; uses: string; direction?: string;
  /** The brief's naming line: who the name is for and what it must say.
   * With it, the naming step runs (plan L20). */
  naming?: string;
  /** The old mark or name being replaced: adds the old-to-new page. */
  oldMark?: string };

/** What the order file keeps: who, when opened, the verified payment's
 * proof, and whether the client is regulated (silence never approves
 * a regulated client's work). */
export type LogoFile = { client: string; order: string; opened: string;
  business?: string; regulated: boolean;
  /** The signed intake's answers, for the makers to read. */
  intake?: LogoIntake;
  payment?: { event: string; amount: number; currency: string;
    at: string } };

/** The verified payment, as `paymentRecord` makes it. */
export type VerifiedLogoPayment = { paid: boolean; event: { id: string;
  amount: number; currency: string; at: string } };

const key = (c: string, o: string) => `${c}/${o}`;

/** The events of every logo order, over the service's records. */
export function logoEvents(r: ServiceRecords): LogoEvents {
  return {
    async orders(client) {
      return (await r.list<LogoFile>(FILE))
        .filter((x) => x.value.client === client)
        .map((x) => x.value.order);
    },
    async list(client, order) {
      return await r.get<LogoEvent[]>(EVENTS, key(client, order)) ?? [];
    },
    async add(client, order, e) {
      const was = await r.get<LogoEvent[]>(EVENTS, key(client, order))
        ?? [];
      await r.put(EVENTS, key(client, order), [...was, e]);
    },
  };
}

export const logoFileOf = (r: ServiceRecords, client: string,
  order: string) => r.get<LogoFile>(FILE, key(client, order));

/** Opens an order whose brief the client confirmed in the sign-up flow
 * (the read-back); nothing is paid and nothing is made. Once. */
export async function openLogoOrder(r: ServiceRecords, o: {
  client: string; order: string; at: string; business?: string;
  regulated: boolean; intake?: LogoIntake;
  /** When the client confirmed the brief, where the flow holds it. */
  confirmedAt?: string }): Promise<LogoFile> {
  const was = await logoFileOf(r, o.client, o.order);
  // filed before, perhaps without all its events: add what is missing
  if (was) { await openingEvents(r, o); return was; }
  const file: LogoFile = { client: o.client, order: o.order,
    opened: o.at, regulated: o.regulated,
    ...(o.business ? { business: o.business } : {}),
    ...(o.intake ? { intake: o.intake } : {}) };
  await r.put(FILE, key(o.client, o.order), file);
  await openingEvents(r, o);
  return file;
}

/** The events an opened order stands on, each added once. */
async function openingEvents(r: ServiceRecords,
  o: Parameters<typeof openLogoOrder>[1]): Promise<void> {
  const ev = logoEvents(r);
  const have = new Set((await ev.list(o.client, o.order))
    .map((e) => e.kind));
  const when = o.confirmedAt ? { at: o.confirmedAt } : {};
  for (const kind of ["intake", "brief-confirmed"] as const) {
    if (!have.has(kind)) await ev.add(o.client, o.order, { kind, ...when });
  }
  const ask = o.intake?.naming?.trim(), old = o.intake?.oldMark?.trim();
  if ((ask || old) && !have.has("naming-asked")) {
    await ev.add(o.client, o.order, { kind: "naming-asked",
      rebrand: Boolean(old), ...when });
  }
}

/** The only door that pays a logo order: the verified event, once. */
export async function markLogoPaid(r: ServiceRecords, client: string,
  order: string, rec: VerifiedLogoPayment): Promise<boolean> {
  const f = await logoFileOf(r, client, order);
  if (!f || rec.paid !== true) return false;
  if (f.payment) {
    // the file took this payment but its event was not written
    if (f.payment.event === rec.event.id) {
      await addPaid(r, client, order, f.payment.at);
    }
    return false;
  }
  await r.put(FILE, key(client, order), { ...f, payment: {
    event: rec.event.id, amount: rec.event.amount,
    currency: rec.event.currency, at: rec.event.at } });
  await addPaid(r, client, order, rec.event.at);
  return true;
}

async function addPaid(r: ServiceRecords, client: string, order: string,
  at: string): Promise<void> {
  const ev = logoEvents(r);
  if ((await ev.list(client, order)).some((e) => e.kind === "paid")) return;
  await ev.add(client, order, { kind: "paid", at });
}
