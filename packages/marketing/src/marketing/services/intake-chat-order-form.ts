// The order's form, filled by the chat (LEDGER 5di, 5dp): social, search
// and ads work each read one record of set choices, and the pay door
// asks for it. The agent records its fields as the client answers, the
// host's own form checks judge them, and the record is filed at the
// client's yes. The client fills nothing a second time; a form they did
// fill before counts as answers given.
import type {
  MarketingIntakeChatState, MarketingIntakeService,
} from "@payroll/contract";

export type MarketingOrderForm = Record<string, unknown>;

/** The host's forms: absent for a service that has none. */
export type MarketingFormPort = {
  /** The fields and their choices, as the agent is told them. */
  asks(service: MarketingIntakeService): string | undefined;
  /** Why the fields would be refused, in words; none when they file. */
  fault(service: MarketingIntakeService, form: MarketingOrderForm):
    string | undefined;
  /** The fields of a form already on file that the client's yes must
   * cover, so the brief shows them (the ads form and its budget). */
  held?(client: string, order: string, service: MarketingIntakeService):
    Promise<MarketingOrderForm | undefined>;
  filed(client: string, order: string, service: MarketingIntakeService):
    Promise<boolean>;
  file(client: string, order: string, service: MarketingIntakeService,
    form: MarketingOrderForm): Promise<
    { ok: true } | { ok: false; message: string }>;
};

/** What the agent is told of the form each turn. */
export type MarketingFormGuide = { asks: string;
  held: MarketingOrderForm; stillWrong?: string | undefined };

export async function marketingFormGuide(
  forms: MarketingFormPort | undefined, st: MarketingIntakeChatState):
Promise<MarketingFormGuide | undefined> {
  const asks = forms?.asks(st.service);
  if (!forms || !asks) return undefined;
  if (!st.orderForm
    && await forms.filed(st.client, st.order, st.service)) return undefined;
  const held = st.orderForm ?? {};
  return { asks, held, stillWrong: forms.fault(st.service, held) };
}

/** What keeps the brief from being ready, if anything. */
export const marketingFormFault = async (
  forms: MarketingFormPort | undefined, st: MarketingIntakeChatState) => {
  const g = await marketingFormGuide(forms, st);
  return g?.stillWrong
    ? `the order's form (\`orderForm\`): ${g.stillWrong}` : undefined;
};

/** At the client's yes: the fields are filed, else the yes is held. */
export async function marketingFormFiled(
  forms: MarketingFormPort | undefined, st: MarketingIntakeChatState):
Promise<string | undefined> {
  const fault = await marketingFormFault(forms, st);
  if (fault || !forms || !st.orderForm || !forms.asks(st.service)) {
    return fault;
  }
  const w = await forms.file(st.client, st.order, st.service,
    st.orderForm);
  return w.ok ? undefined : w.message;
}
