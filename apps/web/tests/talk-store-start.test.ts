// A production server with nowhere to keep talks does not start (5bz):
// words held in memory would be gone at the next restart.
import { describe, expect, it } from "vitest";
import { talkStoreRefusal } from "../src/server/talk-store-start";

const prod = { NODE_ENV: "production" };

describe("where talks are kept, at start", () => {
  it("refuses production with no database and no folder", () => {
    expect(talkStoreRefusal(prod, "file")).toMatch(/MARKETING_SERVICE/);
  });
  it("starts with a database or a folder", () => {
    expect(talkStoreRefusal(prod, "prod")).toBeNull();
    expect(talkStoreRefusal({ ...prod, MARKETING_SERVICE_FOLDER: "/d" },
      "file")).toBeNull();
    expect(talkStoreRefusal({ ...prod, MARKETING_RUN_FOLDER: "/d" },
      "file")).toBeNull();
  });
  it("lets a development server run", () => {
    expect(talkStoreRefusal({ NODE_ENV: "development" }, "file"))
      .toBeNull();
  });
});
