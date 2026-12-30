// The profile study of a content order (LEDGER 4um, 4uo): the client's
// Instagram handle comes from the order's form record, each profile is
// read through the reader the host is given, and the report is made by
// the report port. The host's own reader is the only way a page is
// read here; no paid scraping service is named or called (4uo). A
// handle that is missing or cannot be read is said so, not guessed.
// The ports are generic so this file needs no package beyond the
// records; the host wires `ig-study` behind them.
import { noTry } from "../../../tools/lib/seat-silence.mjs";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { readSocialForm } from "./social-form";

export type Role = "client" | "rival";
export interface Entry<A> {
  handle: string; role: Role; account?: A; unreadable?: string;
}
/** The reader throws a plain message when a page cannot be read. */
export interface StudyPorts<A, R> {
  read(handle: string, role: Role): Promise<A>;
  report(entries: Entry<A>[]): R;
}
export type StudyResult<R> =
  | { ok: true; handles: string[]; report: R }
  | { ok: false; code: "no-form" | "no-handle"; message: string };

/** A loop guard on one study's reads, well above the five leaders of
 * 4ax; those past it are listed as not read (4za). */
export const MAX_RIVALS = 50;
const HANDLE = /^[a-z0-9._]{1,30}$/;
const NOT_PAGES = new Set(["p", "reel", "reels", "tv", "stories",
  "explore", "accounts", "direct", "tags", "locations"]);

/** `@name`, `name` or a profile address, as the bare lower-case name;
 * undefined when it is none of these. */
export function cleanHandle(raw: string): string | undefined {
  const t = raw.trim().replace(/^@/, "");
  const link = /^(https?:\/\/)?(www\.)?instagram\.com\//i;
  const s = t.replace(link, "").replace(/[/?#].*$/, "").toLowerCase();
  // a post, reel or story address names no page: its first word is not
  // an account
  if (link.test(t) && NOT_PAGES.has(s)) return undefined;
  return HANDLE.test(s) ? s : undefined;
}

const why = (e: unknown) => e instanceof Error ? e.message
  : "the page could not be read";

async function readOne<A>(ports: { read: StudyPorts<A, unknown>["read"] },
  handle: string, role: Role): Promise<Entry<A>> {
  try { return { handle, role, account: await ports.read(handle, role) }; }
  catch (e) {
    // a reader that says nothing is no page that cannot be read
    if (noTry(e)) throw e;
    return { handle, role, unreadable: why(e) };
  }
}

/** The rivals to read: clean, once each, never the client's own page,
 * up to `MAX_RIVALS`. A rival that is no handle is dropped
 * from the read and listed unreadable in the report. */
function rivalsOf(own: string, rivals: string[]) {
  const seen = new Set([own]);
  const ok: string[] = [];
  const bad: Entry<never>[] = [];
  for (const raw of rivals) {
    const h = cleanHandle(raw);
    if (!h) { bad.push({ handle: raw.trim(), role: "rival",
      unreadable: "this is not an Instagram handle" }); continue; }
    if (seen.has(h)) continue;
    seen.add(h); ok.push(h);
  }
  for (const handle of ok.splice(MAX_RIVALS)) {
    bad.push({ handle, role: "rival",
      unreadable: `not read: over ${MAX_RIVALS} rivals on one study` });
  }
  return { ok, bad };
}

/** Study an order: the client's page from its form, then the rivals. */
export async function studyOrder<A, R>(records: ServiceRecords,
  client: string, order: string, ports: StudyPorts<A, R>,
  rivals: string[] = []): Promise<StudyResult<R>> {
  const form = await readSocialForm(records, client, order);
  if (!form) return { ok: false, code: "no-form", message:
    "the order has no form record yet" };
  const raw = form.platforms.find((p) => p.platform.toLowerCase()
    === "instagram")?.handle;
  const own = raw === undefined ? undefined : cleanHandle(raw);
  if (!own) return { ok: false, code: "no-handle", message: raw === undefined
    ? "the form names no Instagram page" : "the form's Instagram handle is "
      + "not a handle" };
  const r = rivalsOf(own, rivals);
  const entries = [await readOne(ports, own, "client")];
  for (const h of r.ok) entries.push(await readOne(ports, h, "rival"));
  const all = [...entries, ...r.bad] as Entry<A>[];
  return { ok: true, handles: [own, ...r.ok], report: ports.report(all) };
}
