// Work already made does not leave with a picture the client has since
// refused or left in doubt: a piece that names one is held, and the
// account manager gets one row that names it. No file is erased.
import { marketingUsableMaterial } from "./consent-material";
import { marketingPrint } from "./consent-record";
import { marketingClientChats } from "./consent-chats";
import {
  marketingClientRow, marketingClientQuote, MARKETING_ROW_ROOM,
} from "./consent-row";
import { marketingNoWords } from "./consent-state";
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

/** What the client wrote in saying no to the pictures named, quoted. */
export async function marketingRefusedWords(store: MarketingStore,
  client: string, names: readonly string[]): Promise<string> {
  return marketingClientQuote(await marketingRefusedSaid(store, client,
    names));
}

/** The words of the newest no on any of these pictures, whole. */
export async function marketingRefusedSaid(store: MarketingStore,
  client: string, names: readonly string[]): Promise<string> {
  const all = await store.list(client, "client-consent");
  if (!all.ok) throw new Error(all.message);
  const no = all.records.map((x) => x.record).filter((r) =>
    r.answer === "no" && names.includes(r.took?.[0] ?? r.subject))
    .sort((a, b) => a.askedAt.localeCompare(b.askedAt)).at(-1);
  if (!no) return "";
  const said = await store.list(client, "consent-said");
  if (!said.ok) throw new Error(said.message);
  return marketingNoWords(await marketingClientChats(store, client),
    said.records.map((x) => x.record), no);
}

/** A new piece without the refused picture: its row is done. */
async function closed(store: MarketingStore, client: string,
  begins: string, at: string) {
  // an answered one closes too: the thing it waited for has happened
  const open = await store.list(client, "alarm", (a) => !a.closedAt
    && a.figures.startsWith(begins));
  for (const { record, version } of open.ok ? open.records : []) {
    await store.replace(client, "alarm", { ...record, closedAt: at },
      version);
  }
}

/** The held pictures a piece's content names; a row is filed for them. */
export async function marketingPieceHeld(store: MarketingStore,
  client: string, piece: string, content: unknown, at: string):
  Promise<string[]> {
  const marks = await marketingHeldMarks(store, client);
  const begins = `${piece} is held: it uses a picture`;
  const names = [...new Set(strings(content)
    .flatMap((s) => marks.get(s) ?? []))];
  if (names.length) {
    const subject = `piece ${marketingPrint(Buffer.from(
      `${piece} ${names.join(" ")}`))}`;
    const figures = `${begins} the client has not left in use. Make it `
      + "again without it.";
    const words = await marketingRefusedSaid(store, client, names);
    const theirs = marketingClientQuote(words);
    const whole = `${figures} ${theirs}`.trim();
    await marketingClientRow(store,
      client, subject, whole.length <= MARKETING_ROW_ROOM ? whole
        : `${figures} Their words are shown whole with this row.`, at,
      words ? { words, at } : undefined);
  } else await closed(store, client, begins, at);
  return names;
}
