"use server";
// The client's own choice of Google Ads account and the words of their
// search ad. Only an account their sign-in reaches is taken.
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import { redirect } from "next/navigation";
import { kit } from "../../../../server/host";
import { requireClientPerson } from "../../../../server/seat";

const PAGE = "/client/connect/google-ads-account";
const lines = (f: FormData, name: string) => String(f.get(name) ?? "")
  .split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

export async function saveGoogleAds(f: FormData) {
  const seat = await requireClientPerson();
  const words = ["finalUrl", "keywords", "headlines", "descriptions"]
    .map((n) => String(f.get(n) ?? ""));
  if (marketingCardRefusal(...words)) redirect(`${PAGE}?e=card`);
  const { connect } = await kit();
  const r = await connect.gads?.choose(seat.client,
    String(f.get("customer") ?? ""), {
      finalUrl: String(f.get("finalUrl") ?? "").trim(),
      keywords: lines(f, "keywords"), headlines: lines(f, "headlines"),
      descriptions: lines(f, "descriptions"),
      wholeUae: f.get("wholeUae") === "yes" });
  redirect(r?.ok ? `${PAGE}?r=ok` : `${PAGE}?e=1`);
}
