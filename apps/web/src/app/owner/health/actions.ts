"use server";
// The owner retires a lesson the jobs found no longer helps.
import { revalidatePath } from "next/cache";
import { retireAsOwner } from "../../../server/data/owner-notes";

export async function retireLessonAct(f: FormData) {
  await retireAsOwner(String(f.get("client") ?? ""),
    String(f.get("id") ?? ""));
  revalidatePath("/owner/health");
}
