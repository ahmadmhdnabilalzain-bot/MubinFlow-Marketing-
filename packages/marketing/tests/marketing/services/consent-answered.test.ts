// The account manager answers these rows through the real door: each is
// taken, not refused.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingConsentSettle, marketingPrint,
} from "../../../src/marketing";
import { CLIENT, picture, rig } from "./order-pictures-rig";

describe("a row about a client's words", () => {
  it("takes the manager's answer, a phone yes included", async () => {
    const t = await rig();
    const bytes = picture("y.png", "testsrc", "900x600");
    const print = marketingPrint(bytes);
    for (const words of ["hmm", "maybe"]) {
      await t.asked("picture", print);
      await t.said(words, "unclear");
    }
    await marketingConsentSettle(t.r.ports.store, CLIENT);
    const rows = await t.r.ports.store.list(CLIENT, "alarm");
    expect(rows.ok && rows.records.length).toBeGreaterThan(0);
    for (const { record } of rows.ok ? rows.records : []) {
      const got = await marketingAnswerAlarm(t.r.ports.store, CLIENT,
        "talk-held", record.subject, t.stamp(), "account-manager",
        { kind: "action", words: "the client said yes by phone" });
      expect(got, record.subject).toEqual({ ok: true });
    }
  });
});

/** The consent files of `dir` that file a row past the one shelf. */
async function pastTheShelf(dir: URL) {
  const { readdirSync, readFileSync } = await import("node:fs");
  return readdirSync(dir).filter((f) => /^(consent|sent-back)/.test(f)
    && f !== "consent-row.ts" && readFileSync(new URL(f, dir), "utf8")
      .includes("marketingHeldAlarm"));
}

describe("every way a consent row is filed", () => {
  it("goes through the one shelf that takes an answer", async () => {
    const { mkdtempSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { pathToFileURL } = await import("node:url");
    // the guard sees a file that goes past it
    const planted = mkdtempSync(`${tmpdir()}/shelf-`);
    writeFileSync(`${planted}/consent-new.ts`, "marketingHeldAlarm();");
    expect(await pastTheShelf(pathToFileURL(`${planted}/`)))
      .toEqual(["consent-new.ts"]);
    expect(await pastTheShelf(new URL("../../../src/marketing/services/",
      import.meta.url))).toEqual([]);
  });
});
