// The waits of an order the flow cannot walk past by itself: a made
// picture step goes to its judge, and documents due for the client's
// approval are told to the client once. Every wait is kept on the
// order's record with who is waited for.
import { tellDelay } from "./stops";
import { runSlot, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import { documentsWait } from "./order-texts";
import { waitedFor, type Waiting } from "./order-waiting";
import type { OrderState } from "./types";
import {
  guarded, keep, tell, type OrderKind, type OrderRecord,
} from "./order-kind";
import { holdRun } from "./order-held";
import { waitLasts } from "./order-stuck";

/** Once for each set of versions: a changed document asks again. */
export const tellDocuments = (e: JobEnv, client: string, order: string,
  versions: string, at: string) =>
  tell(e, client, `order/${order}/documents/${versions}`, at, "stage",
    documentsWait, "/client/documents");

export type Held = { e: JobEnv; row: JobRow; k: OrderKind;
  client: string; order: string; st: OrderState; at: string;
  zone: string; out: JobRan[]; rec: OrderRecord | undefined };

/** A made step nobody has judged: its judge is asked. True once it is
 * signed or remade (read the order again); else the wait is kept and
 * nothing says "working". The judge's slot names the picture's round, so
 * a remade one is judged and never skipped as done. */
export async function heldStep(h: Held): Promise<boolean> {
  const { e, k, client, order, st, at } = h;
  const rk = `${client}/${order}`;
  const was = h.rec?.step === st.step ? h.rec : undefined;
  const rec: OrderRecord = was ?? { step: st.step, since: at };
  let why = was?.waiting?.why ?? "no judge is connected";
  let waiting = was?.waiting;
  const judge = k.ports.judge, of = st.of;
  if (judge && of) {
    const ran = await runSlot(e, h.row, client,
      `${order}:judge:${of}:${st.round ?? 1}`,
      `${k.record}:${order}:judge:${st.round ?? 1}`, at, h.zone, async () => {
        const r = await guarded(e, { ...k, ports: { ...k.ports,
          run: () => judge.call(k.ports, client, order, of) } }, client,
        order, of, at);
        if (r.ok) {
          if (r.composed) {
            await tellDelay(e, client, `picture/${order}/${of}/composed`,
              at, "delay.picture-composed");
          }
          return r;
        }
        why = r.message;
        if (r.code === "held") {
          await holdRun(e, client, order, rec, r, at);
        }
        waiting = waitedFor(st, why);
        return r;
      });
    if (ran?.state === "done") return true;
    if (ran?.state === "gave-up") h.out.push(ran);
    const now = await k.ports.state(client, order);
    if (ran && (now.round ?? 1) > (st.round ?? 1)) return true;
  }
  // a held run has its alarm already, one a row
  if (rec.held === undefined) await waitLasts(e, { client, order, st, why,
    at });
  await keep(e, k, rk, rec,
    waiting ?? waitedFor(st, why));
  h.out.push({ job: `website-order:${order}`, slot: st.step,
    state: "held" });
  return false;
}
