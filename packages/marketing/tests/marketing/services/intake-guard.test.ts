import { describe, expect, it } from "vitest";
import {
  marketingCheckGoal, marketingFindSecrets, marketingIbanHolds,
  marketingIntakeGuard, marketingIntakeHoldsNoSecret,
} from "../../../src/marketing/services";
import { rig } from "./intake-kit";

const kinds = (t: string) => marketingFindSecrets(t).map((s) => s.kind);

describe("secrets held out of notes", () => {
  it("finds a labelled password, English and Arabic", () => {
    expect(kinds("wifi password: Hunter2xx ok")).toEqual(["password"]);
    expect(kinds("كلمة المرور: abc12345")).toEqual(["password"]);
    expect(kinds("the password is")).toEqual([]);
  });
  it("finds keys by prefix and by label", () => {
    expect(kinds("use AKIAIOSFODNN7EXAMPLE here")).toEqual(["key"]);
    expect(kinds("ghp_" + "a".repeat(36))).toEqual(["key"]);
    expect(kinds("api key = abcd1234abcd1234abcd")).toEqual(["key"]);
    expect(kinds("-----BEGIN PRIVATE KEY-----\nMIIB\n-----END PRIVATE "
      + "KEY-----")).toEqual(["private-key"]);
  });
  it("checks the IBAN digits, not just the shape", () => {
    expect(marketingIbanHolds("AE07 0331 2345 6789 0123 456")).toBe(true);
    expect(marketingIbanHolds("AE08 0331 2345 6789 0123 456")).toBe(false);
    expect(kinds("pay AE070331234567890123456 please"))
      .toEqual(["bank-number"]);
    expect(kinds("ref AE080331234567890123456")).not.toContain(
      "bank-number");
  });
  it("finds a labelled account number and a security code", () => {
    expect(kinds("account number: 1234567890")).toEqual(["bank-number"]);
    expect(kinds("cvv 123")).toEqual(["security-code"]);
  });
  it("finds a card number through the contract's rule", () => {
    expect(kinds("card 4242 4242 4242 4242")).toEqual(["card-number"]);
  });
  it("leaves ordinary notes alone", () => {
    const t = "We sell coffee in Dubai; budget AED 20,000 a month.";
    expect(marketingFindSecrets(t)).toEqual([]);
    expect(marketingIntakeHoldsNoSecret(t)).toBe(true);
  });
});

describe("the guarded text", () => {
  it("keeps the words and never repeats the secret", () => {
    const g = marketingIntakeGuard("Login password: Hunter2xx for admin");
    expect(g.text).toBe("Login password: [password removed] for admin");
    expect(JSON.stringify(g)).not.toContain("Hunter2xx");
    expect(g).toMatchObject({ held: 1, kinds: { password: 1 },
      refuse: false });
  });
  it("refuses a text that was only a secret", () => {
    expect(marketingIntakeGuard("AKIAIOSFODNN7EXAMPLE").refuse).toBe(true);
  });
  it("handles several at once and passes clean text unchanged", () => {
    const g = marketingIntakeGuard("pwd=abcd1234 and cvv 999 then hello");
    expect(g.held).toBe(2);
    expect(marketingIntakeGuard("hello").text).toBe("hello");
  });
});

describe("goal against budget", () => {
  const range = { low: 20, mid: 30, high: 45 };
  it("works out the implied cost and flags an unreachable goal", () => {
    const r: any = marketingCheckGoal({ budget: 3000, goalResults: 500,
      costPerResult: range });
    expect(r.impliedCostPerResult).toBe(6);
    expect(r).toMatchObject({ verdict: "unreachable", flagged: true });
    expect(r.reasons.join(" ")).toContain("66.67 to 150");
  });
  it("calls a goal between middle and high a stretch", () => {
    const r: any = marketingCheckGoal({ budget: 3000, goalResults: 120,
      costPerResult: range });
    expect(r).toMatchObject({ verdict: "stretch", flagged: false });
  });
  it("flags a cost above the break-even ceiling", () => {
    const r: any = marketingCheckGoal({ budget: 3000, goalResults: 30,
      costPerResult: range,
      economics: { price: 200, margin: 0.3, closeRate: 0.5 } });
    expect(r).toMatchObject({ verdict: "uneconomic", flagged: true });
  });
  it("does not judge without evidence, and refuses bad figures", () => {
    const r: any = marketingCheckGoal({ budget: 3000, goalResults: 100 });
    expect(r).toMatchObject({ verdict: "not-judged", flagged: false });
    expect(marketingCheckGoal({ budget: 0, goalResults: 5 }).ok)
      .toBe(false);
  });
});

describe("the intake cannot close incomplete (4fu)", () => {
  const FILES = ["logo", "profile", "licence", "catalogue"] as const;
  it("lists every missing document and answer, one by one", async () => {
    const r = await rig();
    const ask = async () => ((await r.intake.gaps({ session: r.owner,
      client: r.client })) as any).missing as string[];
    expect(await ask()).toEqual(["file-logo", "file-profile",
      "file-licence", "file-catalogue", "website", "social-links"]);
    for (const p of FILES.filter((x) => x !== "licence")) {
      const ref = await r.put(`the ${p}`, p);
      await r.intake.attach({ session: r.owner, client: r.client,
        files: [{ purpose: p, ref }] });
    }
    await r.intake.saveDetails({ session: r.owner, client: r.client,
      website: "https://shop.example/",
      socialLinks: [{ platform: "instagram",
        url: "https://i.example/b" }] });
    expect(await ask()).toEqual(["file-licence"]);
  });
  it("is closed to the agent only when nothing is missing", async () => {
    const r = await rig();
    for (const p of FILES) {
      const ref = await r.put(`the ${p}`, p);
      await r.intake.attach({ session: r.owner, client: r.client,
        files: [{ purpose: p, ref }] });
    }
    await r.intake.saveDetails({ session: r.owner, client: r.client,
      website: "https://shop.example/",
      socialLinks: [{ platform: "instagram",
        url: "https://i.example/b" }] });
    const g: any = await r.intake.gaps({ session: r.owner,
      client: r.client });
    expect(g).toMatchObject({ ok: true, missing: [] });
  });
});
