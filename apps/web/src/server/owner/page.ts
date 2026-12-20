// What an owner's page asks for: the seat (or the page that does not
// exist), the facts, the language of the screen and the dataset of a
// subject under the address's range and filters.
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { datasetFor } from "../../owner/build";
import type { Facts } from "../../owner/facts";
import { isLocale } from "../../i18n/config";
import { filtersOf } from "../../owner/scope";
import type { Dataset, Filters, Lang, Subject } from "../../owner/model";
import { requireOwner } from "./access";
import { loadFacts } from "./facts";

export type Q = Record<string, string | string[] | undefined>;
export type OwnerData = { d: Dataset; lang: Lang; f: Filters;
  facts: Facts };

export async function screenLang(): Promise<Lang> {
  const raw = await getLocale();
  return isLocale(raw) ? raw : "en";
}

export async function ownerData(subject: Subject, sp: Promise<Q>,
  id?: string): Promise<OwnerData> {
  const seat = await requireOwner();
  const r = await loadFacts(seat);
  if (!r.ok) notFound();
  const f = { ...filtersOf(await sp), ...(id ? { id } : {}) };
  const d = datasetFor(r.value, subject, f);
  if (!d) notFound();
  return { d, lang: await screenLang(), f, facts: r.value };
}
