// Publishing and the way back on a host we reach as files: our release
// goes into a folder of its own, is proved there, and goes live by one
// write of one marked block. Taking the block out is the way back.
import type { SiteFile } from "../adapter";
import { HostError } from "../adapter";
import type { Http } from "../http";
import { following } from "../launch/follow";
import { blockOf, halfOf, same, withBlock, type Redirect }
  from "./block";
import { formFaults, formsOf, redirecting, tellFaults, type Forms }
  from "./forms";
import { at, fill, newName, proofOf, readFile, type Root }
  from "./folder";
import { HTACCESS, liveFaults, look, ours, putHtaccess, type Folder }
  from "./look";

export type SwitchState = {
  /** Every folder made for this order that may still be there. */
  folders?: Folder[];
  /** Those that went live, oldest first. */
  history?: string[];
  /** The folder whose write of `.htaccess` has not been read back. */
  pending?: string;
  /** They had no `.htaccess`, so an empty one is ours to take away. */
  created?: boolean;
  /** Switched to, and the live address not yet read since. */
  unproved?: string;
  /** How the four address forms answered before our block was there. */
  forms?: Forms };
export type Copies = {
  put(key: string, files: SiteFile[]): Promise<void>;
  get(key: string): Promise<SiteFile[] | undefined> };
export type Switching = { site: Root; domain: string; http: Http;
  copies: Copies; state: SwitchState; save(): void; random(): string };

export type Outcome =
  | { code: "live" | "already"; name: string;
    /** For the team's record. */ note?: string }
  /** A release of the client's is the live one, not ours. */
  | { code: "theirs-live"; why: string; print: string }
  | { code: "put-back"; why: string }
  /** Nothing of theirs was written. */
  | { code: "nothing-changed"; why: string; host?: string }
  /** It is not as it should be and we cannot mend it. */
  | { code: "stuck"; why: string; host?: string };

export type Release = { files: SiteFile[]; print: string;
  redirects: Redirect[] };

const bytesOf = (s: string) => new TextEncoder().encode(s);
const why = (e: unknown) => e instanceof Error ? e.message : "a fault";
const base = (i: Switching) => `https://${i.domain}`;

/** What a write is about to do, kept off the host and noted on the
 * order before it is done. */
async function note(i: Switching, name: string, before: Uint8Array | null,
  sent: Uint8Array) {
  await i.copies.put(`${name}-write`, [{ path: "sent", bytes: sent },
    ...(before ? [{ path: "before", bytes: before }] : [])]);
  i.state.pending = name;
  i.save();
}
const done = (i: Switching) => {
  delete i.state.pending;
  i.save();
};

/** A write of ours that broke off is put right from what was kept. Only
 * the one write not yet read back can have broken off: at any other
 * time a short file is the client's own. An empty one may be either, so
 * it is left as it is and said. */
export async function mendHalf(i: Switching):
  Promise<"mended" | "empty" | null> {
  if (!i.state.pending) return null;
  const copy = await i.copies.get(`${i.state.pending}-write`);
  const part = (p: string) => copy?.find((f) => f.path === p)?.bytes ?? null;
  const now = await readFile(i.site, HTACCESS);
  const sent = part("sent"), before = part("before");
  const broke = now !== null && sent !== null && halfOf(now, sent)
    && !same(now, before);
  if (broke && now.length) await putHtaccess(i.site, before);
  done(i);
  return !broke ? null : now.length ? "mended" : "empty";
}

const EMPTY: Outcome = { code: "stuck", why: "your .htaccess is empty "
  + "after a write of ours that was cut off. We did not guess: the copy "
  + "from before it is kept" };

/** The one write: `plan` of the file as it is now. Planned again when
 * it changed under our hand. True when it reads as planned. */
