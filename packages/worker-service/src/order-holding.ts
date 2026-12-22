// The waits of an order the flow cannot walk past by itself: a made
// picture step goes to its judge, and documents due for the client's
// approval are told to the client once. Every wait is kept on the
// order's record with who is waited for.
import { runSlot, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import { documentsWait } from "./order-texts";
import { waitedFor, type Waiting } from "./order-waiting";
import type { OrderState } from "./types";
import {
  guarded, keep, tell, type OrderKind, type OrderRecord,
} from "./order-kind";

/** Once for each set of versions: a changed document asks again. */
export const tellDocuments = (e: JobEnv, client: string, order: string,
  versions: string, at: string) =>
  tell(e, client, `order/${order}/documents/${versions}`, at, "stage",
    documentsWait, "/client/documents");

export type Held = { e: JobEnv; row: JobRow; k: OrderKind;
  client: string; order: string; st: OrderState; at: string;
  zone: string; out: JobRan[]; rec: OrderRecord | undefined };

/** A made step nobody has judged: its judge is asked. True once it is
 * signed; else the wait is kept and nothing says "working". */
export async function heldStep(h: Held): Promise<boolean> {
  const { e, k, client, order, st, at } = h;
  const rk = `${client}/${order}`;
  const was = h.rec?.step === st.step ? h.rec : undefined;
  let why = was?.waiting?.why ?? "no judge is connected";
  const judge = k.ports.judge, of = st.of;
  if (judge && of) {
    const ran = await runSlot(e, h.row, client, `${order}:judge:${of}`,
      `${k.record}:${order}:judge`, at, h.zone, async () => {
        const r = await guarded(e, { ...k, ports: { ...k.ports,
          run: () => judge.call(k.ports, client, order, of) } }, client,
        order, of, at);
        if (!r.ok) why = r.message;
        return r;
      });
    if (ran?.state === "done") return true;
  }
  await keep(e, k, rk, { step: st.step, since: was?.since ?? at },
    waitedFor(st, why));
  h.out.push({ job: `website-order:${order}`, slot: st.step,
    state: "held" });
  return false;
}
