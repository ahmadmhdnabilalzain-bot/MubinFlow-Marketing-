// The demo platform: an in-memory connector for three platform ids,
// driven by the capability records in the Store. Its hooks let a
// test script failures, confirm posts, add spend and read the log.
import { randomBytes } from "node:crypto";
import type { MarketingPlatformId } from "@payroll/contract";
import {
  marketingCopy, type MarketingAdapterCapability, type MarketingClock,
  type MarketingConnector, type MarketingSecrets, type MarketingStore,
} from "../ports";
import type {
  MarketingCallLog, MarketingConnectorCtx, MarketingPlatformState,
  MarketingScriptedFailure,
} from "./connector-ctx";
import { marketingLinks } from "./connector-link";
import { marketingReads, marketingSignCallback } from "./connector-read";
import { marketingWrites } from "./connector-write";

/** The demo platform's three ids: organic, advertising, confirming. */
export const MARKETING_DEMO_PLATFORMS = {
  organic: "instagram", advertising: "meta-ads", holderConfirms: "tiktok",
} as const satisfies Record<string, MarketingPlatformId>;

/** A connector with the hooks a test needs. */
export interface MarketingDemoConnector extends MarketingConnector {
  /** The calls so far, in order: what happened, never a token. */
  callLog(): MarketingCallLog[];
  /** How many calls reached the platform and acted. */
  actedCount(): number;
  /** Makes the next `times` calls to a platform fail as stated. */
  failNext(f: Omit<MarketingScriptedFailure, "left">, times?: number): void;
  /** The holder confirms an awaiting post: it goes public. */
  holderConfirms(platformPostId: string): boolean;
  /** Spend on a campaign, held at the total where it is enforced;
   * returns what the platform kept. */
  spend(campaignId: string, amount: number): number;
  /** Puts a comment or message in a conversation list. */
  addConversation(client: string, platform: MarketingPlatformId,
    id: string, textData: string): void;
  /** Sets what a read answers (the platform's own words). */
  setReadData(platform: MarketingPlatformId, key: string,
    data: unknown): void;
  /** What a platform would sign a call-back body with. */
  signCallback(body: string): string;
  /** The state of a post on the platform. */
  postState(platformPostId: string): string | undefined;
  /** The state of a campaign on the platform. */
  campaignState(id: string): string | undefined;
}

/** Makes the demo connector over a Store and a vault. */
export function marketingDemoConnector(deps: {
  store: MarketingStore; secrets: MarketingSecrets; clock: MarketingClock;
  adapter: MarketingAdapterCapability; ids: () => string;
}): MarketingDemoConnector {
  const state: MarketingPlatformState = {
    posts: new Map(), campaigns: new Map(), audiences: new Set(),
    conversations: new Map(), limits: new Map(), readData: new Map(),
    failures: [], memo: new Map(), log: [], accounts: new Map(),
  };
  const ctx: MarketingConnectorCtx = { ...deps, state,
    callbackSecret: randomBytes(32) };
  return {
    ...marketingLinks(ctx), ...marketingWrites(ctx), ...marketingReads(ctx),
    callLog: () => marketingCopy(state.log),
    actedCount: () => state.log.filter((l) => l.outcome === "acted").length,
    failNext: (f, times = 1) => { state.failures.push({ ...f, left: times }); },
    holderConfirms: (id) => {
      const p = state.posts.get(id);
      if (p?.state !== "awaiting") return false;
      p.state = "public";
      return true;
    },
    spend: (id, amount) => {
      const c = state.campaigns.get(id);
      if (!c) return 0;
      const room = c.record.totalEnforced
        ? Math.max(0, Number(c.record.total) - c.spent) : amount;
      const kept = Math.min(amount, room);
      c.spent += kept;
      return kept;
    },
    addConversation: (client, platform, id, textData) => {
      state.conversations.set(id, { client, platform, textData });
    },
    setReadData: (platform, key, data) => {
      state.readData.set(`${platform}|${key}`, data);
    },
    signCallback: (body) => marketingSignCallback(ctx, body),
    postState: (id) => state.posts.get(id)?.state,
    campaignState: (id) => state.campaigns.get(id)?.record.state,
  };
}
