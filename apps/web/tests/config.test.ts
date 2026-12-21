import { describe, expect, it } from "vitest";
import { readConfig } from "../src/server/config";

describe("the configuration", () => {
  it("names the host and refuses an unknown one", () => {
    expect(readConfig({ MARKETING_RUN_FOLDER: "/x" }).ok).toBe(true);
    expect(readConfig({ MARKETING_HOST: "pg" }).ok).toBe(false);
    expect(readConfig({}).ok).toBe(false);
  });
  it("refuses the development sign-in in production", () => {
    const env = { MARKETING_RUN_FOLDER: "/x", MARKETING_DEV_SIGNIN: "1" };
    expect(readConfig({ ...env, NODE_ENV: "development" }).ok).toBe(true);
    expect(readConfig({ ...env, NODE_ENV: "production" }).ok).toBe(false);
  });
  it("refuses the recorded ads door in production", () => {
    const env = { MARKETING_RUN_FOLDER: "/x",
      MARKETING_ADS_FIXTURE: "/f.ts" };
    expect(readConfig({ ...env, NODE_ENV: "development" }).ok).toBe(true);
    expect(readConfig({ ...env, NODE_ENV: "production" }).ok).toBe(false);
  });
});
