// Kept files, served only to a seat that may open them. The operator
// opens any file of any client. A client's person opens a file of
// their own client only when a post of theirs names it.
import { marketingFileSize } from "@payroll/marketing/marketing";
import { kit } from "./host";
import type { Seat } from "./seat";

const TYPES: Record<string, string> = { png: "image/png",
  jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
  gif: "image/gif", mp4: "video/mp4", webm: "video/webm",
  mov: "video/quicktime" };

/** A client's person opens a file of their own client only when a
 * post of theirs names it, or it is one of their uploads. */
async function clientMayOpen(_seat: Seat, client: string,
  ref: string): Promise<boolean> {
  const k = await kit();
  const posts = await k.ports.store.list(client, "post");
  if (posts.ok && posts.records.some((r) =>
    r.record.media.includes(ref))) return true;
  const intake = await k.ports.store.get(client, "intake", client);
  return intake.ok && intake.record.files.some((f) => f.ref === ref);
}

export async function fileAllowed(seat: Seat, client: string,
  ref: string): Promise<boolean> {
  const k = await kit();
  const r = await k.ports.identity.require(seat.session, client,
    ["client-owner", "client-member", "operator"]);
  if (!r.ok) return false;
  if (seat.reader === "operator") return true;
  return clientMayOpen(seat, client, ref);
}

export const typeOf = (ref: string) =>
  TYPES[ref.split(".").pop()?.toLowerCase() ?? ""]
  ?? "application/octet-stream";

export async function readFile(client: string, ref: string) {
  const k = await kit();
  const g = await k.ports.files.read(client, ref);
  if (!g.ok) return null;
  const ext = ref.split(".").pop()?.toLowerCase() ?? "";
  return { bytes: g.bytes, type: TYPES[ext] ?? "application/octet-stream" };
}

/** A kept file as a stream, with its size and type, for a download: a
 * film is sent in pieces and never held whole. */
export async function streamFile(client: string, ref: string,
  range?: { start: number; end: number }) {
  const k = await kit();
  const g = await k.ports.files.readStream(client, ref, range);
  if (!g.ok) return null;
  const ext = ref.split(".").pop()?.toLowerCase() ?? "";
  return { stream: g.stream, size: g.size,
    type: TYPES[ext] ?? "application/octet-stream" };
}

/** A single `Range: bytes=a-b` header (`a-`, `-n` too) read against a
 * file of `size` bytes: the ends, "none" when there is no such header,
 * or "bad" when it cannot be met (the answer is 416). */
export function parseRange(header: string | null, size: number):
{ start: number; end: number } | "none" | "bad" {
  if (!header) return "none";
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "") || size < 1) return "bad";
  const start = m[1] === "" ? Math.max(0, size - Number(m[2]))
    : Number(m[1]);
  const end = m[1] === "" || m[2] === "" ? size - 1
    : Math.min(Number(m[2]), size - 1);
  return start > end || start >= size ? "bad" : { start, end };
}

/** The size of a kept file, from opening it and reading none of it. */
export async function sizeOfFile(client: string, ref: string) {
  return marketingFileSize((await kit()).ports.files, client, ref);
}
