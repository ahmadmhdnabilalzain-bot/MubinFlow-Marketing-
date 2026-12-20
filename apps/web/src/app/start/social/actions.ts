"use server";
// The content order's form act (SOC-17): the ticked platforms with
// their handles, one preset goal, package 1 or 2. Files the record
// once for an order of the signed-in client; the answer comes back as
// a note in the address, with the form's own entries kept so a refusal
// does not lose them.
import { redirect } from "next/navigation";
import { allow } from "../../../server/api-tokens";
import { fileSocialForm } from "../../../server/data/social-form-write";
import { requireSeat } from "../../../server/seat";
import { POSTING } from "../../../lib/platforms";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const MIN = 60_000;

/** What the page's form sent, as the host's checks take it. */
function readForm(f: FormData) {
  const platforms = POSTING.filter((p) => f.get(`on-${p}`) !== null)
    .map((p) => ({ platform: p as string, handle: text(f, `handle-${p}`) }));
  return { platforms, goal: text(f, "goal"),
    package: Number(text(f, "package")) };
}

/** Files the form; ends on the page with `r=ok` or `e=<code>`. */
export async function sendSocialForm(f: FormData) {
  const seat = await requireSeat();
  const order = text(f, "order");
  const here = `/start/social?order=${encodeURIComponent(order)}`;
  if (!allow(`social-form:${seat.signer.userId}`, 10, 10 * MIN)) {
    redirect(`${here}&e=too-many`);
  }
  const input = readForm(f);
  const r = await fileSocialForm(seat, order, input);
  if (r.ok) redirect(`${here}&r=ok`);
  const keep = new URLSearchParams({ e: r.code, goal: input.goal,
    package: String(input.package) });
  if (r.field) keep.set("p", r.field);
  for (const p of input.platforms) keep.set(`h-${p.platform}`, p.handle);
  redirect(`${here}&${keep}`);
}
