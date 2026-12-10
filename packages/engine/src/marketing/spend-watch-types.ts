// Spend watcher: shapes. The day row mirrors the shared ad-spend shape
// CB20 defines in packages/contract (ad-spend-*.ts); this local type has
// the same fields and is replaced by that import when it lands.
import type { MarketingAgentId } from "@payroll/contract";

/** One campaign's figures for one day, read from an ad platform. */
export interface SpendDay {
  date: string; // YYYY-MM-DD
  platform: "tiktok" | "linkedin" | "snapchat" | "google" | "meta";
  campaignId: string;
  campaignName: string;
  spend: number; // major units of `currency`
  currency: string;
  /** null: the platform did not give it. Never read as 0. */
  impressions: number | null;
  clicks: number | null;
  conversions: number | null;
}

/** What was agreed for one campaign. */
export interface SpendPlan {
  campaignId: string;
  currency: string;
  /** Planned total over the flight, if there is one. */
  totalBudget?: number | undefined;
  startDate: string;
  endDate: string;
  /** Platform daily cap, if set. */
  dailyCap?: number | undefined;
  /** Platform lifetime cap, if set. */
  lifetimeCap?: number | undefined;
}

/** The thresholds; every one is stated in the alarm's figures. */
export interface SpendRules {
  /** Pacing margin as a share of spend due to date (default 0.1). */
  paceMargin: number;
  /** Cost per result may rise this share over baseline (default 0.5). */
  cprRise: number;
  /** Days before today forming the baseline (default 7). */
  baselineDays: number;
  /** Least conversions the baseline needs to be trusted (default 5). */
  baselineMinConversions: number;
  /** Spend with no conversion past this raises an alarm (major units). */
  noConversionSpend: number;
}

export const SPEND_RULES: SpendRules = {
  paceMargin: 0.1, cprRise: 0.5, baselineDays: 7,
  baselineMinConversions: 5, noConversionSpend: 500,
};

export const SPEND_ALARM_KINDS = ["spend-pace", "spend-daily-cap",
  "spend-lifetime-cap", "spend-cost-rise", "spend-no-conversions"] as const;
export type SpendAlarmKind = (typeof SPEND_ALARM_KINDS)[number];

/** An alarm in the shape `MarketingAlarm` uses; only `kind` is wider,
 * because the contract's kind list is closed (the lead extends it). */
export interface SpendAlarm {
  client: string;
  kind: SpendAlarmKind;
  subject: string;
  raisedAt: string;
  answerBy: string;
  figures: string;
  clientWords: string;
  owner: MarketingAgentId;
}

/** A finding before it becomes an alarm. */
export interface SpendFinding {
  kind: SpendAlarmKind;
  campaignId: string;
  campaignName: string;
  figures: string;
}
