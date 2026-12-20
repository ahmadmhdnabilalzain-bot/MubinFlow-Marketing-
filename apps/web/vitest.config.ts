import { defineConfig } from "vitest/config";

// Pages are read with the Arabic shown (LEDGER 4me, test runs only);
// the gate itself is tested where the switch is off.
process.env["MARKETING_ARABIC_TEST_SHOW"] = "1";

// The browser tests each start the application from this folder, and
// Next allows one development server for a folder: files run in turn.
// Components are read with the automatic JSX runtime (Next's own
// setting is "preserve", which a test cannot parse).
export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  test: { fileParallelism: false,
    env: { MARKETING_ARABIC_TEST_SHOW: "1" } },
});
