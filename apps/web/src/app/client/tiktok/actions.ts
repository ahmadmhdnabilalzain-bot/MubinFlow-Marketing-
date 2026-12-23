"use server";
// One post's TikTok choices, saved for the seat's own client. Nothing has
// a default: a box not ticked is not allowed, a choice not made refused.
import { redirect } from "next/navigation";
import { saveTiktokChoice } from "../../../server/data/tiktok-choices";
import { requireClientPerson } from "../../../server/seat";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function saveChoices(f: FormData) {
  const seat = await requireClientPerson();
  const answer = await saveTiktokChoice(seat, text(f, "order"),
    text(f, "piece"), { who: text(f, "who"),
      comment: f.get("comment") !== null, duet: f.get("duet") !== null,
      stitch: f.get("stitch") !== null,
      commercial: text(f, "commercial"),
      consent: f.get("consent") !== null });
  const query = new URLSearchParams({ r: answer, piece: text(f, "piece") });
  redirect(`/client/tiktok?${query}`);
}
