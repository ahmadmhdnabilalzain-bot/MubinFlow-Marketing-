import type { Browser, BrowserContext, Page } from "playwright-core";
export type BarStatus = "PASS" | "FAIL" | "INFO";
export type BarResult = { id: string; status: BarStatus; evidence: string };
export type BarOptions = {
  url: string; lang: "en" | "ar"; widths?: number[];
  /** Extra options for each browser context (user agent, and so on). */
  context?: Record<string, unknown>;
  /** Runs on each new page before it loads: install guards here. */
  prepare?: (ctx: BrowserContext, page: Page) => Promise<void>;
  /** Called with every screenshot of the scroll tour. */
  onShot?: (png: Buffer, width: number, y: number) => void;
};
export type BarRun = { results: BarResult[];
  pictures: { width: number; bytes: Buffer; ext: "png" | "jpg" }[] };
export const WIDTHS: number[];
export function runBar(browser: Browser, opts: BarOptions): Promise<BarRun>;
export function runChecks(opts: BarOptions): Promise<BarResult[]>;
export function extrasWidth(widths: number[]): number;
export function viewportOf(w: number): { width: number; height: number };
export const REQUIRED_CHECKS: string[];
export const BAR_ITEMS: number;
export const BAR_SITES: number;
export type BarCold = { sites: string[];
  scores: Record<string, ("win" | "tie" | "loss")[]> };
export function siteCheckProblems(results: BarResult[]): string[];
export function coldScoreProblems(cold: BarCold): string[];
export function buildGateProblems(
  r: { results: BarResult[]; cold: BarCold }): string[];
