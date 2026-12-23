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
    + "not start it. We are planning new days and will ask you to approve "
    + "the sum again.",
  goal: "We cannot yet make an ad there for the goal you chose. Please "
    + "choose another goal or drop that platform. Our team has been told.",
  media: "We need your own picture or film for this ad and do not have a "
    + "usable one. Please send it in the app.",
  site: "We need your website address before we can make your ad. Please "
    + "add it in the app.",
  long: "Your business name or the words are too long for this platform. "
    + "Our team has been told.",
  account: "We could not use your ad account there. Please open the app "
    + "and connect it again.",
  other: "We could not make your ad yet. Our team has been told and is "
    + "looking into it.",
};

export function mendWords(x: AdsPlatform, mend: AdsMend): Words {
  const en = `${PLATFORM_NAMES[x].en}: ${MEND[mend]}`;
  return { en, ar: en };
}

/** A pause that did not go through: how the client stops it. */
export function notPausedWords(x: AdsPlatform): Words {
  const name = PLATFORM_NAMES[x].en;
  const en = `${name}: we could not pause your campaign. Please open your `
    + `${name} ads account, find the campaign whose name starts `
    + "“MubinFlow - Marketing” and press Pause. Our team has been told.";
  return { en, ar: en };
}

/** A start that did not go through: said as it is, no more. */
export function notStartedWords(x: AdsPlatform): Words {
  const en = `${PLATFORM_NAMES[x].en}: your campaign has not started yet. `
    + "We are trying again, and our team has been told.";
  return { en, ar: en };
}

/** A share changed after another platform started: not started. */
export function heldBackWords(x: AdsPlatform): Words {
  const en = `${PLATFORM_NAMES[x].en}: you changed your budget after your `
    + "other ads had started, so we did not start this one. Our team will "
    + "arrange it with you.";
  return { en, ar: en };
}

/** A comment alarm while an ad has not yet answered paused. */
export function alertNotStopped(name: string): Words {
  const en = `We have seen comments on ${name} that complain or make `
    + "serious claims. No automatic reply goes out. We are stopping your "
    + "ads and have not been able to yet. Please read the comments and "
    + "tell us the line you want.";
  return { en, ar: en };
}

/** A lifted hold whose ads have not started again yet. */
export function liftedNotYet(): Words {
  const en = "Thank you: you lifted the hold. Your ads have not started "
    + "again yet; our team has been told and we are trying again.";
  return { en, ar: en };
}
