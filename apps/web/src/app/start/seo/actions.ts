"use server";
// The search order's form act: site address, sector, UAE areas, goals
// and the language of the work.
// Files the record once for an order of the signed-in client; the
// answer comes back as a note in the address, with the entries kept so
// a refusal does not lose them.
import { redirect } from "next/navigation";
import { allow } from "../../../server/api-tokens";
import { fileSearchForm } from "../../../server/data/search-form-write";
import { requireSeat } from "../../../server/seat";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const MIN = 60_000;
const many = (f: FormData, k: string) => f.getAll(k).map(String);

/** The radio's answer as languages; no answer stays empty (5bf). */
const chosen = (v: string) => v === "both" ? ["en", "ar"] : v ? [v] : [];

/** Files the form; ends on the page with `r=ok` or `e=<code>`. */
export async function sendSearchForm(f: FormData) {
  const seat = await requireSeat();
  const order = text(f, "order");
  const here = `/start/seo?order=${encodeURIComponent(order)}`;
  if (!allow(`search-form:${seat.signer.userId}`, 10, 10 * MIN)) {
    redirect(`${here}&e=too-many`);
  }
  const input = { site: text(f, "site"), sector: text(f, "sector"),
    areas: many(f, "area"), goals: many(f, "goal"),
    languages: chosen(text(f, "languages")) };
  const r = await fileSearchForm(seat, order, input);
  if (r.ok) redirect(`${here}&r=ok`);
  const keep = new URLSearchParams({ e: r.code, site: input.site,
    sector: input.sector, languages: text(f, "languages") });
  for (const a of input.areas) keep.append("a", a);
  for (const g of input.goals) keep.append("g", g);
  redirect(`${here}&${keep}`);
}
