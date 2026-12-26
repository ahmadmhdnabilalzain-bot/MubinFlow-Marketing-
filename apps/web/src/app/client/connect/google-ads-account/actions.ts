"use server";
// The client's own choice of Google Ads account: only one their sign-in
// reaches is taken.
import { redirect } from "next/navigation";
import { kit } from "../../../../server/host";
import { mayConnect } from "../../../../server/paid-connect";
import { requireClientPerson } from "../../../../server/seat";

const PAGE = "/client/connect/google-ads-account";

export async function saveGoogleAds(f: FormData) {
  const seat = await requireClientPerson();
  // not paid: nothing is saved, the page says why
  if (!await mayConnect(seat, undefined, "google-ads")) redirect(PAGE);
  const { connect } = await kit();
  const r = await connect.gads?.choose(seat.client,
    String(f.get("customer") ?? ""));
  redirect(r?.ok ? `${PAGE}?r=ok` : `${PAGE}?e=${reason(r?.message)}`);
}

/** One true message for each refusal; anything else is "not saved". */
function reason(why = "") {
  if (/is running in the other account/.test(why)) return "running";
  if (/time zone/.test(why)) return "zone";
  if (/not in dirhams/.test(why)) return "currency";
  return /not an account of this sign-in/.test(why) ? "account" : "other";
}
