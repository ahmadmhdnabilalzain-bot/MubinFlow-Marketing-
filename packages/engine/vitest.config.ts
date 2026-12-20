import { defineConfig } from "vitest/config";

// A build the test starts must draw the Arabic too (LEDGER 4me).
process.env["MARKETING_ARABIC_TEST_SHOW"] = "1";

// Audio, film and property tests do real work; under a full parallel
// run they pass 5 s, so they get a minute.
export default defineConfig({ test: {
    env: { MARKETING_ARABIC_TEST_SHOW: "1" },
    testTimeout: 60_000 } });
