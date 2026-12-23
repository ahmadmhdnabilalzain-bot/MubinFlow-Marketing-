import { describe, expect, it } from "vitest";
import { fileHost } from "../src/fileHost";
import { publicHost } from "../src/form";

describe("review-address: a UAE Arabic domain", () => {
  it("is a public address", () => {
    const host = new URL("https://متجر.امارات").hostname;
    expect(publicHost(host)).toBe(true);
    expect(publicHost("shop.xn--mgbaam7a8h")).toBe(true);
    expect(publicHost("db.internal")).toBe(false);
  });
});

describe("review-rollback: a host that has gone away", () => {
  it("does not report the files as removed", async () => {
    const down = async () => { throw new Error("connection lost"); };
    const host = fileHost({ type: "sftp", platform: "sftp", root: "/r",
      stagingDir: "stg", stagingGuard: [], broad: false,
      ops: { list: down, read: down, write: down, remove: down } });
    await expect(host.rollback({ backup: { files: [], notes: [],
      limits: [] }, deployed: { id: "d", target: "live",
      created: ["a.html"], url: "",
      made: [{ path: "a.html", id: "/r/a.html", was: null }] } }))
      .rejects.toThrow();
  });
});
