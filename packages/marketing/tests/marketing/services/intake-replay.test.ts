// The intake replay (LEDGER 5dq): how many played clients would still
// be asked something after payment. A question counts as answered only
// when one line of the service's set says it, in its question or in
// what counts as in hand. A screen by words: read new lines by hand too.
import { describe, expect, it } from "vitest";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { PLAYED } from "./intake-replay-clients";

type Line = { en?: string[]; inHand?: string;
  notNeeded?: string };

const SETS = {
  website: ["website"], logo: ["logo-identity"],
  social: ["organic-social"], search: ["search-optimisation"],
  ads: ["paid", "paid-social", "paid-search"],
} as const;

/** Term and monthly calendar: one-off work has neither. */
const MONTHLY = ["organic-social", "search-optimisation", "paid",
  "paid-social", "paid-search"];

/** A question only some sets must hold. */
const ONLY: Record<string, string[]> = { A13: MONTHLY, A14: MONTHLY,
  P2: ["paid", "paid-social"],
  P5: ["paid", "paid-social"], P9: ["paid-search"] };

/** Id: the patterns one line must all match. */
const ASKS: Record<string, RegExp[]> = {
  A1: [/invoice|billing/, /trn|vat/], A2: [/trade licence/, /expir/],
  A3: [/permit/, /expir|holder|who holds/],
  A4: [/agency|not the owner|on behalf/], A5: [/child|guardian/],
  A6: [/\bai\b|ai-made|artificial|generated/],
  A7: [/font/, /music|licen|right|own/], A8: [/report/, /who|receive/],
  A9: [/arabic/, /check|proofread|who writes/], A10: [/vat/, /price/],
  A11: [/which brands|more than one brand|several brands/],
  A12: [/(cannot|can't) (meet|make)|new date|start date/],
  A13: [/how many months|renew|notice to stop/],
  A14: [/(each|every|next) month|following months|whole term/],
  W1: [/domain/, /who (will )?buys?|who pays/], W2: [/host/],
  W3: [/payment (provider|gateway)|cash on delivery/],
  W4: [/booking/, /length|duration|deposit|cancel/],
  W5: [/form/, /fields?|ask the visitor|collect/],
  W6: [/analytics|cookie|pixel/],
  W7: [/careers|vacanc|brochure|download/],
  W8: [/map pin|google maps|location pin|dns|point the domain/],
  W9: [/main one|main language/],
  L1: [/cards/, /stamp/, /letterhead/],
  L2: [/card/, /size|finish|quantity|qr/],
  L3: [/signature/, /disclaimer|device|install|banner/],
  L4: [/stamp/, /size|diameter|colour|round/],
  L5: [/letterhead/, /a4|paper|word file|template|trn/],
  L6: [/presentation|slides/, /number of slides|how many slides|16:9/],
  L7: [/signboard|vehicle|uniform|already (made|printed|painted)/],
  L8: [/which (script|language) leads|leading script/],
  S1: [/who (will )?(publish|post)|which days|posting (days|times)/],
  S2: [/comments/, /who answers/],
  S3: [/send us .*(footage|films|photos)|reach us/],
  S4: [/ramadan|eid\b|national day|occasion/], S5: [/music/],
  S6: [/another agency|someone else .*post|stop posting/],
  S7: [/per platform|each platform/, /films?|pieces/],
  S8: [/two.factor|verification code|sign-in code/],
  K1: [/who (changes|puts|will make)/, /how fast|how soon|days/],
  K2: [/no website/, /first|listing only/],
  K3: [/google (business profile|listing)/, /categor|review|duplicat/],
  K4: [/director(y|ies)|other sites|in your name/],
  K5: [/author|expert/, /consent|agree|may we name/],
  K6: [/pages a month|articles|how many months/],
  P1: [/how long|run for|end date|start and end/],
  P2: [/facebook page/], P3: [/verif/], P4: [/app install/],
  P5: [/lead form/],
  P6: [/whatsapp/, /test message|whatsapp business/],
  P7: [/customer list|past (visitors|customers)|retarget/],
  P8: [/(most|highest|maximum) .*(cost|pay) (per|for)/],
  P9: [/keywords?|words to (buy|block)|negative/],
  P10: [/catalogue|product feed/],
  P11: [/landing|site|page/, /who can (edit|change)/],
  P12: [/pause|stop the ads/],
  A15: [/new name|old name|rebrand/, /date|when|switch/],
  A16: [/closed|closure|holiday|off.season/],
  K7: [/(old|former) (name|address)|used to be/],
  S9: [/giveaway|competition|influencer|paid partnership/],
  S10: [/complaint|bad (comment|review)|escalat/],
  W10: [/(how many|number of) (pages|products)/],
};

/** A line that a new client may skip does not answer these. */
const NEVER_SKIPPED: Record<string, RegExp> = { W2: /no website/ };

const linesOf = (set: string) => marketingIntakeSet(set as never).stages
  .flatMap((s) => s.questions) as unknown as Line[];

function held(id: string, set: string) {
  return linesOf(set).some((l) => {
    const words = [...(l.en ?? []), l.inHand ?? ""]
      .join(" ").toLowerCase();
    const skip = NEVER_SKIPPED[id];
    if (skip && skip.test((l.notNeeded ?? "").toLowerCase())) return false;
    return ASKS[id]!.every((p) => p.test(words));
  });
}

/** A question of another service (a client buying two) is looked for
 * in that service's sets. */
const OF: Record<string, keyof typeof SETS> = { W: "website", L: "logo",
  S: "social", K: "search", P: "ads" };

/** Ruled out by the lead: app installs are no goal and we hold no
 * customer lists. The client is told, so no question is left. */
const NOT_DONE = ["P4", "P7"];

const answered = (id: string, service: keyof typeof SETS) =>
  NOT_DONE.includes(id) || SETS[OF[id[0]!] ?? service]
    .filter((s) => ONLY[id]?.includes(s) ?? true).every((s) => held(id, s));

describe("the played clients", () => {
  it.each(Object.keys(SETS) as (keyof typeof SETS)[])(
    "%s: no question is left for after payment", (service) => {
      const rows = PLAYED[service]!;
      expect(rows.length).toBe(100);
      const open = rows.map(([, ids]) => ids.split(" ")
        .filter((id) => !answered(id, service)));
      const left = open.filter((o) => o.length > 0).length;
      console.log(`${service}: ${left} of ${rows.length} clients still `
        + `asked; open: ${[...new Set(open.flat())].sort().join(" ")}`);
      expect(left).toBe(0);
    });
});
