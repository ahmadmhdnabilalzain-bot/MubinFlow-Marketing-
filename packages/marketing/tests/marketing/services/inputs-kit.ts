// A rig's task finds its inputs on file, as a real one does: the
// documents a sample says it is built from, filed before it is used.
import { MARKETING_ARTIFACTS, marketingDocumentStorageKey }
  from "@payroll/contract";
import { submission, identity, ofJob, RIG, type M2aRig }
  from "./m2a-kit";
import { underYes } from "./yes-kit";

type Ref = { artifact: string; version: number };

/** The documents a rig writes itself, each by the call that writes it. */
type Own = Map<string, () => Promise<void>>;

/** The samples filed only so that a citation has its document. */
const standIns = new WeakMap<object, Set<string>>();

/** Takes a stand-in away, for the test now writes that document. */
export async function dropStandIn(r: M2aRig, artifact: string,
  version: number, client = r.client) {
  const of = `${client}/${artifact}@${version}`;
  if (!standIns.get(r.ports.store)?.delete(of)) return;
  const l = await r.ports.store.list(client, "document", (d) =>
    d.envelope.artifact === artifact && d.envelope.version === version);
  for (const d of l.ok ? l.records : []) {
    await r.ports.store.remove(client, "document",
      marketingDocumentStorageKey(d.record as never), d.version);
  }
}

/** Once the test's own document is on file, no stand-in of another
 * version of it stays: a later one would pass for the current draft. */
export async function dropOtherStandIns(r: M2aRig, artifact: string,
  client = r.client) {
  const head = `${client}/${artifact}@`;
  for (const of of [...standIns.get(r.ports.store) ?? []]) {
    if (of.startsWith(head)) {
      await dropStandIn(r, artifact, Number(of.slice(head.length)), client);
    }
  }
}

/** Files what the sample of `artifact` is built from; answers the
 * citations no document can be filed for, the circle closing on it. */
export async function fileInputs(r: M2aRig, artifact: string,
  client = r.client) {
  const lost = new Set<string>();
  if (!MARKETING_ARTIFACTS.some((a) => a.id === artifact)) return lost;
  const refs = sampleCites(artifact, 1, client);
  const chain = new Set([`${artifact}@1`]);
  for (const ref of refs) {
    if (!await fileRef(r, ref, client, chain)) {
      lost.add(`${ref.artifact}@${ref.version}`);
    }
  }
  return lost;
}

/** Files one referred document, unless that version is on file. The
 * samples cite each other in circles, so it is filed citing nothing where
 * its kind allows that, and else after what it cites. False where the
 * circle leaves it no way to be filed. */
export async function fileRef(r: M2aRig, ref: Ref, client = r.client,
  chain = new Set<string>(), own?: Own): Promise<boolean> {
  const of = `${ref.artifact}@${ref.version}`;
  if (chain.has(of)) return false;
  const mine = own?.get(of);
  if (mine) return mine().then(() => true);
  if (await onFile(r, ref, client)) return true;
  const filed = () => {
    const mine = standIns.get(r.ports.store) ?? new Set<string>();
    standIns.set(r.ports.store, mine.add(`${client}/${of}`));
    return true;
  };
  if ((await write(r, ref, client, [])).ok) return filed();
  const within = new Set(chain).add(of);
  const held: Ref[] = [];
  for (const c of sampleCites(ref.artifact, ref.version, client)) {
    if (await fileRef(r, c, client, within, own)) held.push(c);
  }
  return (await write(r, ref, client, held)).ok ? filed() : false;
}

async function onFile(r: M2aRig, ref: Ref, client: string) {
  // one filed for another job does not stand for this one
  const l = await r.ports.store.list(client, "document", (d) =>
    d.envelope.artifact === ref.artifact
    && d.envelope.version === ref.version && (d.jobNumber === undefined
      || RIG.job === undefined || d.jobNumber === RIG.job));
  return l.ok && l.records.length > 0;
}

const sampleCites = (artifact: string, version: number, client: string) =>
  submission(artifact, version, "draft", client, true).document.envelope
    .builtFrom as unknown as Ref[];

function write(r: M2aRig, ref: Ref, client: string, builtFrom: Ref[]) {
  const s = submission(ref.artifact, ref.version, "draft", client, true);
  const record = { client, body: s.document.body, ...ofJob(),
    ...identity(ref.artifact),
    envelope: { ...s.document.envelope, builtFrom } };
  return underYes(r.ports.store, client, record, () =>
    r.ports.store.create(client, "document", record as never));
}

type Store = M2aRig["ports"]["store"];
type Cites = { envelope: { builtFrom?: unknown; artifact?: unknown;
  version?: unknown } };

/** Writes a rig's own records, each after what it cites: another of
 * them first where it cites one, else a sample. `bare`: no sample where
 * the record can do without, for an extra document changes what a flow
 * goes on to ask for. */
export async function fileAll<T extends Cites>(store: Store,
  client: string, records: T[], write: (record: T) => Promise<void>,
  bare = false) {
  const r = { client, ports: { store } } as unknown as M2aRig;
  const own: Own = new Map();
  // those being written now: none of them can be cited by what it needs
  const open = new Set<string>();
  for (const rec of records) {
    const of = `${rec.envelope.artifact}@${rec.envelope.version}`;
    let done: Promise<void> | undefined;
    const mine = async (refs: Ref[]) => {
      await dropStandIn(r, String(rec.envelope.artifact),
        Number(rec.envelope.version));
      await write({ ...rec,
        envelope: { ...rec.envelope, builtFrom: refs } });
    };
    own.set(of, () => done ??= (async () => {
      open.add(of);
      const refs = ((rec.envelope.builtFrom ?? []) as Ref[]).filter(
        (c) => !open.has(`${c.artifact}@${c.version}`));
      const full = async () => {
        const cites: Ref[] = [];
        for (const c of refs) {
          await fileRef(r, c, client, new Set(open), own).then(
            (ok) => ok && cites.push(c), () => undefined);
        }
        await mine(cites);
      };
      if (!bare) await full();
      else {
        // what the rig writes itself, and what is on file already
        const theirs: Ref[] = [];
        for (const c of refs) {
          if (own.has(`${c.artifact}@${c.version}`)) {
            await fileRef(r, c, client, open, own);
          } else if (!await onFile(r, c, client)) continue;
          theirs.push(c);
        }
        await mine(theirs).catch(full);
      }
      open.delete(of);
    })());
  }
  for (const make of own.values()) await make();
}

/** For a rig that writes one record itself: files what it cites, under
 * the record's own job where it names one. */
export async function fileCited(store: Store, client: string,
  record: Cites & { jobNumber?: string }) {
  const r = { client, ports: { store } } as unknown as M2aRig;
  const was = RIG.job;
  RIG.job = record.jobNumber ?? was;
  try {
    for (const ref of (record.envelope.builtFrom ?? []) as Ref[]) {
      await fileRef(r, ref, client);
    }
  } finally {
    RIG.job = was;
  }
}

/** A document a test writes itself, what it cites filed first. */
export async function createCited(store: Store, client: string,
  record: never) {
  await fileCited(store, client, record);
  return underYes(store, client, record, () =>
    store.create(client, "document", record));
}
