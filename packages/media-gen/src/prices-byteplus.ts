// BytePlus ModelArk prices, read on 2026-12-11 from
// https://docs.byteplus.com/en/docs/modelark/model-pricing (page
// updated 2026-12-09). Pictures are billed per image that comes out;
// Seedream 5.5 by tier of pixels, the others by one rate. Film is
// billed by tokens: a dollar per million tokens is the same number as
// micros per token. Film tokens = (input video seconds + output
// seconds) x width x height x 24 / 1024; a failed or moderated
// picture or film is not billed. Rates here are for input WITHOUT
// video (this unit does not send video); the page lists dearer
// rates and a minimum token count for input with video.
import type { PriceTable } from "./prices";
import type { ProviderId } from "./types";

const P = "https://docs.byteplus.com/en/docs/modelark/model-pricing";
const row = (micros: number, unit: string, note: string) =>
  ({ micros, unit, source: P, note });
const pic = (micros: number, note: string) =>
  row(micros, "image", note);
const tok = (usd: number, note: string) =>
  row(usd, "film token", `USD ${usd.toFixed(2)} per million; ${note}`);

/** The id this package would give BytePlus; the lead adds it to the
 * `ProviderId` union in `types.ts` (this unit may not edit it). */
export const BYTEPLUS = "byteplus" as ProviderId;

/** The BytePlus table. Row names: `<model>:out` for pictures,
 * `<model>:<band>` for film, `<model>:in-image` for a reference. */
export const BYTEPLUS_PRICES: PriceTable = {
  provider: BYTEPLUS, currency: "USD", readAt: "2026-12-11",
  rows: {
    "dola-seedream-5-5-261028:in-image": pic(8_000, "USD 0.008"),
    "dola-seedream-5-5-261028:out-1.5K": pic(20_000,
      "USD 0.020 up to 2,601,123.84 pixels"),
    "dola-seedream-5-5-261028:out-2K": pic(35_000,
      "USD 0.035 up to 4,624,220.16 pixels"),
    "dola-seedream-5-5-261028:out-max": pic(79_000,
      "USD 0.079 up to 8,294,400 pixels"),
    "dola-seedream-5-0-flash-260915:out": pic(18_000, "USD 0.018"),
    "seedream-5-0-lite-260128:out": pic(35_000, "USD 0.035"),
    "seedream-4-5-251128:out": pic(40_000, "USD 0.04"),
    "seedream-4-0-250828:out": pic(30_000, "USD 0.03"),
    "dreamina-seedance-2-5-flash-261115:480-720": tok(7.0, "480p, 720p"),
    "dreamina-seedance-2-5-260628:480-720": tok(10.7, "480p, 720p"),
    "dreamina-seedance-2-5-260628:1080p": tok(11.7, "1080p"),
    "dreamina-seedance-2-5-260628:4k": tok(4.7, "4K"),
    "dreamina-seedance-2-0-260128:480-720": tok(7.0, "480p, 720p"),
    "dreamina-seedance-2-0-260128:1080p": tok(7.7, "1080p"),
    "dreamina-seedance-2-0-260128:4k": tok(4.0, "4K"),
    "dreamina-seedance-2-0-fast-260128:480-720": tok(5.6, "480p, 720p"),
    "dreamina-seedance-2-0-mini-260615:480-720": tok(3.5, "480p, 720p"),
  },
};
