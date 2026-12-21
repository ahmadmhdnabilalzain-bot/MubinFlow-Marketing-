// Headless Chromium helper shared by the browser test and the live run.
import { existsSync } from "node:fs";
import { chromium, type Browser } from "playwright-core";

const CHROME = process.env["CHROMIUM_PATH"] ?? "/opt/pw-browsers/chromium";
export const chromiumFound = (): boolean => existsSync(CHROME);
export const launch = (): Promise<Browser> =>
  chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
