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
 * profile a search turned up is nobody's to open until the client was
 * shown it and answered; else only the client's own or one a page
 * links. */
export async function marketingStanding(c: MarketingCalls,
  given: readonly string[], address: string,
  shown: readonly string[] = []): Promise<boolean> {
  const want = marketingAddressForm(address);
  if (want === null) return false;
  if (given.some((t) => marketingAddressesIn(t).includes(want))) {
    return true;
  }
  const social = marketingSiteIsSocial(address);
  // an account the client wrote as @name is theirs to have opened
  const handle = marketingProfileKey(address)?.split(":")[1];
  if (handle !== undefined && given.some((t) => new RegExp(
    `@${handle.replace(/\./g, "\\.")}(?!\\w|\\.\\w)`, "i").test(t))) {
    return true;
  }
  for (const u of await marketingBrowseUses(c)) {
    // unless it was shown to the client and they have answered (5dv)
    if (social && u.tool === "search" && !shown.includes(want)) continue;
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

/** The addresses declared as looked at that no read or look of this
 * chat holds. */
export async function marketingUnseen(c: MarketingCalls,
  checked: readonly string[]) {
  const seen = (await marketingBrowseUses(c)).filter((u) =>
    (u.tool === "web_read" || u.tool === "web_capture")
    && u.refused === undefined);
  const forms = new Set(seen.map((u) => marketingAddressForm(u.address)));
  return checked.flatMap(marketingAddressesIn)
    .filter((a) => !forms.has(a));
}

/** A file's name is written like an address and is none. */
const FILE = new RegExp("^[^/]+\\.(pdf|docx?|xlsx?|pptx?|jpe?g|png|svg|webp|"
  + "gif|heic|mp4|mov|txt|csv|psd)$", "i");

/** The addresses a reply writes that it declared neither as looked at
 * nor as only mentioned: held by structure, in any language. */
export function marketingUndeclared(say: string,
  declared: readonly string[]) {
  const forms = new Set(declared.flatMap(marketingAddressesIn));
  return marketingAddressesIn(say)
    .filter((a) => !forms.has(a) && !FILE.test(a));
}
