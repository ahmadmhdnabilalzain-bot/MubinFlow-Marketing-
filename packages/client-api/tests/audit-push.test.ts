// A browser's push address is a public one.
import { describe, expect, it } from "vitest";
import { PushBody } from "../src";

const body = (endpoint: string) => ({ kind: "web", endpoint,
  keys: { p256dh: "p".repeat(20), auth: "a".repeat(20) } });

describe("the push address a device gives", () => {
  it("is taken from a browser's push service", () => {
    for (const u of ["https://fcm.googleapis.com/fcm/send/abc",
      "https://web.push.apple.com/abc",
      "https://updates.push.services.mozilla.com/wpush/v2/abc"]) {
      expect(PushBody.safeParse(body(u)).success).toBe(true);
    }
  });
  it("is refused unless it is a public name", () => {
    for (const u of ["https://127.0.0.1/x", "https://10.0.0.5/x",
      "https://[::1]/x", "https://localhost/x", "https://db/x",
      "https://metadata.google.internal/x", "https://box.local/x",
      "https://user@fcm.googleapis.com/x", "https://2130706433/x",
      "https://localhost./x"]) {
      expect(PushBody.safeParse(body(u)).success).toBe(false);
    }
  });
});
