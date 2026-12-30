// Whose each door of the app is (owner's order, task 4), by the route the
// web's error hook is given. A door that reaches an order's step names the
// step, and its agent is that step's (step-seats.ts); only a door that
// reaches no step names a seat. Each route is listed by itself. The list
// of tasks (tools/every-task.mjs) reads this table too.
import { seatOf } from "@payroll/marketing-worker-service/step-seats";

type Door = { step: readonly [kind: string, step: string] }
  | { seat: string };

const step = (kind: string, name: string): Door =>
  ({ step: [kind, name] });
const seat = (id: string): Door => ({ seat: id });

export const DOOR_SEATS: Readonly<Record<string, Door>> = {
  "/": step("website", "sign-up"),
  "/ads-preview/[order]/[plan]": step("ads", "creatives"),
  "/api/file/[client]/[...ref]": seat("account-manager"),
  "/api/pay/callback": step("website", "payment"),
  "/api/shared/[token]": seat("account-manager"),
  "/api/v1/[...path]": seat("operations-manager"),
  "/checkout/[client]": step("website", "payment"),
  "/checkout/hosted/[session]": step("website", "payment"),
  "/api/team-film": seat("film-producer"),
  "/away": seat("operations-manager"),
  "/client": step("website", "approve"),
  "/client/account": step("website", "approve"),
  "/client/ads-figures": seat("marketing-analyst"),
  "/client/brief": step("website", "brief-confirm"),
  "/client/chat": step("website", "intake"),
  "/client/commerce": seat("web-developer"),
  "/client/connect/[id]": step("ads", "link"),
  "/client/connect/[id]/go": step("ads", "link"),
  "/client/connect/[id]/return": step("ads", "link"),
  "/client/connect/google-ads-account": step("ads", "link"),
  "/client/connect/posting/return": step("schedule", "post"),
  "/client/connect/tiktok-ads-account": step("ads", "link"),
  "/client/connect/tiktok-ads-account/go": step("ads", "link"),
  "/client/connect/tiktok-ads-account/return": step("ads", "link"),
  "/client/connect/zernio/return": step("ads", "link"),
  "/client/documents": step("website", "approve"),
  "/client/figures": seat("marketing-analyst"),
  "/client/finish/[job]": seat("film-editor"),
  "/client/job/[job]": step("website", "pick"),
  "/client/job/[job]/concepts": step("website", "website-concept"),
  "/client/job/[job]/concepts/image/[concept]":
    step("website", "website-concept"),
  "/client/job/[job]/guide": seat("web-developer"),
  "/client/learnt": seat("marketing-analyst"),
  "/client/logo/[order]": step("logo", "pick"),
  "/client/logo/[order]/idea/[id]": step("logo", "routes"),
  "/client/messages": seat("account-manager"),
  "/client/messages/download/[job]/[version]": seat("web-developer"),
  "/client/messages/pack/[order]": seat("account-manager"),
  "/client/messages/piece/[order]/[piece]": step("schedule", "post"),
  "/client/messages/report/[order]": seat("account-manager"),
  "/client/model/[job]": step("website", "website-visuals"),
  "/client/month/[order]": step("schedule", "calendar"),
  "/client/orders": step("website", "approve"),
  "/client/piece/[id]": step("schedule", "post"),
  "/client/plan": step("website", "approve"),
  "/client/preview/[job]": step("website", "website-build"),
  "/client/preview/[job]/tile": step("website", "website-build"),
  "/client/profile": step("website", "intake"),
  "/client/questions": step("website", "brief-confirm"),
  "/client/setup": step("website", "brief-confirm"),
  "/client/study": seat("social-media-manager"),
  "/client/talk": step("website", "intake"),
  "/client/tiktok": step("schedule", "post"),
  "/client/tune/[job]": step("website", "website-design"),
  "/client/upload": step("website", "intake"),
  "/client/upload/[token]": step("website", "intake"),
  "/client/upload/finish": step("website", "intake"),
  "/client/waiting": step("website", "approve"),
  "/decide/lessons": seat("operations-manager"),
  "/decide/support": seat("managing-director"),
  "/forms/[site]/[form]": seat("web-developer"),
  "/gallery": seat("web-developer"),
  "/health": seat("operations-manager"),
  "/invoices/[client]": step("website", "payment"),
  "/invoices/[client]/[number]": step("website", "payment"),
  "/owner": seat("operations-manager"),
  "/owner/agents": seat("operations-manager"),
  "/owner/clients": seat("account-manager"),
  "/owner/clients/[client]": seat("account-manager"),
  "/owner/costs": seat("operations-manager"),
  "/owner/health": seat("operations-manager"),
  "/owner/orders": seat("account-manager"),
  "/owner/orders/[order]": seat("account-manager"),
  "/owner/quality": seat("operations-manager"),
  "/owner/reports": seat("marketing-analyst"),
  "/owner/reports/file": seat("marketing-analyst"),
  "/owner/reports/schedule": seat("marketing-analyst"),
  "/owner/rules": seat("operations-manager"),
  "/owner/standing": seat("operations-manager"),
  "/owner/support": seat("account-manager"),
  "/sign-back": seat("managing-director"),
  "/sign-in": step("website", "sign-up"),
  "/sign-up": step("website", "sign-up"),
  "/sign/orders": seat("managing-director"),
  "/sign/orders/[id]": seat("managing-director"),
  "/site/[client]/[...path]": seat("web-developer"),
  "/start": step("website", "sign-up"),
  "/start/ads": step("ads", "link"),
  "/start/seo": step("search", "brief"),
  "/start/social": step("schedule", "link"),
  "/support": seat("account-manager"),
  "/team/queue": seat("operations-manager"),
  "/team/queue/item": seat("operations-manager"),
  "/unsubscribe/[id]": seat("account-manager"),
};

/** The entry of a route; none for a route that declares none: nothing is
 * taken from a parent, so a new route is seen (door-routes.test.ts). */
export function doorOf(route: string): Door | undefined {
  return DOOR_SEATS[route];
}

/** The agent told when a request of this route fails. */
export function doorSeat(route: string): string | undefined {
  const door = doorOf(route);
  if (!door) return undefined;
  return "seat" in door ? door.seat : seatOf(...door.step);
}
