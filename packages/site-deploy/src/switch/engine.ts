// Publishing and the way back on a host we reach as files: our release
// goes into a folder of its own, is proved there, and goes live by one
// write of one marked block. Taking the block out is the way back.
import type { SiteFile } from "../adapter";
import { HostError } from "../adapter";
import type { Http } from "../http";
import { following } from "../launch/follow";
import { withBlock, type Redirect } from "./block";
import { formFaults, formsOf, type Forms }
  from "./forms";
import type { Root } from "./folder";
import { checksOf, liveFaults, look, ours, UNCHECKABLE, type Checks,
  type Folder, type Seen } from "./look";
import { takeOver } from "./record";
import { EMPTY, inFile, wayBack } from "./back";
import { clearUp, prepare } from "./prepare";
import { Lost, mendHalf, replace } from "./write";

export { mendHalf } from "./write";
export { takeOut, wayBack } from "./back";
export { clearUp } from "./prepare";

export type SwitchState = {
  /** Every folder made for this order that may still be there. */
  folders?: Folder[];
  /** Those that went live, oldest first. */
  history?: string[];
  /** The folder whose write of `.htaccess` has not been read back. */
  pending?: string;
  /** The sum of the file as it was before that write; null: none. */
  was?: string | null;
  /** They had no `.htaccess`, so an empty one is ours to take away. */
  created?: boolean;
  /** Switched to, and the live address not yet read since. */
  unproved?: string;
  /** What the unproved release is checked against. */
  checks?: Checks;
  /** It failed those checks: never recorded as live, only taken out. */
  refused?: string;
  /** A way back was about to write: to which release, "" for none. */
  backing?: { to: string };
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
  | { code: "put-back"; why: string;
    /** What serves now: a release of ours by name, else "". */
    now?: string }
  /** Nothing of theirs was written. */
  | { code: "nothing-changed"; why: string; host?: string; now?: string;
    /** A write of ours that broke off was put right first. */
    mended?: boolean }
  /** A release of ours is there that nothing on record matches. */
  | { code: "unmatched"; why: string }
  /** It is not as it should be and we cannot mend it. */
  | { code: "stuck"; why: string; host?: string;
    /** It waits for a person before anything is published again. */
    held?: boolean };

export type Release = { files: SiteFile[]; print: string;
  redirects: Redirect[] };

const why = (e: unknown) => e instanceof Error ? e.message : "a fault";
const base = (i: Switching) => `https://${i.domain}`;

export async function publish(i: Switching, r: Release): Promise<Outcome> {
  let wrote = false;
  try {
    if (await mendHalf(i) === "lost") return EMPTY;
    const left = await refusedStill(i);
    if (left) return left;
    const seen = await look(i.site);
    if (seen.broken) return { code: "stuck", why: "the marks around our "
      + "block in your .htaccess are damaged" };
    // a release of ours this order did not write is taken over, or left
    if (seen.names.length && !inFile(i, seen)
      && !await takeOver(i, seen)) {
      return { code: "unmatched", why: "an earlier release of ours is on "
        + "your host and our record does not match it, so nothing was "
        + "written" };
    }
    const on = inFile(i, seen);
    if (on?.print === r.print && await ours(i.site, on)) {
      return await proved(i, r, on, "already");
    }
    // asked while their rules answer alone; with our block there, kept
    if (!seen.names.length) i.state.forms = await formsOf(i.http, i.domain);
    const made = await prepare(i, r);
    if ("why" in made) return { code: "nothing-changed", why: made.why };
    const { next, block } = made;
    if (seen.bytes === null) i.state.created = true;
    i.state.unproved = next.name;
    i.state.checks = checksOf(r.files, r.redirects);
    delete i.state.refused;
    delete i.state.backing;
    wrote = true;
    if (!await replace(i, next.name, (rest) => withBlock(block, rest))) {
      return { code: "nothing-changed", why: "your .htaccess "
        + "kept changing, or did not take our lines" };
    }
    return await proved(i, r, next, "live");
  } catch (e) {
    if (e instanceof Lost) return EMPTY;
    const host = e instanceof HostError ? { host: e.code } : {};
    // a fault before the one write: nothing of theirs was touched
    return wrote || i.state.pending ? await afterFault(i, r, e)
      : { code: "nothing-changed", why: why(e), ...host };
  }
}

/** A switch whose live address was never read: it stays when it serves
 * what it says it is, else it is taken out. */
export async function settle(i: Switching): Promise<Outcome | null> {
  const mend = await mendHalf(i);
  if (mend === "lost") return EMPTY;
  const left: Outcome | null = mend ? { code: "nothing-changed",
    mended: true, why: "your .htaccess was put back from the copy kept" }
    : null;
  const name = i.state.unproved;
  if (!name) return left;
  const f = i.state.folders?.find((x) => x.name === name);
  if (!(await look(i.site)).names.includes(name) || !f) {
    delete i.state.unproved;
    delete i.state.refused;
    i.save();
    return left;
  }
  const bad = i.state.refused ? [i.state.refused] : i.state.checks
    ? await faults(i, f, i.state.checks) : [UNCHECKABLE];
  if (bad.length) return await undo(i, f, bad.join("; "));
  delete i.state.unproved;
  i.state.history = [...(i.state.history ?? []).filter((n) => n !== name),
    name];
  i.save();
  return { code: "live", name };
}

/** Everything a release is held against before it is said to be live. */
async function faults(i: Switching, f: Folder, c: Checks) {
  const bad = await liveFaults(following(i.http, i.domain), base(i), f.id,
    c, i.random);
  if (!bad.length && i.state.forms) bad.push(...await formFaults(i.http,
    i.state.forms, i.domain, c.pages, i.random));
  return bad;
}

/** A release that failed stays failed until it is taken out. */
async function undo(i: Switching, f: Folder, failed: string):
  Promise<Outcome> {
  i.state.unproved = f.name;
  i.state.refused = failed;
  i.save();
  const back = await wayBack(i);
  if (!i.state.unproved) return { code: "put-back", why: failed,
    ...("now" in back ? { now: back.now! } : {}) };
  return { code: "stuck", held: true,
    why: `${failed}; ${"why" in back ? back.why : ""}` };
}

/** A failed release still in their file is taken out before anything. */
async function refusedStill(i: Switching): Promise<Outcome | null> {
  const failed = i.state.refused;
  const name = i.state.unproved;
  if (!failed || !name) return null;
  if (!(await look(i.site)).names.includes(name)) return null;
  const f = i.state.folders?.find((x) => x.name === name)!;
  const out = await undo(i, f, failed);
  return out.code === "stuck" ? out : null;
}

/** Live is said only after the live address has been read. */
async function proved(i: Switching, r: Release, f: Folder,
  code: "live" | "already"): Promise<Outcome> {
  const bad = await faults(i, f, checksOf(r.files, r.redirects));
  if (bad.length) return await undo(i, f, bad.join("; "));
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
    if (await mendHalf(i) === "lost") return EMPTY;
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

