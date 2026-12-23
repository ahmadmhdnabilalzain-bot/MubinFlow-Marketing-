"use server";
// The owner retires a lesson the jobs found no longer helps.
import { redirect } from "next/navigation";
import { retireAsOwner } from "../../../server/data/owner-notes";
import { requireOwner } from "../../../server/owner/access";

export async function retireLessonAct(f: FormData) {
  await requireOwner();
  const ok = await retireAsOwner(String(f.get("client") ?? ""),
    String(f.get("id") ?? ""));
  redirect(`/decide/lessons?r=${ok ? "ok" : "failed"}`);
}
