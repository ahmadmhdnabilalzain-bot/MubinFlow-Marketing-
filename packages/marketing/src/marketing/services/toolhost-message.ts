// `message_send` is refused to the specialist: we sell no campaigns
// (LEDGER 4uf), and the order flow sends the order service mail. No
// send is held for a person or carried later: there is none to carry.
import type { MarketingMessageSendInput } from "@payroll/contract";
import { partsDoor } from "./toolhost-parts-gate";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

/** `message_send`: the only mail we send is the order service mail to
 * the person who ordered, so every send asked here is refused. */
export async function marketingToolMessage(env: MarketingToolEnv,
  i: MarketingMessageSendInput): Promise<MarketingToolAnswer> {
  return partsDoor(env, "message_send", i.client)
    ?? marketingToolNo("action-refused", "we sell no email or WhatsApp "
      + "campaign (4uf): only the order service mail goes out, to the "
      + "person who ordered, and the order flow sends it");
}
