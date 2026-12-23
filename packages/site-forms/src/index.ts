// Forms for a client's built site: the block (HTML in English and
// Arabic with the consent line), the spam guard and the submit
// handler that hands an enquiry to the client's CRM or inbox through
// their ports and keeps nothing itself. See README.
export { FormSpec, Lang } from "./spec";
export { CONSENT_LINES, consentLine } from "./consent";
export { esc, renderBlock, renderBlocks } from "./block";
export { hasCard } from "./card";
export { judgeSpam, MAX_FILL_MS, MAX_LINKS, MIN_FILL_MS } from "./guard";
export type { Spam, SpamInput } from "./guard";
export { notice } from "./notices";
export type { Notice } from "./notices";
export { plusPhone, splitName } from "./submission";
export type { CrmPort, InboxAnswer, InboxNote, InboxPort } from "./ports";
export { emailInbox } from "./inbox";
export type { InboxConfig } from "./inbox";
export type {
  Door, Doors, Handed, Hold, Receipt, SubmitAnswer, SubmitCode,
} from "./answer";
export { createFormHandler } from "./submit";
