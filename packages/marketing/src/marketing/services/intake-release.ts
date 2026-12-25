// The release gate at run time: a paying client starts an intake only
// while a passing practice round stands for the interview as it is.
// The owner's own orders and practice clients are let through by kind.

export type MarketingOrderKind = "paying" | "owner" | "practice";

/** Why this client may not start an intake now; empty when it may. */
export type MarketingIntakeRelease = (i: { client: string }) =>
  Promise<string[]>;

export const MARKETING_NOT_RELEASED = "we are not taking new orders "
  + "yet; nothing is charged";

export const marketingIntakeRelease = (d: {
  kindOf: (client: string) => MarketingOrderKind;
  /** What is missing from the standing practice round. */
  problems: () => Promise<string[]> }): MarketingIntakeRelease =>
  async ({ client }) => {
    if (d.kindOf(client) !== "paying") return [];
    try {
      return await d.problems();
    } catch (e) {
      const why = e instanceof Error ? e.message : "failed";
      console.error(JSON.stringify({ event: "intake-release-unread",
        error: why }));
      return [why];
    }
  };
