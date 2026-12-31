// Which upload is the client's logo (5dq): a picture or vector file, or a
// PDF they called their logo, that no other line holds.
import type { MarketingIntakeChatState, MarketingIntakeUpload }
  from "@payroll/contract";
import { marketingConfirms } from "./intake-words";

type St = Pick<MarketingIntakeChatState, "uploads" | "floor" | "turns"
  | "askedLogo">;
const PICTURE = /\.(png|jpe?g|webp|svg|ai|eps|tiff?|psd)$/i;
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

/** A logo file that came with the client's last message. */
export function marketingLogoFresh(st: St): string | undefined {
  const at = [...st.turns ?? []].reverse()
    .find((t) => t.from === "client")?.at;
  const u = marketingLogoCandidate(st);
  return u && u.at === at ? u.ref : undefined;
}

/** Their reply to "is this your logo?", where that was our last message.
 * After the closing read asked once more, it is our first message since. */
function toLogoAsk(st: St) {
  const asked = st.askedLogo;
  if (!asked) return undefined;
  const last = st.turns.map((t) => t.from).lastIndexOf("agent");
  const ours = asked.again
    ? last >= asked.turn && !st.turns.slice(asked.turn, last)
      .some((t) => t.from === "agent")
    : last === asked.turn;
  const reply = st.turns.slice(last + 1).map((t) => t.text).join("\n");
  return ours && reply
    ? { ref: asked.ref, question: st.turns[last]!.text, reply } : undefined;
}

/** The upload a plain yes to "is this your logo?" speaks of. A PDF is
 * theirs to call their logo by that yes. */
export function marketingLogoYes(st: St): string | undefined {
  const x = toLogoAsk(st);
  return x && marketingConfirms(x.reply) ? x.ref : undefined;
}

/** A reply that is no plain yes, for the closing read to decide. */
export function marketingLogoReply(st: St) {
  const x = toLogoAsk(st);
  return x && !marketingConfirms(x.reply) ? x : undefined;
}
