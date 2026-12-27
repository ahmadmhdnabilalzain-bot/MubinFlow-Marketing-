// The door for a file claimed as material in the intake chat: our look
// at its bytes, then what the client said of it or of the page it shows.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingClientChats } from "./consent-chats";
import { marketingMayFrom, type MarketingMay } from "./consent-door";
import { marketingLookGate } from "./consent-look";
import { marketingConsentNow } from "./consent-state";
import { marketingChatAddress } from "./intake-chat-fields";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";
import type { MarketingMaterialClaim } from "./intake-needs";

export type MarketingClaimsChecked =
  ReadonlyMap<MarketingMaterialClaim, MarketingMay>;

/** The records as the chats stand with what the client just wrote. */
async function asNow(d: MarketingIntakeChatDeps,
  st: MarketingIntakeChatState) {
  const l = await d.ports.store.list(st.client, "client-consent");
  if (!l.ok) return undefined;
  const said = await d.ports.store.list(st.client, "consent-said");
  if (!said.ok) return undefined;
  const heard = said.records.map((r) => r.record);
  const chats = await marketingClientChats(d.ports.store, st.client);
  chats[`intake-chat/${st.service}`] = st.turns;
  return { chats, heard, all: l.records.map((r) => ({ ...r.record,
    ...marketingConsentNow(r.record, chats, heard) }))
    .sort((a, b) => a.askedAt.localeCompare(b.askedAt)) };
}

async function checked(d: MarketingIntakeChatDeps,
  st: MarketingIntakeChatState, c: MarketingMaterialClaim, at: string):
  Promise<MarketingMay | undefined> {
  const up = st.uploads.find((u) => u.name === c.name);
  if (!up) return undefined;
  const file = await d.ports.files.read(st.client, up.ref);
  if (!file.ok) return { ok: false, why: "it cannot be read", no: false };
  const look = await marketingLookGate(d.ports.store, { client: st.client,
    bytes: file.bytes, extension: up.name.split(".").pop()!.toLowerCase(),
    name: up.name, at, since: up.at, seen: up.look, looker: d.looker });
  if (!look.ok) return { ok: false, why: look.why, no: look.found };
  const now = await asNow(d, st);
  if (!now) return { ok: false, no: false,
    why: "what the client said cannot be read" };
  const address = c.address === undefined ? undefined
    : marketingChatAddress(c.address) ?? c.address;
  return marketingMayFrom(now.all, now.chats, now.heard,
    address === undefined
    ? { kind: "picture", subject: look.print, id: c.consent }
    : { kind: "page", subject: address, id: c.consent },
  { needsYes: address !== undefined, standing: "uploaded it for this order",
    since: up.at });
}

export async function marketingClaimsChecked(d: MarketingIntakeChatDeps,
  st: MarketingIntakeChatState, claims: readonly MarketingMaterialClaim[],
  at: string): Promise<MarketingClaimsChecked> {
  const out = new Map<MarketingMaterialClaim, MarketingMay>();
  // what is already held is asked again: a no takes it out at once
  for (const c of [...(st.materials ?? []), ...claims]) {
    const may = await checked(d, st, c, at);
    if (may) out.set(c, may);
  }
  return out;
}
