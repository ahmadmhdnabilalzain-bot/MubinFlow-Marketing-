"use server";
// The client's acts on their logo order. The seat is read here and the
// client is never taken from the form.
import { redirect } from "next/navigation";
import { LOGO_PIECES } from "../../../../lib/logo-pieces";
import { idParam } from "../../../../lib/params";
import { logoDo } from "../../../../server/logo-view";
import { requireClientPerson } from "../../../../server/seat";

type Act = Parameters<typeof logoDo>[3];

const field = (f: FormData, k: string) => String(f.get(k) ?? "");

function actOf(f: FormData): Act | null {
  const kind = field(f, "kind");
  if (kind === "pick") {
    return { kind, concept: field(f, "concept") };
  }
  if (kind === "more" || kind === "accept") return { kind };
  const text = field(f, "text").trim();
  if (kind === "confirm-brief") return { kind, text };
  if (kind === "feedback") {
    const concept = field(f, "concept");
    return { kind, text, ...(concept ? { concept } : {}) };
  }
  const piece = LOGO_PIECES.find((p) => p === field(f, "piece"));
  return kind === "change" && piece
    ? { kind, piece, text, fact: f.get("fact") === "on" } : null;
}

export async function logoForm(f: FormData) {
  const seat = await requireClientPerson();
  const order = idParam(field(f, "order"));
  const a = actOf(f);
  const code = a ? await logoDo(seat, seat.client, order, a) : "other";
  redirect(`/client/logo/${order}?r=${encodeURIComponent(code)}`);
}
