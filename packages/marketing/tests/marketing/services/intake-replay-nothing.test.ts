// The intake replay for clients with nothing to read (LEDGER 5dq): new,
// home, one-person and never-online businesses. Ids are needs a later
// step has; a need is answered when one line asks it. A screen by words.
import { describe, expect, it } from "vitest";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { marketingChatKey } from "@payroll/contract";
import {
  marketingClientHas, marketingOrderNote, marketingPathWords,
} from "../../../src/marketing";
import { rig } from "./kit.js";
import { giveList } from "./list-kit";

type Line = { en?: string[]; inHand?: string };

const NEEDS: Record<string, RegExp[]> = {
  partner: [/partner|who else (must|has to) agree|family member/],
  opening: [/open(ing)? (date|day)|when (do|will) you open/],
  licencePending: [/licence/, /in process|not (yet )?issued|applied/],
  socialPages: [/instagram|social (media )?(pages?|accounts?|links)/],
  mailbox: [/(create|set up)\w* .*(mailbox|e-?mail address)/],
  payHow: [/how (do )?(your )?customers pay|ways? to pay|payment methods?/],
  guarantee: [/guarantee|warranty/],
  story: [/why did you open/],
  brands: [/more than one brand|which brands/],
  home: [/no address is shown|address may we show|if there is none/],
};

/** name|needs */
const PEOPLE = `
new cafe, licence applied last week|licencePending opening story
home baker, Instagram only|socialPages home payHow
one-man AC repair, phone only|payHow guarantee mailbox
tailor, twenty years, never online|story payHow
second business of a cafe owner|brands partner
clinic not yet open|opening licencePending partner
abaya seller from a flat|home socialPages payHow
two cousins starting a car wash|partner opening payHow
freelance photographer|mailbox payHow socialPages
mobile pet groomer|home payHow guarantee
family grocery, no e-mail at all|mailbox partner
maths tutor on her own|home payHow
perfume maker at market stalls|socialPages opening payHow
moving company, two trucks|guarantee payHow mailbox
nursery fitting out its rooms|opening partner licencePending
carpenter with one workshop|guarantee payHow
caterer working from home|home socialPages payHow
phone repair kiosk|guarantee payHow
boat trips, season not started|opening payHow licencePending
dates farm selling to shops|story partner mailbox
salon opening next month|opening socialPages
cleaning firm, just licensed|opening payHow guarantee
driving school instructor|payHow mailbox
gift box maker, WhatsApp only|socialPages payHow mailbox
pest control, husband and wife|partner guarantee
florist taking a first shop|opening socialPages brands
scrap trader, never needed online|story mailbox
coach leaving employment|opening licencePending mailbox
silent investor must approve|partner story
food cart, Arabic voice notes only|opening payHow home
`.trim().split("\n").map((r) => r.split("|") as [string, string]);

const SETS = ["website", "logo-identity", "organic-social",
  "search-optimisation", "paid-social"] as const;

const held = (set: string, need: string) => (marketingIntakeSet(set as never)
  .stages.flatMap((s) => s.questions) as unknown as Line[]).some((l) => {
  const words = [...(l.en ?? []), l.inHand ?? ""].join(" ").toLowerCase();
  return NEEDS[need]!.every((p) => p.test(words));
});

describe("clients with nothing to read", () => {
  it.each(SETS)("%s: nothing is left for after payment", (set) => {
    expect(PEOPLE.length).toBe(30);
    const open = PEOPLE.map(([, n]) => n.split(" ")
      .filter((need) => !held(set, need)));
    const left = open.filter((o) => o.length > 0).length;
    console.log(`${set}: ${left} of 30 still asked; open: `
      + [...new Set(open.flat())].sort().join(" "));
    expect(left).toBe(0);
  });
});

// Logo before website is the order of work, not a line of any list: the
// same people, with no logo, played through the code that orders it.
const NO_LOGO = ["tailor", "maths tutor", "carpenter", "salon", "cleaning"];

describe("a client with no logo is told what comes first", () => {
  it("asking for a website: logo, then website, then search", () => {
    const none = { logo: false, site: false };
    expect(marketingPathWords(["website", "search-optimisation"], none))
      .toMatch(/logo and business pieces, then the website, then search/);
  });

  it.each(NO_LOGO)("%s: the chat is told from the answers", async (who) => {
    const { host } = await rig();
    const { store } = host.ports;
    const client = "client-nologo";
    await giveList(store, client, "o-1", "website", ["logoFiles", "site"]);
    const key = marketingChatKey(client, "website");
    const r = await store.get(client, "intake-chat", key);
    if (!r.ok) throw new Error(`${who}: no list`);
    const floor = { ...r.record.floor,
      logoFiles: { value: "We have no logo", at: r.record.startedAt } };
    await store.replace(client, "intake-chat",
      { ...r.record, floor }, r.version);
    expect((await marketingClientHas(store, client)).logo).toBe(false);
    expect(await marketingOrderNote(store,
      { client, service: "website", floor }))
      .toMatch(/do you have a logo\?.*start with the logo/s);
  });

  it("every list that waits for a logo asks whether there is one", () => {
    for (const set of ["website", "organic-social", "paid-social"]) {
      expect(marketingIntakeSet(set as never).stages
        .flatMap((s) => s.questions).map((q) => q.field), set)
        .toContain("logoFiles");
    }
  });
});
