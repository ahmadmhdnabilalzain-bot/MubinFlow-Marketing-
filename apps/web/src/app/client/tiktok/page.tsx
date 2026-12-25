// The client's TikTok choices (LEDGER 5di): each post waits until the
// client has said who can see it and what viewers can do.
import { getLocale } from "next-intl/server";
import { TiktokChoices } from
  "../../../components/client/tiktok-choices";
import { Refusal } from "../../../components/refusal";
import { tiktokPosts } from "../../../server/data/tiktok-choices";
import { appLine } from "../../../lib/app-lines";
import { requireClientPerson } from "../../../server/seat";
import { saveChoices } from "./actions";

export async function generateMetadata() {
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  return { title: appLine("tiktok-choices", "title", lang) };
}

export default async function Tiktok({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const q = await searchParams;
  const r = await tiktokPosts(seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  return <TiktokChoices posts={r.value} l={lang} save={saveChoices}
    answer={q["r"]} about={q["piece"]} />;
}
