// Work already made does not leave with a picture the client has since
// refused or left in doubt: a piece that names one is held, and the
// account manager gets one row that names it. No file is erased.
import { marketingUsableMaterial } from "./consent-material";
import { marketingPrint } from "./consent-record";
import { marketingHeldAlarm } from "./talks-held";
import type { MarketingStore } from "../ports";

/** Every mark by which a piece could name a picture now held: its name,
 * ref or print, or the address of a page refused. Kept by name. */
export async function marketingHeldMarks(store: MarketingStore,
  client: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const { held } = await marketingUsableMaterial(store, client);
  for (const { record: r } of held) {
    for (const k of [r.name, r.ref, r.print]) if (k) out.set(k, r.name);
  }
  const all = await store.list(client, "client-consent");
  if (!all.ok) throw new Error(all.message);
  const latest = new Map(all.records.map((x) => x.record)
    .sort((a, b) => a.askedAt.localeCompare(b.askedAt))
    .map((r) => [`${r.kind} ${r.subject}`, r]));
  for (const r of latest.values()) {
    if (r.answer !== "no") continue;
    const name = r.took?.[0] ?? r.subject;
    for (const k of [r.subject, ...(r.took ?? [])]) out.set(k, name);
  }
  return out;
}

function strings(v: unknown, into: string[] = []): string[] {
  if (typeof v === "string") into.push(v);
  else if (v && typeof v === "object") {
    for (const x of Object.values(v)) strings(x, into);
  }
  return into;
}

/** The held pictures a piece's content names; a row is filed for them. */
export async function marketingPieceHeld(store: MarketingStore,
  client: string, piece: string, content: unknown, at: string):
  Promise<string[]> {
  const marks = await marketingHeldMarks(store, client);
  const names = [...new Set(strings(content)
    .flatMap((s) => marks.get(s) ?? []))];
  if (names.length) {
    const subject = `piece ${marketingPrint(Buffer.from(
      `${piece} ${names.join(" ")}`))}`;
    const figures = `${piece} is held: it uses a picture the client has `
      + "not left in use. Make it again without it.";
    await marketingHeldAlarm(store, client, subject, subject, figures, at);
  }
  return names;
}
