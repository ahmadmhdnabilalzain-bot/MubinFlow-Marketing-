// The review records of the Arabic texts, filed beside the
// guides (guides/arabic-records/, written by tools/arabic-gate.mjs index).
// A text with no record here is not served in Arabic (guide-arabic.ts).
import type { ArabicRecords } from "./guide-arabic";
import r_aeserver from "../guides/arabic-records/aeserver.json";
import r_cloudflare from "../guides/arabic-records/cloudflare.json";
import r_common from "../guides/arabic-records/common.json";
import r_godaddy from "../guides/arabic-records/godaddy.json";
import r_plain from "../guides/arabic-records/plain.json";
import r_tasjeel_cpanel from "../guides/arabic-records/tasjeel-cpanel.json";
import r_tasjeel from "../guides/arabic-records/tasjeel.json";

export const MARKETING_ARABIC_RECORDS: ArabicRecords = {
  "aeserver": r_aeserver,
  "cloudflare": r_cloudflare,
  "common": r_common,
  "godaddy": r_godaddy,
  "plain": r_plain,
  "tasjeel-cpanel": r_tasjeel_cpanel,
  "tasjeel": r_tasjeel,
};
