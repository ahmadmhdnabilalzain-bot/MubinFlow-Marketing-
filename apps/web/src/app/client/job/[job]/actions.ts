"use server";
// The acts of the client on a website job: the hosting answer, a
// change asked for, the final approval. Each goes to the same
// functions the command line calls, with the signed-in owner's seat.
import { redirect, unstable_rethrow } from "next/navigation";
import { jobAct } from "../../../../server/data/mine-job";
import { chooseMotion } from "../../../../server/data/mine-motion";
import { forgetTyped, noteTyped } from "../../../../server/job-typed";
import { requireClientPerson } from "../../../../server/seat";

async function act(job: string, what: Parameters<typeof jobAct>[3],
  f: FormData) {
  const seat = await requireClientPerson();
  // a failure of the act itself is a refusal too: the words are kept
  const r = await jobAct(seat, seat.client, job, what, f)
    .catch((e: unknown) => {
      unstable_rethrow(e); // a redirect or not-found is no failure
      console.error("job act failed", what, e);
      return { ok: false as const, code: "other", message: "" };
    });
  // after a card refusal nothing is kept, not even from before
  const card = !r.ok && r.code === "card-number-refused";
  if (card) await forgetTyped(seat, job);
  const lost = card ? false : await noteTyped(seat, job, f, !r.ok);
  if (r.ok && r.url) redirect(r.url);
  const u = new URLSearchParams(r.ok ? { r: "ok" } : {
    e: lost ? "too-long" : r.code ?? "other",
    m: String(r.message ?? "").slice(0, 200) });
  redirect(`/client/job/${encodeURIComponent(job)}?${u}`);
}

export const saveHosting = async (f: FormData) =>
  act(String(f.get("job")), "saveHosting", f);
export const askChange = async (f: FormData) =>
  act(String(f.get("job")), "askChange", f);
export const checkConnected = async (f: FormData) =>
  act(String(f.get("job")), "checkConnected", f);
export const approveFinal = async (f: FormData) =>
  act(String(f.get("job")), "approveFinal", f);
export const connectCloudflare = async (f: FormData) =>
  act(String(f.get("job")), "connectCloudflare", f);
export const adjustSay = async (f: FormData) =>
  act(String(f.get("job")), "adjustSay", f);
export const sceneSay = async (f: FormData) =>
  act(String(f.get("job")), "sceneSay", f);
export const quoteChange = async (f: FormData) =>
  act(String(f.get("job")), "quoteChange", f);
export const payChange = async (f: FormData) =>
  act(String(f.get("job")), "payChange", f);
export const startChange = async (f: FormData) =>
  act(String(f.get("job")), "startChange", f);
export const keepLogin = async (f: FormData) =>
  act(String(f.get("job")), "keepLogin", f);
export const startAssisted = async (f: FormData) =>
  act(String(f.get("job")), "startAssisted", f);
export const sendCode = async (f: FormData) =>
  act(String(f.get("job")), "sendCode", f);

/** The client's choice of motion, written to the order file (WL-6). */
export async function chooseMotionAction(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  const r = await chooseMotion(seat, seat.client, job,
    String(f.get("motion") ?? ""));
  const u = new URLSearchParams(r.ok ? { r: "ok" } : { e: r.code,
    m: r.message.slice(0, 200) });
  redirect(`/client/job/${encodeURIComponent(job)}?${u}`);
}
