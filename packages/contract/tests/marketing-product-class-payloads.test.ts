import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES,
  MarketingActionClassId,
} from "../src/marketing-policy";
import { MarketingActionPayloadType } from "../src/marketing-product-action";
import { MarketingOperation } from "../src/marketing-product-connection";
import {
  MARKETING_CLASS_PAYLOADS,
  MARKETING_PAYLOADS_CARRIED_BY_NONE,
  MARKETING_PAYLOAD_OPERATION,
} from "../src/marketing-product-class-payloads";

const ENTRIES = Object.entries(MARKETING_CLASS_PAYLOADS);
const TYPES = MarketingActionPayloadType.options as string[];

describe("class payloads", () => {
  it("names every class of the policy exactly once", () => {
    const ids = MARKETING_ACTION_CLASSES.map((c) => c.id).sort();
    expect(Object.keys(MARKETING_CLASS_PAYLOADS).sort()).toEqual(ids);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(MarketingActionClassId.safeParse(id).success).toBe(true);
    }
  });
  it("names only payload types the contract defines", () => {
    for (const [, list] of ENTRIES) {
      for (const p of list) expect(TYPES).toContain(p.payload);
    }
  });
  it("gives each payload the operation of the table", () => {
    for (const [, list] of ENTRIES) {
      for (const p of list) {
        expect(p.operation).toBe(
          (MARKETING_PAYLOAD_OPERATION as Record<string, unknown>)[p.payload]);
        if (p.operation !== null) {
          expect(MarketingOperation.safeParse(p.operation).success)
            .toBe(true);
        }
      }
    }
  });
  it("covers every payload type in the operation table", () => {
    expect(Object.keys(MARKETING_PAYLOAD_OPERATION).sort())
      .toEqual([...TYPES].sort());
  });
  it("has every payload carried by a class or listed as carried by none",
    () => {
      const carried = new Set(ENTRIES.flatMap(([, l]) =>
        l.map((p) => p.payload as string)));
      for (const t of TYPES) {
        const none = Object.hasOwn(MARKETING_PAYLOADS_CARRIED_BY_NONE, t);
        expect(carried.has(t) !== none).toBe(true);
      }
    });
  it("gives each uncarried payload a reason", () => {
    for (const [t, why] of Object.entries(MARKETING_PAYLOADS_CARRIED_BY_NONE)) {
      expect(TYPES).toContain(t);
      expect(why.length).toBeGreaterThan(20);
    }
  });
  it("lets a protective class carry only pausing and taking down", () => {
    const protective = MARKETING_ACTION_CLASSES
      .filter((c) => c.kind === "protective").map((c) => c.id);
    expect(protective.length).toBeGreaterThan(0);
    for (const id of protective) {
      for (const p of MARKETING_CLASS_PAYLOADS[id]) {
        expect(["pause", "remove-post"]).toContain(p.payload);
      }
    }
  });
  it("does not let a protective class publish a post", () => {
    const pauseClass = MARKETING_CLASS_PAYLOADS[
      "pause-own-social-schedule-and-replies"];
    expect(pauseClass.map((p) => p.payload)).toEqual(["pause"]);
    expect(pauseClass.some((p) => p.operation === "publish")).toBe(false);
  });
  it("gives the publishing classes the post payload", () => {
    for (const id of ["publish-post-in-released-calendar",
      "publish-post-outside-calendar"] as const) {
      expect(MARKETING_CLASS_PAYLOADS[id]).toEqual(
        [{ payload: "post", operation: "publish" }]);
    }
  });
  it("gives a class with no platform operation an empty list", () => {
    for (const id of ["send-client-update", "read-analyse-and-draft",
      "hand-off-and-log"] as const) {
      expect(MARKETING_CLASS_PAYLOADS[id]).toEqual([]);
    }
  });
  it("lets only a paid or public or live-change class carry a post, a "
    + "campaign, an audience, a boost or a reply", () => {
    const risky = ["post", "campaign", "audience", "boost", "reply",
      "activate", "update-campaign", "raise-campaign-total", "moderate"];
    for (const c of MARKETING_ACTION_CLASSES) {
      const has = MARKETING_CLASS_PAYLOADS[c.id]
        .some((p) => risky.includes(p.payload));
      if (has) {
        expect(["public", "paid", "live-change", "internal"])
          .toContain(c.kind);
        expect(c.kind).not.toBe("protective");
        expect(c.kind).not.toBe("shown-to-client");
      }
    }
  });
});
