// The made-up orders and words the page tests of every order share.
import { prerender } from "react-dom/static";
import en from "../src/messages/en.json";

export const state = {
  orders: [] as Row[] | null,
  steps: {} as Record<string, unknown>,
  ended: {} as Record<string, string>,
  payable: {} as Record<string, boolean>,
  asks: [] as unknown[],
  docs: false,
  job: {} as Record<string, unknown>,
  held: {} as Record<string, string>,
  timeline: { entries: [] as unknown[], order: undefined as
    string | undefined },
};
export type Row = { id: string; tier: string; state: string;
  stage: string; job: string | null; service?: string;
  period: { start: string; end: string } };

export const row = (id: string, o: Partial<Row> = {}): Row => ({ id,
  tier: "lean", state: "paid", stage: "in-progress", job: `J-${id}`,
  period: { start: "2027-01-01", end: "2027-01-30" }, ...o });

export function reset() {
  Object.assign(state, { orders: [], steps: {}, ended: {},
    payable: {}, asks: [], docs: false, held: {},
    timeline: { entries: [], order: undefined } });
}

export const nextIntl = () => {
  const dig = (o: unknown, p: string): unknown => p.split(".").reduce<
    unknown>((a, k) => (a as Record<string, unknown> | undefined)?.[k], o);
  const make = (ns: string) => Object.assign((k: string,
    v: Record<string, unknown> = {}) => String(dig(dig(en, ns), k)
    ?? `${ns}.${k}`).replace(/\{(\w+)[^}]*\}/g,
    (_, n) => String(v[n] ?? "")),
  { has: (k: string) => typeof dig(dig(en, ns), k) === "string" });
  return { getLocale: async () => "en",
    getTranslations: async (ns: string) => make(ns) };
};

export const truthOf = async (_s: unknown, _c: string,
  orders: { id: string; state: string }[]) => new Map(orders.map((o) =>
  [o.id, { payable: state.payable[o.id] ?? false,
    step: state.steps[o.id] ?? null, ended: state.ended[o.id],
    held: state.held[o.id] }]));

export const step = (id: string, href: string | null) =>
  ({ id, line: "step", href });

export const html = async (el: unknown) => {
  const { prelude } = await prerender(el as never);
  return new Response(prelude as never).text();
};
export const words = (h: string) => h.replace(/<[^>]*>/g, " ")
  .replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ");
export const part = (h: string, id: string) => {
  const from = h.indexOf(`data-testid="${id}"`);
  return from < 0 ? "" : h.slice(from);
};
