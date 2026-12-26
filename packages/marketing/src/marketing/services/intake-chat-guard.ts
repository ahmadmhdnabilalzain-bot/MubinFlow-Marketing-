// What the chat's browser may open and tell (LEDGER 5dq). An address is
// opened only when it already stands, letter for letter, in the client's
// own words, in a link of a page read in this chat, or in a search
// result, so that nothing of the talk can leave in one. A person's own
// profile is never looked up. A refusal holds for the whole chat. And
// only what was really read may be called read.
import {
  marketingAddressKey, marketingLinkedOf, marketingSiteIsSocial,
} from "@payroll/contract";
import {
  marketingBrowseUses, type MarketingCalls,
} from "./intake-chat-figures";

const bare = (h: string) => h.toLowerCase().replace(/^www\./, "");

/** Host and path as written; the scheme, "www." and a last slash say
 * nothing. Null for what is no address. */
export function marketingAddressForm(a: string): string | null {
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(a) ? a : `https://${a}`);
    return `${bare(u.host)}${u.pathname.replace(/\/+$/, "")}${u.search}`;
  } catch {
    return null;
  }
}

const WRITTEN = new RegExp("(?:https?://)?(?:[\\p{L}\\p{N}-]+\\.)+\\p{L}{2,}"
  + "(?::\\d+)?(?:/[^\\s<>\"'`)\\]]*)?", "giu");

/** The addresses written in a text, as their forms. */
export const marketingAddressesIn = (text: string): string[] =>
  [...text.matchAll(WRITTEN)].flatMap((m) => {
    const f = marketingAddressForm(m[0].replace(/[.,;:!?]+$/, ""));
    return f === null ? [] : [f];
  });

/** A social profile, one however it is written; else null. */
export function marketingProfileKey(address: string): string | null {
  const w = marketingLinkedOf(address);
  return w?.kind === "social" && w.handle !== null
    ? `${w.platform}:${w.handle.toLowerCase()}` : null;
}

const PERSON = [/(^|\.)linkedin\.com\/(in|pub)\//,
  /(^|\.)facebook\.com\/(people\/|profile\.php)/];

/** Whether the address is a person's own profile. */
export const marketingPersonPage = (address: string): boolean => {
  const f = marketingAddressForm(address);
  return f !== null && PERSON.some((p) => p.test(f));
};

const keyOf = (address: string) => marketingProfileKey(address)
  ?? marketingAddressForm(address) ?? marketingAddressKey(address);
/** Whether two writings are one page or one profile. */
export const marketingSamePage = (a: string, b: string): boolean =>
  keyOf(a) === keyOf(b);

/** Whether the model did not make this address up: it stands in the
 * client's words, a page read or a search result of this chat. A social
 * profile a search turned up is nobody's to open: only the client's own
 * or one a page links. */
export async function marketingStanding(c: MarketingCalls,
  given: readonly string[], address: string): Promise<boolean> {
  const want = marketingAddressForm(address);
  if (want === null) return false;
  if (given.some((t) => marketingAddressesIn(t).includes(want))) {
    return true;
  }
  const social = marketingSiteIsSocial(address);
  for (const u of await marketingBrowseUses(c)) {
    if (social && u.tool === "search") continue;
    if (u.seen?.some((a) => marketingAddressForm(a) === want)) return true;
    if (u.tool !== "web_read" || u.refused !== undefined) continue;
    const held = await c.ports.store.get(c.client, "site-reading",
      marketingAddressKey(u.address));
    if (held.ok && held.record.links.some((l) =>
      marketingAddressForm(l.address) === want)) return true;
  }
  return false;
}

/** The refusal this address already met in this chat, if one. */
export async function marketingRefusedBefore(c: MarketingCalls,
  address: string) {
  return (await marketingBrowseUses(c)).find((u) => u.refused !== undefined
    && u.tool !== "public_figures"
    && marketingSamePage(u.address, address))?.refused;
}

const PRIVATE_WORDS = [/@/, /\d[\d\s-]{4,}/, /https?:|www\./i,
  /\b(aed|dhs?|dirhams?|usd|budget)\b|\$/i];

/** Why these may not be searched for, or null: a public name, trade and
 * place only; no contact details, money or addresses. */
export function marketingSearchRefusal(words: string): string | null {
  if (!words.trim() || words.length > 80) {
    return "search by the business's name, trade and place only";
  }
  return PRIVATE_WORDS.some((p) => p.test(words))
    ? "search words may not carry contact details, money or addresses"
    : null;
}

const CLAIM = new RegExp("\\bi(?:'ve| have)?\\s+(?:just\\s+)?(?:checked|looked|"
  + "read|opened|visited|seen|saw|reviewed|went)\\b", "i");

/** The addresses a reply says were seen and were not: each must have a
 * read or a look that was not refused, in this chat. */
export async function marketingUnseen(c: MarketingCalls, say: string) {
  const seen = (await marketingBrowseUses(c)).filter((u) =>
    (u.tool === "web_read" || u.tool === "web_capture")
    && u.refused === undefined);
  const forms = new Set(seen.map((u) => marketingAddressForm(u.address)));
  return say.split(/(?<=[.!?])\s+/).filter((s) => CLAIM.test(s))
    .flatMap(marketingAddressesIn).filter((a) => !forms.has(a));
}
