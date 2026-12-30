// The client's job page and its acts: the seat's own client only; the
// Identity port decides (owner to act, owner or member to read).
import { loadServer } from "../load";
import type { HostKit } from "../kit";
import type { Seat } from "../seat";
import { OUTSIDE_ORDER } from "../../lib/outside-order";
import { no, seatFor, yes, type Result } from "./common";
import { payNeed, payableNow } from "./order-truth";
import { jobHeld } from "../made-work";

type Delivery = typeof import("../job-delivery");
const delivery = () => loadServer<Delivery>("job-delivery.ts");
/** Reads the client's domain (a test stands in for the web). */
type LiveDeps = Parameters<Delivery["checkConnected"]>[4];
export type JobView = NonNullable<Awaited<ReturnType<
  Delivery["jobView"]>>> & {
  /** The checkout would take this job's payment now. */
  payable?: boolean;
  /** What the checkout needs first, when it refuses. */
  need?: Awaited<ReturnType<typeof payNeed>> };

/** The job's state for its page. */
export async function jobOf(seat: Seat, client: string, job: string):
Promise<Result<JobView>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const v = await (await delivery()).jobView(s.value, client, job);
  if (!v) return no("no-job", "there is no such job");
  const payable = v.order && !v.paid
    ? await payableNow(client, v.order, "awaiting-payment") : false;
  const need = v.order && !v.paid && !payable
    ? await payNeed(seat, client, v.order) : undefined;
  return yes({ ...v, payable, need });
}

/** The set-up guide of a delivered job, for its own client. */
export async function guidePdf(seat: Seat, client: string, job: string,
  lang: "en" | "ar") {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const none = no("not-found", "there is no such download");
  if (await jobHeld(seat, s.value.ports.store, client, job)) return none;
  const g = await loadServer<typeof import("../job-guide")>("job-guide.ts");
  const r = await g.guideOf(s.value, client, job, lang);
  return r ? yes(r) : none;
}

type Act = "saveHosting" | "askChange" | "approveFinal"
  | "checkConnected" | "adjustSay" | "sceneSay"
  | "quoteChange"
  | "payChange" | "startChange";
type Done = { ok: boolean; code?: string; message?: string;
  url?: string; note?: string };
/** An act done; a note says part of the words was not taken. */
const done = (r: object): Done =>
  ({ ok: true, ...("note" in r ? { note: String(r.note) } : {}) });
type Change = typeof import("../job-change");
const change = () => loadServer<Change>("job-change.ts");
/** One of the client owner's acts on the job. */
export async function jobAct(seat: Seat, client: string, job: string,
  act: Act, f: FormData, deps?: LiveDeps): Promise<Done> {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return s;
  const d = await delivery();
  if (act === "quoteChange" || act === "payChange"
    || act === "startChange") {
    // LEDGER 4qy: no new order is priced, paid or started
    return { ok: false, code: "outside-order",
      message: OUTSIDE_ORDER.en };
  }
  if (act === "adjustSay") {
    const r = await (await change()).adjustSay(s.value, seat, client, job, f);
    return r.ok ? done(r) : r;
  }
  if (act === "sceneSay") {
    const r = await (await change()).sceneSay(s.value, seat, client, job, f);
    return r.ok ? done(r) : r;
  }
  const r = act === "approveFinal"
    ? await d.approveFinal(s.value, seat, client, job,
      String(f.get("shown") ?? ""))
    : act === "checkConnected"
      ? await d.checkConnected(s.value, client, job,
        String(f.get("lang")) === "ar" ? "ar" : "en", deps)
      : await d[act](s.value, seat, client, job, f);
  return r.ok ? done(r) : r;
}
