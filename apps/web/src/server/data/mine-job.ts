// The client's job page and its acts: the seat's own client only; the
// Identity port decides (owner to act, owner or member to read).
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";

type HostingDeps = import("@payroll/marketing-domain-connect")
  .HostingDeps;
type Lang = "en" | "ar";
type Delivery = typeof import("../job-delivery");
const delivery = () => loadServer<Delivery>("job-delivery.ts");
export type JobView = NonNullable<Awaited<ReturnType<
  Delivery["jobView"]>>>;

/** The job's state for its page. */
export async function jobOf(seat: Seat, client: string, job: string,
  deps?: HostingDeps | null, lang: Lang = "en"):
Promise<Result<JobView>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const v = await (await delivery()).jobView(s.value, client, job, deps,
    lang);
  return v ? yes(v) : no("no-job", "there is no such job");
}

type Act = "saveHosting" | "askChange" | "approveFinal"
  | "checkConnected" | "connectCloudflare" | "adjustSay" | "quoteChange"
  | "payChange" | "startChange";
type Done = { ok: boolean; code?: string; message?: string;
  url?: string };
type Change = typeof import("../job-change");
const change = () => loadServer<Change>("job-change.ts");
const nOf = (f: FormData) => Number(f.get("n"));

/** One of the client owner's acts on the job. */
export async function jobAct(seat: Seat, client: string, job: string,
  act: Act, f: FormData, deps?: HostingDeps | null): Promise<Done> {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return s;
  const d = await delivery();
  if (act === "adjustSay" || act === "quoteChange" || act === "payChange"
    || act === "startChange") {
    const c = await change();
    const r = act === "adjustSay" ? await c.adjustSay(s.value, seat,
      client, job, f) : act === "quoteChange"
      ? await c.quoteChange(s.value, client, job, nOf(f))
      : act === "payChange" ? await c.payChange(seat, client, job, nOf(f))
        : await c.startChange(s.value, seat, client, job, nOf(f));
    return r.ok ? { ok: true, ...("url" in r && typeof r.url === "string"
      ? { url: r.url } : {}) } : r;
  }
  const r = act === "approveFinal"
    ? await d.approveFinal(s.value, seat, client, job)
    : act === "checkConnected"
      ? await d.checkConnected(s.value, client, job,
        String(f.get("lang")) === "ar" ? "ar" : "en", deps)
      : act === "connectCloudflare"
        ? await d.connectCloudflare(s.value, seat, client, job, f, deps)
        : await d[act](s.value, seat, client, job, f);
  return r.ok ? { ok: true } : r;
}

/** The agency's live check of the deployed site (operator only). */
export async function jobLiveCheck(seat: Seat, client: string, job: string,
  f: FormData): Promise<Done & { passed?: boolean }> {
  const s = await seatFor(seat, client, ["operator"]);
  if (!s.ok) return s;
  return (await delivery()).runLiveCheck(s.value, client, job, f);
}
