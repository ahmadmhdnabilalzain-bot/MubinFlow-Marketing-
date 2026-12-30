// The line a client reads past the allowance and the line the account
// manager is told they read are one line.
import { describe, expect, it } from "vitest";
import { MARKETING_PAST_ALLOWANCE_LINE } from "@payroll/contract";
import { withSharedLines } from "../src/i18n/shared-lines";
import en from "../src/messages/en.json";
import ar from "../src/messages/ar.json";

describe("shared lines", () => {
  it.each([["en", en], ["ar", ar]] as const)("%s page line", (l, m) => {
    const got = withSharedLines(m, l) as { refusal: Record<string, string> };
    expect(got.refusal["request-routing"])
      .toBe(MARKETING_PAST_ALLOWANCE_LINE[l]);
    expect(got.refusal["other"]).toBeTruthy();
  });
});