async function replace(i: Switching, name: string,
  plan: (rest: Uint8Array) => Uint8Array | null): Promise<boolean> {
  for (let n = 0; n < 3; n++) {
    const seen = await look(i.site);
    if (seen.broken) return false;
    const next = plan(seen.rest);
    if (next) await note(i, name, seen.bytes, next);
    // read just before the write
    if (!same(await readFile(i.site, HTACCESS), seen.bytes)) continue;
    let fault: unknown;
    try { await putHtaccess(i.site, next); } catch (e) { fault = e; }
    const after = await readFile(i.site, HTACCESS);
    if (same(after, next)) {
      done(i);
      return true;
    }
    if (after && next && halfOf(after, next)) {
      await putHtaccess(i.site, seen.bytes);
    }
    done(i);
    if (fault) throw fault;
  }
  return false;
}

/** The folder filled for this build before, or a new one; its name is
 * on the order before anything is put in it. */
async function folderFor(i: Switching, print: string): Promise<Folder> {
  const was = (i.state.folders ?? []).find((f) => f.print === print
    && !i.state.history?.includes(f.name));
  if (was) return was;
  const made = { name: await newName(i.site), id: i.random(), print };
  i.state.folders = [...i.state.folders ?? [], made];
  i.save();
  return made;
}

/** Only a folder named on this order, with this order's marker, that no
 * block names; the last two that went live stay. */
export async function clearUp(i: Switching): Promise<void> {
  const named = (await look(i.site)).names;
  const stay = [...named, ...(i.state.history ?? []).slice(-2)];
  for (const f of i.state.folders ?? []) {
    if (stay.includes(f.name) || !await ours(i.site, f)) continue;
    await i.site.ops.remove(at(i.site, f.name));
    i.state.folders = i.state.folders!.filter((x) => x.name !== f.name);
    i.save();
  }
}

export async function publish(i: Switching, r: Release): Promise<Outcome> {
  let wrote = false;
  try {
    if (await mendHalf(i) === "empty") return EMPTY;
    const seen = await look(i.site);
    if (seen.broken) return { code: "stuck", why: "the marks around our "
      + "block in your .htaccess are damaged" };
    const on = i.state.folders?.find((f) => seen.names.includes(f.name));
    if (on?.print === r.print && await ours(i.site, on)) {
      return await proved(i, r, on, "already");
    }
    // asked while their rules answer alone; with our block there, kept
    if (!seen.names.length) i.state.forms = await formsOf(i.http, i.domain);
    const forms = i.state.forms ?? {};
    const next = await folderFor(i, r.print);
    await fill(i.site, next.name, next.id, r.files);
    const bad = await proofOf(i.http, base(i), next.name, next.id, r.files)
      ?? await tellFaults(i.http, forms, next.name);
    if (bad) return { code: "nothing-changed", why: bad };
    const block = blockOf(next.name, r.redirects, redirecting(forms));
    // kept so that a later release can be taken back to this one
    await i.copies.put(next.name, [{ path: "block",
      bytes: new TextEncoder().encode(block) }]);
    if (seen.bytes === null) i.state.created = true;
    i.state.unproved = next.name;
    wrote = true;
    if (!await replace(i, next.name, (rest) => withBlock(block, rest))) {
      return { code: "nothing-changed", why: "your .htaccess "
        + "kept changing, or did not take our lines" };
    }
    return await proved(i, r, next, "live");
  } catch (e) {
    const host = e instanceof HostError ? { host: e.code } : {};
    // a fault before the one write: nothing of theirs was touched
    return wrote || i.state.pending ? await afterFault(i, r, e)
      : { code: "nothing-changed", why: why(e), ...host };
  }
}

/** A switch whose live address was never read: it stays when it serves
 * what it says it is, else it is taken out. */
