"use server";
// What the client does with a line of their profile: the seat's own
// only.
import { revalidatePath } from "next/cache";
import { changeProfileFor } from "../../../server/profile-view";
import { requireClientPerson } from "../../../server/seat";

async function act(f: FormData, kind: "remove" | "confirm" | "change") {
  const seat = await requireClientPerson();
  const id = String(f.get("id") ?? "");
  const say = String(f.get("say") ?? "").trim().slice(0, 1200);
  if (kind === "change" && !say) return;
  await changeProfileFor(seat, seat.client,
    kind === "change" ? { kind, id, say } : { kind, id });
  revalidatePath("/client/profile");
}

export const removeLine = async (f: FormData) => act(f, "remove");
export const confirmLine = async (f: FormData) => act(f, "confirm");
export const changeLine = async (f: FormData) => act(f, "change");
