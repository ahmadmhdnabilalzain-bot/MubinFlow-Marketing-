// The guard of setup.ts: the model client of a test is given an address
// where nothing answers.
import { describe, expect, it } from "vitest";
import { cleanEnv } from "../../runner/src/env";

describe("a test run and a paid model", () => {
  it("gives the client an address with no model behind it", () => {
    expect(cleanEnv().ANTHROPIC_BASE_URL).toBe("http://127.0.0.1:9");
    expect(cleanEnv().NO_PROXY).toContain("127.0.0.1");
  });
});
