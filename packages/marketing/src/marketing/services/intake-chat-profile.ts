// The intake and the client's one profile (LEDGER 4zq): a chat starts
// from what the profile holds, shows it and asks if it still stands,
// never asks it again, and files what the client gives back into it.
import {
  marketingDossierArea,
  marketingDossierBlock, marketingDossierFor, marketingDossierOfIntake,
  marketingDossierOwnWords,
  marketingDossierProduct, marketingProductKey,
  type MarketingDossier, type MarketingDossierArea,
  type MarketingDossierNewFact, type MarketingIntakeChatState,
  type MarketingIntakeService,
} from "@payroll/contract";
import { marketingChatClean } from "./intake-chat-fields";
import { marketingIntakeKnown } from "./intake-chat-sets";

/** Where the profile is kept and a document is filed, as the host
 * brings them. */
export type MarketingDossierPort = {
  read(client: string): Promise<MarketingDossier>;
  keep(client: string, facts: MarketingDossierNewFact[]): Promise<void>;
  /** A file the client sent, with its whole read text: its fact sheet
   * is made and filed. Never throws the chat over. */
  file?(client: string, doc: { name: string; bytes: Uint8Array;
    ref: string; text: string; order: string; service: string;
    product?: string | undefined }): Promise<void>;
  /** A page the client gave the address of, with what they wrote beside
   * it: read and filed as a document is. Never throws the chat over. */
  link?(client: string, page: { url: string; words: string;
    order: string; service: string;
    product?: string | undefined }): Promise<void>;
};

const ADDRESS = new RegExp("(?<![\\w@.])(https?://[^\\s<>\"'()\\[\\]]+"
  + "|(www\\.)?[a-z0-9][a-z0-9-]*(\\.[a-z0-9-]+)*\\.(ae|com|net|org)"
  + "(?![\\w-])(/[^\\s<>\"'()\\[\\]]*)?)", "gi");

/** The web addresses a client wrote, each once, as https addresses. */
export function marketingAddressesIn(words: string): string[] {
  return [...new Set([...words.matchAll(ADDRESS)].map((m) => {
    const bare = m[0].replace(/[.,;:!?،؟]+$/, "");
    return /^https?:/i.test(bare) ? bare : `https://${bare}`;
  }))];
}

/** Every page whose address this message carries goes to the profile. */
export async function marketingProfileLinks(port: MarketingDossierPort
  | undefined, st: MarketingIntakeChatState, words: string) {
  if (!port?.link) return;
  for (const url of marketingAddressesIn(words)) {
    await port.link(st.client, { url, words, order: st.order,
      service: st.service, product: st.product });
  }
}

/** A file the client took off their profile is no longer read to the
 * agent from the chat's own list either. */
export async function marketingWithoutRemoved(port: MarketingDossierPort
  | undefined, st: MarketingIntakeChatState):
Promise<MarketingIntakeChatState> {
  if (!port || st.uploads.length === 0) return st;
  const d = await port.read(st.client);
  const gone = new Set(d.documents.filter((x) => x.removedAt)
    .map((x) => x.ref));
  if (gone.size === 0) return st;
  return { ...st, uploads: st.uploads.map((u) => gone.has(u.ref)
    ? { ...u, summary: "(the client removed this file)" } : u) };
}

// asked again for each order, whatever the profile says
const ORDERS_OWN = new Set(["contact", "site", "usages", "goal"]);
const PER_PRODUCT: MarketingDossierArea[] = ["product", "buyer", "today",
  "cost", "difference", "proof", "not-yet"];

/** The product the chat is about: the one set, else the only product of
 * the client that the client's own words name, else the only one. */
export function marketingChatProduct(st: Pick<MarketingIntakeChatState,
  "product" | "turns">, d: MarketingDossier): string | undefined {
  if (st.product) return marketingDossierProduct(d, st.product)
    ?? st.product;
  const said = ` ${marketingProductKey(st.turns.filter((t) =>
    t.from === "client").map((t) => t.text).join(" "))} `;
  const named = d.products.filter((p) =>
    said.includes(` ${marketingProductKey(p)} `));
  return named.length === 1 ? named[0] : marketingDossierProduct(d);
}

<<<<<<< HEAD
/** One floor answer from the facts of its area, newest first; what
 * does not fit is counted, never cut unsaid. */
function answerOf(says: string[]): string {
  const kept: string[] = [];
  for (const [i, say] of says.entries()) {
    const more = says.length - i - 1;
    const text = [...kept, say].join("; ");
    if (kept.length && text.length > HELD - (more ? 40 : 0)) {
      return `${kept.join("; ")} (and ${says.length - i} more lines in `
        + "their profile)";
    }
    kept.push(say);
  }
  // one line longer than an answer holds is told as shortened
  return marketingChatClean(kept.join("; "));
}
||||||| merged common ancestors
/** One floor answer from the facts of its area, newest first; what
 * does not fit is counted, never cut unsaid. */
