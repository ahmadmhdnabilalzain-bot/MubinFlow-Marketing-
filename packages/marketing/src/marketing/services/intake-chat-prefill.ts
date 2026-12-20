// What the chat already knows before the client says a word (the
// audit of the order flow): the sign-up holds the contact, the
// client's record holds the site address, and the survey of that site
// holds its languages. These go in the floor at once and are listed in
// `prefilled`, so the agent asks the client only to confirm or correct
// them, in one line, and the gates hold until it has.
import type {
  MarketingIntakeChatState, MarketingIntakeService, MarketingWebsiteStudy,
} from "@payroll/contract";
import type { MarketingPorts } from "../ports";
import {
  marketingChatAddress, marketingChatClean,
} from "./intake-chat-fields";
import { marketingIntakeKnown } from "./intake-chat-sets";

type Ports = Pick<MarketingPorts, "store">;
type Floor = MarketingIntakeChatState["floor"];
type Prefilled = NonNullable<MarketingIntakeChatState["prefilled"]>;
export type MarketingPrefill = { floor: Floor; prefilled: Prefilled;
  /** The address of the client's site, to be surveyed. */
  site: string | null };

/** The answers known at the start of a chat, from sign-up and from
 * the client's own record. Nothing is invented: a missing record
 * simply gives nothing. */
export async function marketingPrefillAtStart(ports: Ports, client: string,
  service: MarketingIntakeService, at: string): Promise<MarketingPrefill> {
  const out: MarketingPrefill = { floor: {}, prefilled: {}, site: null };
  const known = marketingIntakeKnown(service);
  const acc = await ports.store.get(client, "signup-account", client);
  if (acc.ok && known.includes("contact")) {
    const how = acc.record.mobile ?? acc.record.email;
    out.floor["contact"] = { at, value: marketingChatClean(
      `${acc.record.business}, ${how}`, 600) };
    out.prefilled["contact"] = "sign-up";
  }
  const own = await ports.store.get(client, "intake", client);
  const site = own.ok && own.record.website !== undefined
    ? marketingChatAddress(own.record.website) : null;
  if (site !== null && known.includes("site")) {
    out.floor["site"] = { at, value: site };
    out.prefilled["site"] = "sign-up";
    out.site = site;
  }
  return out;
}

const LANGS: Record<string, string> = { en: "English", ar: "Arabic" };

/** What a read survey adds: the site's languages, as the answer to
 * the language question, unless the client has already given one. */
export function marketingPrefillFromStudy(st: MarketingIntakeChatState,
  study: MarketingWebsiteStudy, at: string): Pick<MarketingIntakeChatState,
  "floor" | "prefilled"> {
  const prefilled: Prefilled = { ...st.prefilled };
  const floor: Floor = { ...st.floor };
  const names = (study.read ? study.languages : []).map((l) =>
    LANGS[l.slice(0, 2).toLowerCase()]).filter((n): n is string =>
    n !== undefined);
  const has = floor["language"] !== undefined;
  if (names.length > 0 && !has
    && marketingIntakeKnown(st.service).includes("language")) {
    floor["language"] = { at, value: [...new Set(names)].join(" and ") };
    prefilled["language"] = "site-study";
  }
  return { floor, ...(Object.keys(prefilled).length > 0 ? { prefilled }
    : {}) };
}
