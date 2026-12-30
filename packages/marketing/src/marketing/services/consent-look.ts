// The door reads our look at the very bytes: private data, a real face
// or a child is refused, whatever the client said. No look, or one that
// cannot say, means looked at first and held until then.
import type { MarketingPictureLook, MarketingUploadLook }
  from "@payroll/contract";
import { marketingClientRow } from "./consent-row";
import { marketingPrint } from "./consent-record";
import type { MarketingIntakeLooker } from "./intake-chat-types";
import type { MarketingStore } from "../ports";

export type MarketingLookAt = { client: string; bytes: Uint8Array;
  extension: string; name: string; at: string;
  /** A look already made of these bytes (an upload of the chat). */
  seen?: MarketingUploadLook | undefined;
  looker?: MarketingIntakeLooker | undefined;
  /** When the client uploaded these bytes, where they did. */
  since?: string | undefined };
/** `found`: our look found something; else it is only held. */
export type MarketingLooked = { ok: true; print: string }
  | { ok: false; print: string; why: string; found: boolean };

type Said = Pick<MarketingUploadLook, "privateData" | "face" | "child">;
type Full = { privateData: boolean; face: boolean; child: boolean };
const full = (s: Said | undefined): Full | undefined =>
  s?.face === undefined || s.child === undefined ? undefined
    : { privateData: s.privateData, face: s.face, child: s.child };

/** The look on file, or one made and filed now. */
async function lookOf(store: MarketingStore, i: MarketingLookAt,
  print: string): Promise<MarketingPictureLook | undefined> {
  const had = await store.get(i.client, "picture-look", print);
  if (had.ok) return had.record;
  const said = full(i.seen) ?? full(await i.looker?.({
    client: i.client, bytes: i.bytes,
    extension: i.extension, name: i.name, needs: [] })
    .catch(() => undefined));
  if (!said) return undefined;
  const record = { client: i.client, print, at: i.at,
    privateData: said.privateData, face: said.face, child: said.child };
  const w = await store.create(i.client, "picture-look", record);
  return w.ok || w.code === "exists" ? record : undefined;
}

/** A refusal is one row to the account manager for these bytes. */
async function told(store: MarketingStore, i: MarketingLookAt,
  print: string, why: string) {
  const subject = `picture ${print}`;
  await marketingClientRow(store, i.client, subject,
    `${i.name}: ${why}`, i.at, i.since ? { at: i.since } : undefined);
}

export async function marketingLookGate(store: MarketingStore,
  i: MarketingLookAt): Promise<MarketingLooked> {
  const print = marketingPrint(i.bytes);
  const look = await lookOf(store, i, print);
  if (!look) {
    return { ok: false, print, found: false,
      why: "it is held until we have looked at it" };
  }
  // the worse of what is on file and what this caller saw
  const saw = (k: "privateData" | "face" | "child") =>
    look[k] || i.seen?.[k] === true;
  const why = [...(saw("privateData") ? ["private data"] : []),
    ...(saw("face") ? ["a real face"] : []),
    ...(saw("child") ? ["a child"] : [])].join(", ");
  if (!why) return { ok: true, print };
  await told(store, i, print, `our look found ${why}`);
  return { ok: false, print, found: true,
    why: `it may not be used: our look found ${why}` };
}
