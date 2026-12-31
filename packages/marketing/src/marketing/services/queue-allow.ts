// What a person's release does to the action itself: in the caller's
// transaction, an action the engine now finds released is allowed by
// that person, naming the release; a withdrawn release puts it back to
// awaiting. The worker then carries it out once; a class shown to the
// client is done by the release itself.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction, type MarketingRelease,
} from "@payroll/contract";
import { marketingAllowedState } from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

const OPEN = ["stored", "held"];

/** The release that names the action, the latest by its time. */
function namingOf(a: MarketingAction, releases: readonly MarketingRelease[]) {
  return releases.filter((r) => r.withdrawnAt === undefined
    && r.actions.some((x) => x.action === a.id))
    .sort((x, y) => x.at.localeCompare(y.at)).pop();
}

/** Moves each released action to `person`, in the caller's transaction.
 * `released` holds the ids the engine judged allowed by release. */
export async function marketingAllowByRelease(
  s: MarketingStoreOps, client: string, released: readonly string[],
  releases: readonly MarketingRelease[],
): Promise<MarketingActAnswer<object>> {
  for (const id of released) {
    const got = await s.get(client, "action", id);
    if (!got.ok) return marketingActRefuse("not-found", "no such action");
    const a = got.record;
    const r = namingOf(a, releases);
    if (!OPEN.includes(a.state) || !r) continue;
    if (a.allowedBy.by === "person" && a.allowedBy.release === r.id) continue;
    const state = a.state === "held"
      ? marketingAllowedState(a.classId) : a.state;
    const put = await s.replace(client, "action", { ...a, state,
      ...(state === "done" ? { attempts: 1,
        answerData: { at: r.at, outcome: "done" } } : {}),
      allowedBy: { by: "person", release: r.id } }, got.version);
    if (!put.ok) return marketingActRefuse("store-failed", put.message);
  }
  return marketingOk();
}

/** Puts an action back to awaiting when the release it names is
 * withdrawn; it keeps waiting for a person. */
export async function marketingAwaitAgain(
  s: MarketingStoreOps, client: string, action: string, release: string,
): Promise<MarketingActAnswer<object>> {
  const got = await s.get(client, "action", action);
  if (!got.ok) return marketingOk();
  const a = got.record;
  if (a.allowedBy.by !== "person" || a.allowedBy.release !== release) {
    return marketingOk();
  }
  const person = MARKETING_ACTION_CLASSES.find((c) => c.id === a.classId)
    ?.person;
  if (person !== "client" && person !== "operator") return marketingOk();
  const put = await s.replace(client, "action", { ...a,
    state: a.state === "stored" ? "held" : a.state,
    allowedBy: { by: "awaiting", person } }, got.version);
  return put.ok ? marketingOk()
    : marketingActRefuse("store-failed", put.message);
}
