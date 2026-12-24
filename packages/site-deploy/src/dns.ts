// DNS changes (step 9): every record copied before a change, only the
// records in the approved plan changed, mail records compared before
// and after, any break a stop with the zone put back. Ownership,
// contacts, transfer and the authorisation code are not here at all.
import { type Answer, ok, refuse } from "./answer";
import { HostError } from "./adapter";
import { checkRelease, hashOf, type ReleaseRecord } from "./release";

export type DnsRecord = {
  id?: string; type: string; name: string; content: string;
  ttl: number; proxied?: boolean; priority?: number;
};

/** A DNS host with an API. The registrar is not one: see registrar.ts. */
export interface DnsProvider {
  readonly name: string;
  list(zone: string): Promise<DnsRecord[]>;
  create(zone: string, r: DnsRecord): Promise<DnsRecord>;
  update(zone: string, id: string, r: DnsRecord): Promise<void>;
  remove(zone: string, id: string): Promise<void>;
}

export type Snapshot = {
  zone: string; takenAt: string; records: DnsRecord[]; hash: string;
};

const MAIL_TYPES = new Set(["MX"]);
const MAIL_TXT = /^(v=spf1|v=dkim1|v=dmarc1|k=rsa|p=)/i;

/** Mail-bearing records: MX, SPF, DKIM, DMARC, and mail verification. */
export function isMail(r: DnsRecord): boolean {
  if (MAIL_TYPES.has(r.type)) return true;
  const n = r.name.toLowerCase();
  if (n.includes("_domainkey") || n.startsWith("_dmarc.")) return true;
  const c = r.content.replace(/^"|"$/g, "");
  return r.type === "TXT" && MAIL_TXT.test(c);
}

const key = (r: DnsRecord) => `${r.type}|${r.name.toLowerCase()}|${r.content}`;

export async function snapshot(
  p: DnsProvider, zone: string, at: string,
): Promise<Snapshot> {
  const records = await p.list(zone);
  return { zone, takenAt: at, records,
    hash: hashOf(records.map(({ id: _id, ...r }) => r)) };
}

export type Change =
  | { op: "create"; record: DnsRecord }
  | { op: "update"; id: string; record: DnsRecord }
  | { op: "delete"; id: string };

export type Plan = {
  zone: string; web: Change[]; mail: Change[]; base: string;
};

const FORBIDDEN = new Set(["NS", "SOA"]);

/** A plan from changes: mail changes listed apart from web changes;
 * a change to NS or SOA is refused (the registrar's, not ours). */
export function planChanges(
  snap: Snapshot, changes: Change[],
): Answer<{ plan: Plan }> {
  const web: Change[] = []; const mail: Change[] = [];
  for (const c of changes) {
    const old = c.op === "create" ? undefined
      : snap.records.find((r) => r.id === c.id);
    if (c.op !== "create" && !old) {
      return refuse("record-not-in-snapshot", `record ${c.id} is not in `
        + "the copy taken first; take a new copy", "retry");
    }
    const rec = c.op === "delete" ? old : c.record;
    if (rec && FORBIDDEN.has(rec.type.toUpperCase())) {
      return refuse("nameserver-change-is-the-clients", "name servers "
        + "are changed at the registrar by the client; we write the "
        + "steps", "client");
    }
    const mailish = (rec && isMail(rec)) || (old && isMail(old));
    (mailish ? mail : web).push(c);
  }
  return ok({ plan: { zone: snap.zone, web, mail, base: snap.hash } });
}

export type Applied = { applied: number; restored: boolean };

/** One thing we did to the zone, enough to take it back. */
type Done = { op: "create"; id: string }
  | { op: "update"; id: string; old: DnsRecord; sent: DnsRecord }
  | { op: "delete"; old: DnsRecord };

async function run(p: DnsProvider, s: Snapshot, cs: Change[],
  done: Done[]) {
  const old = (id: string) => s.records.find((r) => r.id === id)!;
  for (const c of cs) {
    if (c.op === "create") {
      const made = await p.create(s.zone, c.record);
      if (made.id) done.push({ op: "create", id: made.id });
    } else if (c.op === "update") {
      // noted first: a lost reply may still have changed it
      done.push({ op: "update", id: c.id, old: old(c.id),
        sent: c.record });
      await p.update(s.zone, c.id, c.record);
    } else {
      done.push({ op: "delete", old: old(c.id) });
      await p.remove(s.zone, c.id);
    }
  }
}

/** Everything a record says, so a changed time to live, priority or
 * proxy setting is put back too. */
const whole = (r: DnsRecord) =>
  JSON.stringify([key(r), r.ttl, r.priority ?? null, r.proxied ?? null]);

/** Takes back our own changes, last first. A record we did not make is
 * never removed. */
