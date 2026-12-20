import { defineConfig } from "vitest/config";

// A build the test starts must draw the Arabic too (LEDGER 4me).
process.env["MARKETING_ARABIC_TEST_SHOW"] = "1";

// Tests of Arabic pages need the Arabic shown (LEDGER 4me, test only).
export default defineConfig({ test: {
  env: { MARKETING_ARABIC_TEST_SHOW: "1" } } });