function answerOf(says: string[]): string {
  const kept: string[] = [];
  for (const [i, say] of says.entries()) {
    const more = says.length - i - 1;
    const text = [...kept, say].join("; ");
    if (kept.length && text.length > HELD - (more ? 40 : 0)) {
      return `${kept.join("; ")} (and ${says.length - i} more lines in `
        + "their profile)";
    }
    kept.push(say);
  }
  // one line longer than an answer holds is told as shortened
  return marketingToldCut(marketingChatClean(kept.join("; ")), HELD);
}
=======
/** One floor answer from the facts of its area, newest first, whole. */
const answerOf = (says: string[]) => marketingChatClean(says.join("; "));
>>>>>>> origin/claude/w-fourth-join

/** The floor answers the profile already holds for this service. */
export function marketingProfileFloor(d: MarketingDossier,
  service: MarketingIntakeService, product?: string):
Record<string, string> {
  const given = marketingDossierFor(d, { product, task: "talk" }).facts;
  const out: Record<string, string> = {};
  for (const field of marketingIntakeKnown(service)) {
    const area = marketingDossierArea(field);
    if (!area || ORDERS_OWN.has(field)) continue;
    const exact = given.filter((f) => f.key === field);
    // an area holds several questions; only these have one answer each
    const whole = ["buyer", "today", "cost", "difference", "proof",
      "language", "not-yet"].includes(area);
    const from = exact.length ? exact : whole
      ? given.filter((f) => f.area === area) : [];
    if (from.length) out[field] = answerOf(from.map((f) => f.say)
      .reverse());
  }
  return out;
}

/** A new chat's floor with the profile's answers in it, each still to
 * be confirmed by the client. */
export async function marketingPrefillFromProfile<T extends
  Pick<MarketingIntakeChatState, "floor" | "prefilled" | "service"
  | "client" | "turns" | "product">>(port: MarketingDossierPort
  | undefined, st: T, at: string): Promise<T> {
  if (!port) return st;
  const d = await port.read(st.client);
  const product = marketingChatProduct(st, d);
  const floor = { ...st.floor };
  const prefilled = { ...st.prefilled };
  // an answer only prefilled from the profile is read from it afresh:
  // what the client removed meanwhile does not stay
  for (const [field, from] of Object.entries(prefilled)) {
    if (from !== "profile") continue;
    delete floor[field];
    delete prefilled[field];
  }
  for (const [field, value] of Object.entries(
    marketingProfileFloor(d, st.service, product))) {
    if (floor[field]) continue;
    floor[field] = { at, value };
    prefilled[field] = "profile";
  }
  return { ...st, floor, ...(product ? { product } : {}),
    ...(Object.keys(prefilled).length ? { prefilled } : {}) };
}

/** What the agent is shown of the profile; "" when it holds nothing. */
export async function marketingProfileShown(port: MarketingDossierPort
  | undefined, st: MarketingIntakeChatState): Promise<string> {
  if (!port) return "";
  const d = await port.read(st.client);
  const g = marketingDossierFor(d, { task: "talk",
    product: marketingChatProduct(st, d) });
  const ask = !g.product && d.products.length > 1
    ? `\nThe client has these products: ${d.products.join("; ")}. Ask `
      + "which one this order is for, once." : "";
  return `${marketingDossierBlock(g).trim()}${ask}`.trim();
}

/** Files what this chat now holds of the client into the profile. An
 * answer still only prefilled is not a new statement. */
/** What they said that no field holds, filed only as far as their own
 * typed words carry it. */
export async function marketingProfileRemember(port: MarketingDossierPort
  | undefined, st: MarketingIntakeChatState, said: readonly string[] = []) {
  if (!port || !said.length) return;
  const mine = marketingDossierOwnWords({ ...st, research: true });
  const source = { kind: "chat" as const,
    ref: `the ${st.service} intake chat`,
    seat: "client-onboarding" as const };
  await port.keep(st.client, said.map((s) => s.trim())
    .filter((s) => s && mine(s))
    .map((say) => ({ area: "answer" as const, say, source })));
}

export async function marketingProfileKeep(port: MarketingDossierPort
  | undefined, st: MarketingIntakeChatState,
prior?: MarketingIntakeChatState): Promise<string | undefined> {
  if (!port) return undefined;
  const d = await port.read(st.client);
  const product = marketingChatProduct(st, d);
  const from = { kind: "chat" as const,
    ref: `the ${st.service} intake chat`,
    seat: "client-onboarding" as const };
  const of = (s: MarketingIntakeChatState) =>
    marketingDossierOfIntake(s, from);
  // only what the client says in this turn may bring a removed line back
  const before = new Set(prior ? of(prior).map((f) => `${f.area}|${f.say}`)
    : []);
  const facts = of(st).map((f) => prior && f.key && st.floor[f.key]
    && !before.has(`${f.area}|${f.say}`) ? { ...f, stated: true } : f);
  const many = d.products.length > 1 || st.product !== undefined;
  // a product they name that the profile does not is one they added
  const added = st.product && !d.products.some((p) =>
    marketingProductKey(p) === marketingProductKey(st.product!))
    ? [{ area: "product" as const, product: st.product,
      say: `Their product: ${st.product}.`, source: from }] : [];
  await port.keep(st.client, [...added, ...facts.map((f) => many && product
    && PER_PRODUCT.includes(f.area) ? { ...f, product } : f)]);
  return product;
}