async function undo(p: DnsProvider, zone: string, done: Done[]) {
  for (const d of [...done].reverse()) {
    const now = await p.list(zone);
    if (d.op === "create") {
      if (now.some((r) => r.id === d.id)) await p.remove(zone, d.id);
    } else if (d.op === "update") {
      // where a host names a record by what it says, the id has moved
      const at = now.find((r) => r.id === d.id)
        ?? now.find((r) => key(r) === key(d.sent));
      if (at?.id && whole(at) !== whole(d.old)) {
        await p.update(zone, at.id, d.old);
      }
    } else if (!now.some((r) => whole(r) === whole(d.old))) {
      await p.create(zone, d.old);
    }
  }
}

/** True when everything in the copy is in the zone again. */
async function wholeAgain(p: DnsProvider, s: Snapshot) {
  const have = new Set((await p.list(s.zone)).map(whole));
  return s.records.every((r) => have.has(whole(r)));
}

/** A change that stopped part way: our changes are taken back. */
async function stopped(p: DnsProvider, s: Snapshot, done: Done[],
  e: unknown) {
  const why = e instanceof HostError ? e.message : "fault";
  let back = false;
  try {
    await undo(p, s.zone, done);
    back = await wholeAgain(p, s);
  } catch { /* said below */ }
  return back ? refuse("change-failed", `the change stopped (${why}); `
    + "our changes are taken back", "triage")
    : refuse("zone-not-restored", `the change stopped (${why}) and the `
      + "zone could not be put back: check it against the copy", "triage");
}

/** Mail records present before and not after, or changed. */
export function mailDiff(before: DnsRecord[], after: DnsRecord[]) {
  const was = new Set(before.filter(isMail).map(key));
  const is = new Set(after.filter(isMail).map(key));
  return { lost: [...was].filter((k) => !is.has(k)),
    added: [...is].filter((k) => !was.has(k)) };
}

export type ApplyInput = {
  plan: Plan; snap: Snapshot; webRelease?: ReleaseRecord;
  mailRelease?: ReleaseRecord; at: string;
  /** Our own site's recorded order and the owner's yes; no other DNS
   * is ever written by us. */
  own?: { order: string; ownerYes: string };
};

/** The one order whose DNS we may write: our own site's. */
export const OWN_SITE_ORDER = "mubinflow-ae-site";

/** Applies the plan the client owner released. The web part and the
 * mail part each need their own release. After it the mail records
 * are compared with the copy; a loss we did not plan puts the zone
 * back. */
export async function applyPlan(
  p: DnsProvider, i: ApplyInput,
): Promise<Answer<Applied>> {
  if (i.own?.order !== OWN_SITE_ORDER || !i.own.ownerYes.trim()) {
    return refuse("client-dns", "we do not change a client's DNS: hand "
      + "over the files and the guide, and the client makes every change",
    "client");
  }
  const cur = await snapshot(p, i.plan.zone, i.at);
  if (cur.hash !== i.plan.base) {
    return refuse("zone-changed-since-copy", "the zone changed after the "
      + "copy was taken; copy it again and show the plan again", "retry");
  }
  if (i.snap.zone !== i.plan.zone || i.snap.hash !== i.plan.base) {
    return refuse("copy-not-the-plans", "the copy is not the one the plan "
      + "was made from; make the plan again", "retry");
  }
  const parts: [Change[], ReleaseRecord | undefined][] =
    [[i.plan.web, i.webRelease], [i.plan.mail, i.mailRelease]];
  for (const [cs, rel] of parts) {
    if (!cs.length) continue;
    const h = hashOf({ zone: i.plan.zone, base: i.plan.base, cs });
    const r = checkRelease(rel, "change-dns-and-mail-records", h);
    if (!r.ok) return r;
  }
  let after: DnsRecord[];
  const done: Done[] = [];
  try {
    await run(p, i.snap, [...i.plan.web, ...i.plan.mail], done);
    after = await p.list(i.plan.zone);
  } catch (e) { return stopped(p, i.snap, done, e); }
  const planned = new Set(i.plan.mail.flatMap((c) => {
    const old = c.op === "create" ? undefined
      : i.snap.records.find((r) => r.id === c.id);
    return old ? [key(old)] : [];
  }));
  const d = mailDiff(i.snap.records, after);
  d.lost = d.lost.filter((k) => !planned.has(k));
  if (d.lost.length) {
    await undo(p, i.plan.zone, done);
    // a lost mail record is written again; nothing else is touched
    const have = new Set((await p.list(i.plan.zone)).map(key));
    for (const r of i.snap.records.filter(isMail)) {
      if (!have.has(key(r))) await p.create(i.plan.zone, r);
    }
    return refuse("mail-records-broke", "a mail record was lost; the zone "
      + `is put back (${d.lost.length} mail record). Stopped.`, "triage");
  }
  return ok({ applied: i.plan.web.length + i.plan.mail.length,
    restored: false });
}

/** The hash a release names for one part of a plan. */
export const planPartHash = (plan: Plan, part: "web" | "mail") =>
  hashOf({ zone: plan.zone, base: plan.base, cs: plan[part] });
