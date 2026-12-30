// What the client is asked to put right before a campaign can be made
// or started, and what is said when one cannot be stopped or is not
// started again. Lines of the `ads-mend` group, held in English until
// their Arabic passes the gate (4wa).
import { marketingClientLine } from "@payroll/contract";
import type { Words } from "./ads-order-texts";
import type { AdsMend, AdsPlatform } from "./ads-ports";
import { PLATFORM_NAMES } from "./platform-names";

const line = (id: string, v: Record<string, string> = {}): Words =>
  marketingClientLine(`ads-mend.${id}`, v);
const on = (id: string, x: AdsPlatform): Words =>
  line(id, { name: PLATFORM_NAMES[x].en });

export const mendWords = (x: AdsPlatform, mend: AdsMend): Words =>
  on(mend, x);

/** A pause the client asked for did not go through: how they stop it. */
export const notPausedWords = (x: AdsPlatform): Words =>
  on("notPaused", x);

/** The pause the client asked for is confirmed. */
export const stoppedNowWords = (): Words => line("stoppedNow");

/** A closed order's last figures that could not be read. */
export const lastUnreadWords = (names: string): Words =>
  line("lastUnread", { name: names });

/** The days are over and the team, not the machine, plans anew. */
export const endedTeamWords = (x: AdsPlatform): Words =>
  on("endedTeam", x);

/** A start that did not go through: said as it is, no more. */
export const notStartedWords = (x: AdsPlatform): Words =>
  on("notStarted", x);

/** Paused in the client's own account: not started again by us. */
export const notRestartedWords = (x: AdsPlatform): Words =>
  on("notRestarted", x);

/** It ran, and a start asked later finds its days over. */
export const daysOverWords = (x: AdsPlatform): Words => on("daysOver", x);

/** A share changed after another platform started: not started. */
export const heldBackWords = (x: AdsPlatform): Words => on("heldBack", x);

/** A comment alarm while an ad has not yet answered paused. */
export const alertNotStopped = (name: string): Words =>
  line("alertNotStopped", { name });

/** A lifted hold whose ads have not started again yet. */
export const liftedNotYet = (): Words => line("liftedNotYet");

/** A lifted hold with ads that are not started again at all. */
export const liftedNotAll = (): Words => line("liftedNotAll");
