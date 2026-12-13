import type { CDPSession, Page } from "playwright-core";

/** One step of a task, done by keyboard only. */
export type Step =
  | { go: string }
  | { activate: string; key?: string }
  | { fill: string; value: string }
  | { press: string }
  | { expect: string };

export interface A11yCheck {
  id: string; ok: boolean; element: string; note: string; page: string;
}

export interface A11yReport {
  /** Size and language of the run, e.g. phone-ar. */ run: string;
  checks: A11yCheck[]; passed: boolean; steps: number;
}

/** Computed style that can show focus, read on and off focus. */
export interface FocusSig {
  os: string; ow: string; oc: string; bs: string; bg: string;
  fg: string; bc: string; td: string;
}

/** One place the Tab key stopped. */
export interface Stop {
  key: number; element: string; tag: string; top: number; left: number;
  dir: string; dom: number;
  tabindex: number; role: string; name: string;
  on?: FocusSig; off?: FocusSig;
}

export interface Session { page: Page; cdp: CDPSession; base: string }

export interface Bad { element: string; note: string }
export interface Found { total: number; bad: Bad[] }
export interface Tabbable { key: number; element: string }
