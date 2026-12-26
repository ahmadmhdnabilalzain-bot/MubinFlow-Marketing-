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
import { SOCIAL } from "../../../lib/platforms";
import { chooseFirstDay, chooseSplit } from "../../../server/social-view";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const MIN = 60_000;

const ASKED: Record<string, string[] | undefined> = {
  en: ["en"], ar: ["ar"], both: ["en", "ar"] };

/** What the page's form sent, as the host's checks take it. */
function readForm(f: FormData) {
  const platforms = SOCIAL.filter((p) => f.get(`on-${p}`) !== null)
    .map((p) => ({ platform: p as string, handle: text(f, `handle-${p}`) }));
  const day = text(f, "firstDay");
  const pkg = Number(text(f, "package"));
  // package 2's 12 videos: the client's split, 6 and 6 when blank
  const motion = text(f, "motion"), film = text(f, "cinematic");
  const split = pkg === 2 && (motion !== "" || film !== "")
    ? { videoSplit: { motion: Number(motion === "" ? 6 : motion),
      cinematic: Number(film === "" ? 6 : film) } } : {};
  // 5bf: whatever the client chose is filed; nothing is assumed
  const asked = ASKED[text(f, "languages")];
  const dialect = text(f, "dialect");
  return { platforms, goal: text(f, "goal"), package: pkg,
    ...(asked ? { languages: asked } : {}),
    ...(dialect ? { dialect } : {}),
    ...(day ? { firstDay: day } : {}), ...split };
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
  if (input.firstDay) keep.set("fd", input.firstDay);
  keep.set("l", text(f, "languages"));
  for (const p of input.platforms) keep.set(`h-${p.platform}`, p.handle);
  redirect(`${here}&${keep}`);
}

/** The first publishing day (LEDGER 4wm): kept when it is at least 72
 * hours after payment; an earlier day is refused in words. */
export async function sendFirstDay(f: FormData) {
  const seat = await requireSeat();
  const order = text(f, "order");
  const here = `/start/social?order=${encodeURIComponent(order)}`;
  if (!seat.client || !allow(`first-day:${seat.signer.userId}`, 20,
    10 * MIN)) redirect(`${here}&e=too-many`);
  const r = await chooseFirstDay(seat, seat.client, order, text(f, "day"));
  if (r?.ok) redirect(`${here}&fd=${encodeURIComponent(r.day)}`);
  redirect(`${here}&e=first-day`);
}

/** Package 2's 12 videos: how many are motion reels (LEDGER 5dj); the
 * rest are cinematic. A split that does not add up is refused. */
export async function sendVideoSplit(f: FormData) {
  const seat = await requireSeat();
  const order = text(f, "order");
  const here = `/start/social?order=${encodeURIComponent(order)}`;
  if (!seat.client) redirect(`${here}&e=other`);
  const motion = Number(text(f, "motion"));
  const r = await chooseSplit(seat, seat.client, order, motion,
    Number(text(f, "cinematic")));
  if (r?.ok) redirect(`${here}&sp=${r.split.motion}`);
  redirect(`${here}&e=split`);
}
