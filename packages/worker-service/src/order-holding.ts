// The waits of an order the flow cannot walk past by itself: a made
// picture step goes to its judge, and documents due for the client's
// approval are told to the client once. Every wait is kept on the
// order's record with who is waited for.
import { recordStop, tellDelay } from "./stops";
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

type Team = { pictures: string[]; points: string[]; final?: boolean };

/** Refused twice: recorded for operations, the client told what comes
 * next; the order's record says what was asked. Nobody is asked: the
 * judge seat makes one fresh picture after a day, and no more. */
async function refused(h: Held, of: string, message: string, team: Team) {
  const { e, client, order, st, at } = h;
  const end = team.final ? "stopped" : "again";
  await recordStop(e, client, `picture/${order}/${of}/${st.round ?? 1}`,
    { order, step: of, why: message, at });
  await tellDelay(e, client, `picture/${order}/${of}/${end}`, at,
    `delay.picture-${end}`);
  return `${message} | pictures: ${team.pictures.join(", ")} | points: ${
    team.points.join("; ")}`;
}

/** A made step nobody has judged: its judge is asked. True once it is
 * signed or remade (read the order again); else the wait is kept and
 * nothing says "working". The judge's slot names the picture's round, so
 * a remade one is judged and never skipped as done. */
export async function heldStep(h: Held): Promise<boolean> {
  const { e, k, client, order, st, at } = h;
  const rk = `${client}/${order}`;
  const was = h.rec?.step === st.step ? h.rec : undefined;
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
        if (r.ok) return r;
        why = r.message;
        waiting = r.team ? { who: "team",
          why: await refused(h, of, r.message, r.team) } : waitedFor(st, why);
        return r;
      });
    if (ran?.state === "done") return true;
    if (ran?.state === "gave-up") h.out.push(ran);
    const now = await k.ports.state(client, order);
    if (ran && (now.round ?? 1) > (st.round ?? 1)) return true;
  }
  await keep(e, k, rk, { step: st.step, since: was?.since ?? at },
    waiting ?? waitedFor(st, why));
  h.out.push({ job: `website-order:${order}`, slot: st.step,
    state: "held" });
  return false;
}