export async function settle(i: Switching): Promise<Outcome | null> {
  if (await mendHalf(i) === "empty") return EMPTY;
  const name = i.state.unproved;
  if (!name) return null;
  const f = i.state.folders?.find((x) => x.name === name);
  if (!(await look(i.site)).names.includes(name) || !f) {
    delete i.state.unproved;
    i.save();
    return null;
  }
  const bad = await liveFaults(following(i.http, i.domain), base(i), f.id,
    [], i.random);
  if (bad.length) return await wayBack(i);
  delete i.state.unproved;
  i.state.history = [...(i.state.history ?? []).filter((n) => n !== name),
    name];
  i.save();
  return { code: "live", name };
}

/** Live is said only after the live address has been read. */
async function proved(i: Switching, r: Release, f: Folder,
  code: "live" | "already"): Promise<Outcome> {
  const bad = await liveFaults(following(i.http, i.domain), base(i), f.id,
    r.files, i.random, r.redirects);
  if (!bad.length && i.state.forms) bad.push(...await formFaults(i.http,
    i.state.forms, i.domain, r.files, i.random));
  if (bad.length) {
    const back = await wayBack(i);
    return back.code === "put-back" || back.code === "nothing-changed"
      ? { code: "put-back", why: bad.join("; ") }
      : { code: "stuck", why: `${bad.join("; ")}; ${"why" in back
        ? back.why : ""}` };
  }
  delete i.state.unproved;
  if (i.state.history?.at(-1) !== f.name) {
    i.state.history = [...i.state.history ?? [], f.name];
  }
  i.save();
  // tidying is never a reason to call a good switch bad
  await clearUp(i).catch(() => undefined);
  return { code, name: f.name };
}

/** A fault part way: what is said comes from the host, not from us. */
async function afterFault(i: Switching, r: Release, e: unknown):
  Promise<Outcome> {
  const host = e instanceof HostError ? e.code : undefined;
  try {
    await mendHalf(i);
    const seen = await look(i.site);
    const on = i.state.folders?.find((f) => f.print === r.print
      && seen.names.includes(f.name));
    if (!on) return { code: "nothing-changed", why: why(e),
      ...(host ? { host } : {}) };
    return await proved(i, r, on, "live");
  } catch (again) {
    return { code: "stuck", why: `${why(e)}; the host could not be read `
      + `after it (${why(again)})` };
  }
}

/** Takes our block out of their file as it is now, or names the release
 * before. */
export async function wayBack(i: Switching): Promise<Outcome> {
  try {
    const mended = await mendHalf(i);
    if (mended === "empty") return EMPTY;
    const seen = await look(i.site);
    if (seen.broken) return { code: "stuck", why: "the marks around our "
      + "block in your .htaccess are damaged, so it was left alone" };
    const on = i.state.folders?.find((f) => seen.names.includes(f.name));
    if (!seen.names.length) return mended
      ? { code: "put-back", why: "our lines are out of your .htaccess" }
      : { code: "nothing-changed", why: "our lines are not in your "
        + ".htaccess" };
    const before = on && await previous(i, on);
    const block = before && (await i.copies.get(before.name))
      ?.find((f) => f.path === "block")?.bytes;
    // a file that held only our lines goes; theirs stays as it is now
    const switched = await replace(i, on?.name ?? seen.names[0]!,
      (rest) => block ? withBlock(new TextDecoder().decode(block), rest)
        : !rest.length && i.state.created ? null : rest);
    if (!switched) return { code: "stuck", why: "your .htaccess did not take "
      + "the change" };
    delete i.state.unproved;
    if (on) i.state.history = (i.state.history ?? [])
      .filter((n) => n !== on.name);
    i.save();
    return { code: "put-back", why: before ? "the release before is live"
      : "our lines are out of your .htaccess" };
  } catch (e) {
    return { code: "stuck", why: why(e) };
  }
}

/** The release that was live before `on`, if its folder still is ours. */
async function previous(i: Switching, on: Folder) {
  const h = i.state.history ?? [];
  const n = h.includes(on.name) ? h.indexOf(on.name) : h.length;
  const f = i.state.folders?.find((x) => x.name === h[n - 1]);
  return f && await ours(i.site, f) ? f : undefined;
}
