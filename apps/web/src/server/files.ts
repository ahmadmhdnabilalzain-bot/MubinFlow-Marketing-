// Kept files, served only to a seat that may open them. The operator
// opens any file of any client. A client's person opens a file of
// their own client only when a page of theirs names it: part W2 adds
// the previews it shows to `clientMayOpen`.
import { kit } from "./host";
import type { Seat } from "./seat";

const TYPES: Record<string, string> = { png: "image/png",
  jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
  gif: "image/gif", mp4: "video/mp4", webm: "video/webm" };

async function clientMayOpen(_seat: Seat, _client: string,
  _ref: string): Promise<boolean> {
  return false;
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

export async function readFile(client: string, ref: string) {
  const k = await kit();
  const g = await k.ports.files.read(client, ref);
  if (!g.ok) return null;
  const ext = ref.split(".").pop()?.toLowerCase() ?? "";
  return { bytes: g.bytes, type: TYPES[ext] ?? "application/octet-stream" };
}
