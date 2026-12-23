"use server";
// The client's own choice of Google Ads account: only one their sign-in
// reaches is taken.
import { redirect } from "next/navigation";
import { kit } from "../../../../server/host";
import { requireClientPerson } from "../../../../server/seat";

const PAGE = "/client/connect/google-ads-account";

export async function saveGoogleAds(f: FormData) {
  const seat = await requireClientPerson();
  const { connect } = await kit();
  const r = await connect.gads?.choose(seat.client,
    String(f.get("customer") ?? ""));
  redirect(r?.ok ? `${PAGE}?r=ok` : `${PAGE}?e=1`);
}
