// One value for one question: what the order's start form already holds
// is shown in the chat to be confirmed, and a new answer changes the
// order itself. The host's port decides what a change may still do.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingIntakeKnown } from "./intake-chat-sets";

export type MarketingStartFormPort = {
  /** The form's answers that the chat asks again, field -> words. */
  read(client: string, order: string): Promise<Record<string, string>>;
  /** Makes the order say what the client now said of `field`; refused
   * with the words to say to the client. */
  keep(client: string, order: string, field: string, said: string):
  Promise<{ ok: true } | { ok: false; message: string }>;
};

type State = MarketingIntakeChatState;
type Port = MarketingStartFormPort | undefined;

const formOf = async (port: Port, st: State) =>
  await port?.read(st.client, st.order) ?? {};

/** The chat's opening state with the form's answers to be confirmed. */
export async function marketingPrefillFromForm(port: Port, st: State,
  at: string): Promise<State> {
  const known = marketingIntakeKnown(st.service);
  const held = Object.entries(await formOf(port, st))
    .filter(([f]) => known.includes(f));
  if (held.length === 0) return st;
  const floor = { ...st.floor }, prefilled = { ...st.prefilled };
  for (const [field, value] of held) {
    floor[field] = { at, value };
    prefilled[field] = "start-form";
  }
  return { ...st, floor, prefilled };
}

/** The answers of `next` that the form also holds, made the order's;
 * the first refusal's words, or null. */
export async function marketingFormKeep(port: Port, was: State,
  next: State): Promise<string | null> {
  for (const field of Object.keys(await formOf(port, next))) {
    const said = next.floor[field]?.value;
    if (said === undefined || said === was.floor[field]?.value) continue;
    const kept = await port!.keep(next.client, next.order, field, said);
    if (!kept.ok) return kept.message;
  }
  return null;
}

/** At hand-over the order and the intake say one thing: the chat's
 * answer where the order may still take it, else the order's. */
export async function marketingFormSettle(port: Port, st: State,
  at: string): Promise<State> {
  const floor = { ...st.floor };
  for (const [field, value] of Object.entries(await formOf(port, st))) {
    const said = floor[field]?.value;
    if (said === undefined) continue;
    const kept = await port!.keep(st.client, st.order, field, said);
    if (!kept.ok) floor[field] = { at, value };
  }
  return { ...st, floor };
}
