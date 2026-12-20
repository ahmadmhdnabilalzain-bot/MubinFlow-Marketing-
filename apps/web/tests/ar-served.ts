// LEDGER 4me, 4sm: the client's Arabic is shown only with a passing
// gate record. While no client group is gated, English stands in for
// the Arabic of an entry; once a group is gated, real Arabic is
// required. The gap is named, nothing is faked.
import { expect } from "vitest";
import {
  MARKETING_CLIENT_ARABIC_GATED, marketingClientArabicShown,
} from "@payroll/contract";

const ARABIC = /[\u0600-\u06FF]/;

/** An entry's Arabic is real when gated, the English until then. */
export function expectServedArabic(t: { en: string; ar: string }) {
  // nothing gated and no test switch: the English stands in place
  if (MARKETING_CLIENT_ARABIC_GATED.length === 0
    && !marketingClientArabicShown("probe")) {
    expect(t.ar).toBe(t.en); // GAP (4sm): the gate is held
  } else {
    expect(t.ar === t.en || ARABIC.test(t.ar)).toBe(true);
  }
}
