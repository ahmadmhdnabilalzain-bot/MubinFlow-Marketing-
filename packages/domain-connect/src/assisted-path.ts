// The order of the paths at the hosting step, in code (LEDGER 4np,
// 4lo): first the provider's grant or delegate invite, then the
// picture guide, and the assisted path only when the client asks for
// it or a stuck ticket at the hosting step has come in. The job page
// shows them as one choice, in this order, in plain words.
import type { HostingNext } from "./hosting-next";
import { marketingAssistedProvider } from "./assisted-pages";

export const MARKETING_HOSTING_ORDER = ["grant", "guide", "assisted"] as
  const;
export type HostingPathId = (typeof MARKETING_HOSTING_ORDER)[number];
export type HostingPath = { id: HostingPathId; available: boolean;
  /** Why it is not offered yet, in a word the page can translate. */
  why?: "no-route" | "no-guide" | "not-asked" | "no-provider" };
export type HelpSign = { offers?: "assisted-path" | undefined;
  state: "open" | "closed" };

/** The three paths, in order, each with whether it is on offer. */
export function marketingHostingPaths(
  next: HostingNext | null,
  ctx: { asked: boolean; tickets: readonly HelpSign[] },
): HostingPath[] {
  const c = next?.kind === "connect" ? next : null;
  const route = c?.route;
  const grant = route && (route.url || route.agentActs
    || route.method === "delegate-invite");
  const asked = ctx.asked || ctx.tickets.some((t) => t.state === "open"
    && t.offers === "assisted-path");
  const supported = c ? marketingAssistedProvider(c.provider) : null;
  return [
    grant ? { id: "grant", available: true }
      : { id: "grant", available: false, why: "no-route" },
    c?.guide.ready ? { id: "guide", available: true }
      : { id: "guide", available: false, why: "no-guide" },
    !asked ? { id: "assisted", available: false, why: "not-asked" }
      : !supported ? { id: "assisted", available: false,
        why: "no-provider" } : { id: "assisted", available: true },
  ];
}
