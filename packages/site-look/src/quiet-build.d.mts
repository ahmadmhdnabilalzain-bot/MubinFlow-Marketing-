import type { Browser, LaunchOptions } from "playwright-core";

export declare const STEADY: string[];
export declare function quietExe(path: string): string;
export declare function launchQuiet(
  chromium: { launch(o?: LaunchOptions): Promise<Browser> },
  options?: LaunchOptions): Promise<Browser>;
