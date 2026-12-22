"use server";
// Removing a line, or saying a fact is right: the seat's own only.
import { revalidatePath } from "next/cache";
import { changeLearntFor } from "../../../server/social-view";
import { requireClientPerson } from "../../../server/seat";

async function act(f: FormData, what: "remove" | "confirm") {
  const seat = await requireClientPerson();
  await changeLearntFor(seat, seat.client, String(f.get("id") ?? ""), what);
  revalidatePath("/client/learnt");
}

export const removeLearnt = async (f: FormData) => act(f, "remove");
export const confirmLine = async (f: FormData) => act(f, "confirm");
