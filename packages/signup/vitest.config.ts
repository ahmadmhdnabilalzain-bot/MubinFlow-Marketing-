import { defineConfig } from "vitest/config";

// Tests of Arabic pages need the Arabic shown (LEDGER 4me, test only).
export default defineConfig({ test: {
  env: { MARKETING_ARABIC_TEST_SHOW: "1" } } });
