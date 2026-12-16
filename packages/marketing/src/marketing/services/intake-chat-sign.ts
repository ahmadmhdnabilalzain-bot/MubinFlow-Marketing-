// The signed intake (LEDGER 4lm): the chat's collected answers as the
// client brief of the website service, with the website study
// attached, signed by the client-onboarding agent after the client's
// own confirmation. A pure function of the chat's record.
import { createHash } from "node:crypto";
import {
  MARKETING_STANDARD_LEGAL_PAGES, MarketingSignedIntake,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingChatProblems, marketingChatSpecs } from
  "./intake-chat-fields";

const LEGAL_NOTE = "The agency supplies standard privacy, terms and "
  + "cookies pages as a starting text for the client to review. It is "
  + "not legal advice and makes no claim of compliance.";

/** The signed intake of a confirmed chat, or the reasons it cannot be
 * made. Refuses an unconfirmed chat and any open problem. */
export function marketingSignIntake(st: MarketingIntakeChatState,
  at: string): { ok: true; signed: MarketingSignedIntake }
  | { ok: false; problems: string[] } {
  const problems = marketingChatProblems(st);
  if (st.status === "open" || st.confirmedAt === undefined) {
    problems.push("the client has not confirmed the intake");
  }
  if (problems.length > 0 || st.confirmedAt === undefined) {
    return { ok: false, problems };
  }
  const drafter = st.answers["legal-pages"]?.value === "client-supplies"
    ? "client-supplies" : "agency-standard";
  const parsed = MarketingSignedIntake.safeParse({
    artifact: "client-brief", service: st.service, client: st.client,
    order: st.order, version: 1, signedBy: "client-onboarding",
    signedAt: at, clientConfirmedAt: st.confirmedAt,
    requiredFields: marketingChatSpecs(st).map((s) => s.field),
    brief: st.answers, extras: st.extras, websiteStudy: st.study,
    legal: { drafter, note: LEGAL_NOTE, pages: drafter === "agency-standard"
      ? [...MARKETING_STANDARD_LEGAL_PAGES] : [] },
    transcript: { turns: st.turns.length, sha256: createHash("sha256")
      .update(JSON.stringify(st.turns)).digest("hex") } });
  return parsed.success ? { ok: true, signed: parsed.data }
    : { ok: false, problems: parsed.error.issues.map((i) =>
      `${i.path.join(".")}: ${i.message}`) };
}
