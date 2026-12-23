// What the client is asked to put right before a campaign can be made
// or started. The Arabic is held in English until it passes the gate
// (4wa).
import type { Words } from "./ads-order-texts";
import type { AdsMend, AdsPlatform } from "./ads-ports";
import { PLATFORM_NAMES } from "./platform-names";

const MEND: Record<AdsMend, string> = {
  words: "We need the words of your ad before we can make it. Please "
    + "open the app and add them.",
  uae: "Your ads can only reach the whole UAE there. Please open the app "
    + "and say that you agree, or drop that platform.",
  currency: "Your ad account there is not in dirhams. Please choose an "
    + "account that is.",
  timezone: "Your ad account there is not set to Dubai time. Please "
    + "choose an account that is.",
  refused: "The platform did not take your ad. Please open the app and "
    + "check its words and your page address.",
  unknown: "We could not tell whether your ad was made. Please do not "
    + "make one yourself; our team is checking your account.",
  ended: "The days of your ad passed before it was approved, so we did "
    + "not start it. Nothing was spent. We will plan new days.",
};

export function mendWords(x: AdsPlatform, mend: AdsMend): Words {
  const en = `${PLATFORM_NAMES[x].en}: ${MEND[mend]}`;
  return { en, ar: en };
}
