// A scripted Site for the tests of `site_look`: it writes its pictures
// through the Files port, as the browser package will, and keeps every
// request it was given, so a test can check both.
import {
  marketingOk, marketingRefuse, type MarketingFiles, type MarketingSite,
} from "../../src/marketing";
import { worldAnswers } from "./site-world";

export type FakeSiteOptions = {
  /** Every look is refused with these words (`site-refused`). */
  refuse?: string;
  /** Every look is refused as not connected. */
  off?: boolean;
  /** Answers with a shape the contract does not know. */
  badShape?: boolean;
  /** A picture held under another client's name. */
  foreignRef?: boolean;
  /** A picture held under a purpose that is not the look's. */
  wrongPurpose?: boolean;
  /** Page text to put in the title (a card number, say). */
  title?: string;
  /** A large page: more headings than a fact can hold. */
  tooMany?: boolean;
  /** The look throws. */
  throws?: boolean;
  /** The pages and profiles the cheap read answers from: the made-up
   * site of `site-world.ts`. Unset: the cheap read is not connected. */
  world?: ReturnType<typeof worldAnswers>;
};

const yes = <T>(value: T) => ({ measured: true as const, value });
const no = (why: string) => ({ measured: false as const, why });
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3]);

/** The facts of a small page; `sitemap` is a fact not measured. */
export function fakeFacts(title = "Sunrise Bakery") {
  return {
    page: yes({ address: "https://bakery.example/menu", status: 200,
      title, description: "Fresh bread", language: "en",
      direction: "ltr" as const }),
    headings: yes([{ level: 1, text: "Our bread" }]),
    words: yes(120),
    links: yes({ total: 4, own: 3, listed: [] }),
    pictures: yes({ total: 2, withoutAlt: 1, listed: [] }),
    forms: yes([]), buttons: yes(["Order now"]),
    structuredData: yes({ blocks: 0, types: [] }),
    marks: yes({ canonical: null, robots: null, hreflang: [] }),
    sitemap: no("the request was refused"),
    robotsFile: yes({ exists: true, status: 200 }),
    weight: yes({ transferBytes: 900000, requests: 31 }),
    timing: yes({ domContentLoadedMs: 800, loadMs: 1900,
      firstPaintMs: null }),
    consoleErrors: yes([]), fonts: yes(["Georgia"]), colours: yes([]),
  };
}

/** A fake viewer; `log` holds every request it was given. */
export function fakeSite(files: MarketingFiles, o: FakeSiteOptions = {}) {
  const log: { client: string; request: unknown }[] = [];
  const site: MarketingSite = {
    read: async (client, request) => {
      log.push({ client, request });
      if (!o.world) return marketingRefuse("not-connected", "off");
      return marketingOk({ reads: request.addresses.map((a) =>
        o.world!.read(a, request.allowed) as never) });
    },
    text: async (client, request) => {
      log.push({ client, request });
      if (!o.world) return marketingRefuse("not-connected", "off");
      return marketingOk(o.world.text(request.address));
    },
    look: async (client, request) => {
    log.push({ client, request });
    if (o.throws) throw new Error("boom");
    if (o.off) return marketingRefuse("not-connected", "off");
    if (o.refuse) return marketingRefuse("site-refused", o.refuse);
    if (o.badShape) return marketingOk({ looked: { nonsense: 1 } as never });
    const owner = o.foreignRef ? "another-client" : client;
    const put = await files.put(owner, { purpose: o.wrongPurpose ? "other"
      : "evidence", bytes: png, extension: "png" });
    if (!put.ok) return marketingRefuse("failed", put.message);
    return marketingOk({ looked: { view: request.view, pageHeightPx: 2400,
      pictures: [{ ref: put.ref, fromTop: 0, part: "top" as const }],
      facts: o.tooMany ? { ...fakeFacts(o.title), headings: yes(
        Array.from({ length: 90 }, (_, i) => ({ level: 2,
          text: `Heading ${i}` }))) } : fakeFacts(o.title) } });
  } };
  return { site, log };
}
