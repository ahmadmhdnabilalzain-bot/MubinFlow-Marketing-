// No to a held send: said by the kind of person it waits for, on the
// same action a release would name. A declined send never goes.
import { marketingOk } from "../ports";
import { marketingDoor, marketingKeyedId } from "./common";
import { MarketingDeclineIn } from "./queue-input";
import { marketingAsked, marketingJudge } from "./queue-judge";
import { marketingAuditSigner, marketingSeat, marketingTx }
  from "./queue-seat";
import {
  marketingActRefuse, marketingPersonKind, type MarketingActAnswer,
  type MarketingActPorts,
} from "./queue-types";

export async function marketingDecline(p: MarketingActPorts,
  input: unknown): Promise<MarketingActAnswer<{ action: string }>> {
  const d = marketingDoor(MarketingDeclineIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client,
    ["client-owner", "operator"]);
  if (!seat.ok) return seat;
  const tx = await marketingTx(p.store, i.client, async (s) => {
    const got = await s.get(i.client, "action", i.action);
    if (!got.ok) return marketingActRefuse("not-found", "no such action");
    const a = got.record;
    if (a.payload.type !== "send") {
      return marketingActRefuse("not-asked", "only a held send is declined");
    }
    if (a.state === "refused") return marketingOk({});
    if (a.state !== "held") {
      return marketingActRefuse("action-closed", "it has gone");
    }
    const j = await marketingJudge(s, p, i.client, [a], []);
    if (!j.ok) return j;
    const persons = marketingAsked(j.judged[0]!.answer) ?? ["operator"];
    if (!persons.includes(marketingPersonKind(seat.signer)!)) {
      return marketingActRefuse("wrong-person",
        "another kind of person is asked for this action");
    }
    const w = await s.replace(i.client, "action", { ...a, state: "refused",
      answerData: { at: seat.now, outcome: "refused" } }, got.version);
    return w.ok ? marketingOk({})
      : marketingActRefuse("store-failed", w.message);
  });
  if (!tx.ok) return tx as never;
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    "release", [i.action],
    marketingKeyedId("audit-decline", i.client, i.action));
  return a.ok ? marketingOk({ action: i.action }) : a;
}
