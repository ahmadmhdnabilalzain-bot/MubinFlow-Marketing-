// The search order's delivery pack, to the signed-in client person it
// was made for: the same seat check as every other download.
import { records } from "../chat";
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { readZip } from "../zip-store";
import { no, seatFor, yes, type Result } from "./common";

export async function searchZipOf(seat: Seat, client: string,
  id: string): Promise<Result<{ name: string; bytes: Uint8Array }>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const doors = await loadServer<typeof import("../search-doors-node")>(
    "search-doors-node.ts");
  const pack = await doors.searchPackOf(await records(), client, id);
  if (!pack) return no("not-found", "there is no such download");
  // readZip checks the bytes against the hash in the reference
  const bytes = readZip(client, pack.ref);
  return bytes ? yes({ name: pack.name, bytes })
    : no("not-found", "the file is not kept any more");
}
