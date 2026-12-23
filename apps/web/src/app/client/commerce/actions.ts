"use server";
// The client's own acts, always for the seat's client and never one
// named in the form.
import { redirect } from "next/navigation";
import { commerce } from "../../../server/commerce";
import { requireClientPerson } from "../../../server/seat";
import { settingsOf } from "./read-form";

const PAGE = "/client/commerce";

async function mine() {
  const seat = await requireClientPerson();
  const got = await commerce();
  if (!got) redirect(PAGE);
  return { ...got, client: seat.client };
}

export async function saveCommerce(form: FormData) {
  const { h, m, client } = await mine();
  const had = await m.readSettings(h, client);
  const r = await m.saveSettings(h, client,
    settingsOf(form, had));
  // a refused save keeps everything typed
  if (!r.ok) {
    await m.saveDraft(h, client, Object.fromEntries([...form]
      .filter(([k]) => !k.startsWith("$"))
      .map(([k, v]) => [k, String(v)])));
  }
  redirect(r.ok ? `${PAGE}?r=saved`
    : `${PAGE}?field=${encodeURIComponent(r.field)}`);
}

export async function actOnBooking(form: FormData) {
  const { h, m, client } = await mine();
  const r = await m.cancelBooking(h, client, String(form.get("id")));
  redirect(r.ok ? PAGE : `${PAGE}?e=1`);
}

export async function confirmIt(form: FormData) {
  const { h, m, client } = await mine();
  const kind = form.get("kind") === "booking" ? "booking" : "order";
  const ok = await m.confirmByOwner(h, client, kind,
    String(form.get("id")));
  redirect(ok ? PAGE : `${PAGE}?e=1`);
}

export async function actOnOrder(form: FormData) {
  const { h, m, client } = await mine();
  const asked = form.get("act");
  const act = asked === "cancel" || asked === "refund" ? asked : "delivered";
  // money goes back only when the box that says so was ticked
  if (act === "refund" && form.get("sure") !== "yes") redirect(PAGE);
  const r = await m.clientOrderAct(h, client, String(form.get("id")), act);
  redirect(r.ok ? PAGE : `${PAGE}?e=${act === "refund" ? "refund" : "1"}`);
}

export async function linkStripe(form: FormData) {
  const { h, m, client } = await mine();
  const r = await m.connectShop(h, client, String(form.get("key") ?? ""));
  redirect(r.ok ? PAGE : `${PAGE}?pay=${r.code}`);
}

export async function unlinkStripe() {
  const { h, m, client } = await mine();
  const r = await m.disconnectShop(h, client);
  redirect(r.ok ? PAGE : `${PAGE}?pay=${r.code}`);
}
