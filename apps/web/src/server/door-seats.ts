// Whose each door of the app is (owner's order, task 4), by the route the
// web's error hook is given. A door that reaches an order's step names the
// step, and its agent is that step's (step-seats.ts); only a door that
// reaches no step names a seat. The longest route that begins the path
// holds. The list of tasks (org/every-task.json) reads this table too.
import { seatOf } from "@payroll/marketing-worker-service/step-seats";

type Door = { step: readonly [kind: string, step: string] }
  | { seat: string };

const step = (kind: string, name: string): Door =>
  ({ step: [kind, name] });
const seat = (id: string): Door => ({ seat: id });

export const DOOR_SEATS: Readonly<Record<string, Door>> = {
  "/": step("website", "sign-up"),
  "/sign-in": step("website", "sign-up"),
  "/sign-up": step("website", "sign-up"),
  "/checkout": step("website", "payment"),
  "/api/pay": step("website", "payment"),
  "/invoices": step("website", "payment"),
  "/client": step("website", "approve"),
  "/client/brief": step("website", "brief-confirm"),
  "/client/chat": step("website", "intake"),
  "/client/talk": step("website", "intake"),
  "/client/upload": step("website", "intake"),
  "/client/profile": step("website", "intake"),
  "/client/documents": step("website", "approve"),
  "/client/job": step("website", "pick"),
  "/client/preview": step("website", "approve"),
  "/client/model": step("website", "approve"),
  "/client/tune": step("website", "approve"),
  "/client/logo": step("logo", "pick"),
  "/client/month": step("schedule", "calendar"),
  "/client/tiktok": step("schedule", "post"),
  "/client/connect": step("ads", "link"),
  "/start/ads": step("ads", "link"),
  "/start/seo": step("search", "brief"),
  "/start/social": step("schedule", "link"),
  "/ads-preview": step("ads", "creatives"),
  // no order's step: the seat the matter is
  "/support": seat("account-manager"),
  "/unsubscribe": seat("account-manager"),
  "/client/messages": seat("account-manager"),
  "/client/commerce": seat("web-developer"),
  "/forms": seat("web-developer"),
  "/site": seat("web-developer"),
  "/api/file": seat("account-manager"),
  "/api/shared": seat("account-manager"),
  "/api/v1": seat("operations-manager"),
  "/health": seat("operations-manager"),
  "/team": seat("operations-manager"),
  "/decide/lessons": seat("operations-manager"),
  "/decide/support": seat("managing-director"),
  "/sign": seat("managing-director"),
  "/sign-back": seat("managing-director"),
  "/owner": seat("marketing-analyst"),
};

/** The route of `path` that holds it: the longest that begins it. */
export function doorOf(path: string): Door | undefined {
  const parts = path.split("/").filter(Boolean);
  for (let n = parts.length; n > 0; n -= 1) {
    const door = DOOR_SEATS[`/${parts.slice(0, n).join("/")}`];
    if (door) return door;
  }
  return DOOR_SEATS["/"];
}

/** The agent told when a request of this route fails. */
export function doorSeat(path: string): string | undefined {
  const door = doorOf(path);
  if (!door) return undefined;
  return "seat" in door ? door.seat : seatOf(...door.step);
}
