// Where a search order reaches the fix door (LEDGER 4vy, 4rw, 4kg): the
// order's delivered change set becomes the fixes the client's own
// WordPress connector can make, shown to the client in their language,
// and applied only after their yes (search-fixes.ts). Only the findings
// below are fixable alone; every other item stays in the pack for the
// client's developer. The new words come from the copywriter seat
// through the knowledge door, and a reply that is not one plain line of
// the right length is refused. Nothing is written by anything here.
import type { SearchOrder } from "@payroll/marketing-worker-service";
import {
  proposeFix, type Fix, type FixPorts, type Kind, type Refusal,
  type Shown, type Want,
} from "../../worker-service/src/search-fixes";
import type { Ask, ProfileOf } from "./search-doors";

type Lang = "en" | "ar";
type Ans<T> = ({ ok: true } & T) | Refusal;
export type Page = { id: number; link: string; title: string };
/** The connector's page read, as much of it as this module uses. */
export type PageReader = {
  readPages(client: string, input: { perPage: number; page: number }):
  Promise<Ans<{ items: Page[]; next: number | null }>>;
};

/** The findings a fix may answer alone: the change it makes, and how
 * long the new words may be. */
export const REACH: Record<string, { kind: Kind; max: number;
  what: string }> = {
  "title-missing": { kind: "title", max: 60, what: "page title" },
  "desc-missing": { kind: "meta-description", max: 160,
    what: "meta description" },
};

const key = (u: string): string => {
  try {
    const x = new URL(u);
    return `${x.host}${x.pathname.replace(/\/+$/, "")}`;
  } catch { return u; }
};

/** The pages of the site, as the connector shows them (to 10 pages of
 * 50, then it stops). */
export async function sitePages(r: PageReader, client: string):
Promise<Ans<{ pages: Page[] }>> {
  const pages: Page[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const got = await r.readPages(client, { perPage: 50, page });
    if (!got.ok) return got;
    pages.push(...got.items);
    if (got.next === null) break;
  }
  return { ok: true, pages };
}

/** One line of new words, or a refusal: nothing else is taken. */
export function wordsOf(text: string, max: number): string {
  const t = text.trim();
  if (t === "" || t.length > max || /[\u0000-\u001f\u007f"]/.test(t)) {
    throw new Error(`the writer's answer is not one plain line of at `
      + `most ${max} characters`);
  }
  return t;
}

/** The wishes for a delivered order: one for each fixable finding and
 * each page of the site where the audit saw it. A page the connector
 * does not show is left out, and said so in `left`. */
export async function wishesOf(o: { ask: Ask; pages: Page[];
  order: SearchOrder; profile?: ProfileOf; above?: string }):
Promise<{ wants: Want[]; left: string[] }> {
  const known = await o.profile?.(o.order.client) ?? "";
  const wants: Want[] = [];
  const left: string[] = [];
  for (const item of o.order.set?.items ?? []) {
    const rule = REACH[item.id];
    if (!rule) continue;
    for (const e of item.evidence) {
      const page = o.pages.find((p) => key(p.link) === key(e.url));
      if (!page) { left.push(`${item.id}: ${e.url}`); continue; }
      const text = await o.ask({ role: "copywriter",
        system: `You write one ${rule.what} for a page of a UAE `
          + "business's site. Reply with the new words only, one line, "
          + `at most ${rule.max} characters, no quotation marks.`,
        task: JSON.stringify({ site: o.order.site, page: e.url,
          now: page.title, ...(o.order.brief ? { brief: o.order.brief }
            : {}) }) + known + (o.above ? `\n\n${o.above}` : "") });
      wants.push({ kind: rule.kind, type: "page", id: page.id,
        finding: item.id, to: wordsOf(text, rule.max) });
    }
  }
  return { wants, left };
}

/** The strategy and its judge of one order's new words (5cm,
 * tools/lib/brief-chain.mjs). */
export type SearchChain = {
  above(brief: string, sector?: string): Promise<string>;
  faults(name: string, script: unknown, shown: unknown):
  Promise<string[]>;
};

// the words written under the strategy; sent back once with the
// reason, then refused: no line that any business could carry is shown
async function chainedWishes(o: Parameters<typeof wishesOf>[0]
  & { chain: SearchChain }) {
  const brief = JSON.stringify(o.order.brief ?? { site: o.order.site });
  const above = await o.chain.above(brief, o.order.brief?.sector);
  let why: string[] = [];
  for (let tries = 0; tries < 2; tries++) {
    const got = await wishesOf({ ...o, above: why.length
      ? `${above}\nSent back: ${why.join("; ")}` : above });
    if (!got.wants.length) return got;
    why = await o.chain.faults("fixes", got.wants.map((w) => w.to),
      got.wants.map((w) => w.finding));
    if (!why.length) return got;
  }
  throw new Error(`refused: ${why.join("; ")}`);
}

/** The fixes of a delivered order, worked out as a diff for the client
 * to see. It reads the site and writes nothing. */
export async function proposeForOrder(o: { fix: FixPorts;
  read: PageReader; ask: Ask; order: SearchOrder; profile?: ProfileOf;
  chain?: SearchChain }):
Promise<Ans<{
  fix: Fix; shown: Shown[]; left: string[] }>> {
  const set = o.order.set;
  if (!set || !o.order.done.includes("handover")) return { ok: false,
    code: "not-delivered", message: "the change set has not been "
    + "delivered; fixes are made only from a delivered set" };
  const read = await sitePages(o.read, o.order.client);
  if (!read.ok) return read;
  const asked = { ask: o.ask, pages: read.pages, order: o.order,
    ...(o.profile ? { profile: o.profile } : {}) };
  const { wants, left } = o.chain
    ? await chainedWishes({ ...asked, chain: o.chain })
    : await wishesOf(asked);
  if (wants.length === 0) return { ok: false, code: "nothing-to-fix",
    message: "no finding of this set is one a fix can make alone" };
  const r = await proposeFix(o.fix, o.order.client, set, wants);
  return r.ok ? { ...r, left } : r;
}

/** What the client reads for one change, in their language: the words
 * the store holds for the finding (the Arabic once its gate record
 * passes, 4me), then the change as the connector gives it. */
export function shownLines(shown: Shown[], lang: Lang): string[] {
  return shown.map((s) => `${s.title[lang]} [${s.change}] `
    + `${s.field}: ${JSON.stringify(s.before)} -> `
    + JSON.stringify(s.after));
}
