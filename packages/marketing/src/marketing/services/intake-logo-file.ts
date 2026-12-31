// Which upload is the client's logo (5dq): a picture or vector file, or a
// PDF they called their logo, that no other line holds.
import type { MarketingIntakeChatState, MarketingIntakeUpload }
  from "@payroll/contract";
import { marketingConfirms } from "./intake-words";

type St = Pick<MarketingIntakeChatState, "uploads" | "floor" | "turns"
  | "askedLogo">;
const PICTURE = /\.(png|jpe?g|webp|svg|ai|eps)$/i;
const CALLED = /logo|شعار|لوغو|لوجو/i;

/** Their own words, without the notes we write of a file. */
const theirs = (st: St, at: string) => (st.turns ?? [])
  .filter((t) => t.from === "client" && t.at === at)
  .map((t) => t.text.replace(/\[[^\]]*\]/g, " ")).join(" ");

const fits = (st: St, u: MarketingIntakeUpload) => u.field === undefined
  && (PICTURE.test(u.name)
    || /\.pdf$/i.test(u.name) && CALLED.test(theirs(st, u.at)))
  && !Object.entries(st.floor).some(([f, v]) =>
    f !== "logoFiles" && v.file === u.ref);

/** Whether this upload may stand as the logo. */
export const marketingLogoFile = (st: St, ref: string | undefined) =>
  ref !== undefined
  && (st.uploads ?? []).some((u) => u.ref === ref && fits(st, u));

/** The upload we would ask about: the latest that may be the logo. */
export const marketingLogoCandidate = (st: St) =>
  [...st.uploads ?? []].reverse().find((u) => fits(st, u));

/** The upload a plain yes to "is this your logo?" speaks of. A PDF is
 * theirs to call their logo by that yes. */
export function marketingLogoYes(st: St): string | undefined {
  const asked = st.askedLogo;
  if (!asked) return undefined;
  const last = st.turns.map((t) => t.from).lastIndexOf("agent");
  const reply = st.turns.slice(last + 1).map((t) => t.text).join(" ");
  // only the reply to the very message that asked
  return last === asked.turn && marketingConfirms(reply)
    ? asked.ref : undefined;
}
