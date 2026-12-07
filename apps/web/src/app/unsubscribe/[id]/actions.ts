"use server";
import { redirect } from "next/navigation";
import { kit } from "../../../server/host";
import { loadServer } from "../../../server/load";

const ID = /^[a-z0-9][a-z0-9-]{1,62}$/;

/** The one touch: records the withdrawal through the people port. */
export async function stop(f: FormData) {
  const id = String(f.get("id") ?? "");
  if (!ID.test(id)) redirect("/");
  const { withdrawal } = await loadServer<typeof import(
    "../../../server/unsubscribe")>("unsubscribe.ts");
  const r = await withdrawal(await kit(), id, true);
  redirect(`/unsubscribe/${id}?r=${r}`);
}
