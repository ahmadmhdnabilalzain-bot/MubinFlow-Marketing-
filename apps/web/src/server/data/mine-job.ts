// The client's job page and its acts: the seat's own client only; the
// Identity port decides (owner to act, owner or member to read).
import { loadServer } from "../load";
import type { HostKit } from "../kit";
import type { Seat } from "../seat";
import { OUTSIDE_ORDER } from "../../lib/outside-order";
import { no, seatFor, yes, type Result } from "./common";
import { payNeed, payableNow } from "./order-truth";

type HostingDeps = import("@payroll/marketing-domain-connect")
  .HostingDeps;
type Lang = "en" | "ar";
type Delivery = typeof import("../job-delivery");
const delivery = () => loadServer<Delivery>("job-delivery.ts");
type Assist0 = typeof import("../assisted");
export type JobView = NonNullable<Awaited<ReturnType<
  Delivery["jobView"]>>> & { assisted: ReturnType<
  Assist0["assistedState"]> } & {
  /** The checkout would take this job's payment now. */
  payable?: boolean;
  /** What the checkout needs first, when it refuses. */
  need?: Awaited<ReturnType<typeof payNeed>> };

/** The job's state for its page. */
export async function jobOf(seat: Seat, client: string, job: string,
  deps?: HostingDeps | null, lang: Lang = "en"):
Promise<Result<JobView>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const v = await (await delivery()).jobView(s.value, client, job, deps,
    lang);
  if (!v) return no("no-job", "there is no such job");
  const a = await loadServer<Assist0>("assisted.ts");
  const payable = v.order && !v.paid
    ? await payableNow(client, v.order, "awaiting-payment") : false;
  const need = v.order && !v.paid && !payable
    ? await payNeed(seat, client, v.order) : undefined;
  return yes({ ...v, payable, need,
    assisted: a.assistedState(client, job) });
}

type Act = "saveHosting" | "askChange" | "approveFinal"
  | "checkConnected" | "connectCloudflare" | "adjustSay" | "sceneSay"
  | "quoteChange"
  | "payChange" | "startChange" | "keepLogin" | "startAssisted"
  | "sendCode";
type Done = { ok: boolean; code?: string; message?: string;
  url?: string };
type Change = typeof import("../job-change");
const change = () => loadServer<Change>("job-change.ts");
/** LEDGER 4rz: the assisted sign-in is withdrawn. Our help with going
 * live is guidance only; no client password is asked, taken or stored.
 * `server/assisted.ts` is kept, and no act of the pages reaches it. */
export const loginRefused = (): Done => ({ ok: false, code: "withdrawn",
  message: "We guide you through the connection and never take your "
    + "password." });

/** One of the client owner's acts on the job. */
export async function jobAct(seat: Seat, client: string, job: string,
  act: Act, f: FormData, deps?: HostingDeps | null): Promise<Done> {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return s;
  const d = await delivery();
  if (act === "keepLogin" || act === "startAssisted"
    || act === "sendCode") {
    return loginRefused();
  }
  if (act === "quoteChange" || act === "payChange"
    || act === "startChange") {
    // LEDGER 4qy: no new order is priced, paid or started
    return { ok: false, code: "outside-order",
      message: OUTSIDE_ORDER.en };
  }
  if (act === "adjustSay") {
    const r = await (await change()).adjustSay(s.value, seat, client, job, f);
    return r.ok ? { ok: true } : r;
  }
  if (act === "sceneSay") {
    const r = await (await change()).sceneSay(s.value, seat, client, job, f);
    return r.ok ? { ok: true } : r;
  }
  const r = act === "approveFinal"
    ? await d.approveFinal(s.value, seat, client, job,
      String(f.get("shown") ?? ""))
    : act === "checkConnected"
      ? await d.checkConnected(s.value, client, job,
        String(f.get("lang")) === "ar" ? "ar" : "en", deps)
      : act === "connectCloudflare"
        ? await d.connectCloudflare(s.value, seat, client, job, f, deps)
        : await d[act](s.value, seat, client, job, f);
  return r.ok ? { ok: true } : r;
}
