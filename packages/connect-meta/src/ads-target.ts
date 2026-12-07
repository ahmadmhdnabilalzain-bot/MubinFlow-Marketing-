// An audience record to Meta's targeting spec. Countries are codes;
// interests are looked up by name with the search the Targeting
// Search page shows (`type=adinterest`), and only an exact name is
// taken. Languages and other places are refused: the pages read show
// how to search them but not the field a spec puts them in.
import type { MarketingAudienceSpec } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { graph, isId, type Ans } from "./graph";
import { RESTRICTED } from "./ads-plan";

const refuse = (m: string) => marketingRefuse("invalid-input", m);
const gone = (m: string) => marketingRefuse("operation-not-offered", m);

/** The rules of the Special Ad Categories page, applied to an
 * audience; they are applied whatever the countries, to be safe. */
export function restricted(a: MarketingAudienceSpec,
  categories: readonly string[]): string | undefined {
  if (!categories.some((c) => RESTRICTED.includes(c))) return undefined;
  const t = a.targeting;
  if (a.source !== "targeting") return `${a.source} audiences are not `
    + "available in a special ad category";
  if (t.interests.length) return "no interests in a special ad category";
  if ((t.ageMin ?? 18) !== 18 || (t.ageMax ?? 65) !== 65) {
    return "age is fixed to 18 to 65+ in a special ad category";
  }
  return undefined;
}

async function interest(ctx: MetaCtx, client: string, token: string,
  name: string): Ans<{ item: { id: string; name: string } }> {
  const r = await graph(ctx, { client, platform: "meta-ads" }, token,
    "search", { type: "adinterest", q: name, limit: 25 });
  if (!r.ok) return r;
  const list = Array.isArray(r.json.data) ? r.json.data : [];
  const hit = list.find((x: any) => String(x?.name).toLowerCase()
    === name.toLowerCase() && isId(String(x?.id)));
  return hit ? marketingOk({ item: { id: String(hit.id),
    name: String(hit.name) } })
    : refuse(`no interest named "${name}" in Meta's search`);
}

/** The targeting object of an ad set, as JSON text. */
export async function targetingOf(ctx: MetaCtx, client: string,
  token: string, a: MarketingAudienceSpec): Ans<{ spec: string }> {
  const t = a.targeting;
  if (t.languages.length) return gone("languages: the pages read show "
    + "how to search locales, not the targeting field for them");
  if (!t.locations.every((l) => /^[A-Z]{2}$/.test(l))) {
    return gone("a place other than a country code needs Meta's key "
      + "from targeting search, which this unit does not resolve");
  }
  const spec: Record<string, unknown> = { geo_locations:
    { countries: t.locations } };
  if (t.ageMin !== undefined) spec.age_min = t.ageMin;
  if (t.ageMax !== undefined) spec.age_max = t.ageMax;
  const found: { id: string; name: string }[] = [];
  for (const n of t.interests) {
    const i = await interest(ctx, client, token, n);
    if (!i.ok) return i;
    found.push(i.item);
  }
  if (found.length) spec.interests = found;
  return marketingOk({ spec: JSON.stringify(spec) });
}
