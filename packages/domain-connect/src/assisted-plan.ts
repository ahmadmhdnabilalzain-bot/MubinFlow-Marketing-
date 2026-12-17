// What the assisted runner does, taken from the step data the guides
// already hold (LEDGER 4np): the same buttons and boxes the picture
// guide tells the client to use, in the same order, with the same
// values. A step with no action in the browser (reading, telling us)
// has no line here. Nothing is guessed: the label is the one the guide
// puts in quotes.
import { MARKETING_GUIDES } from "./guide";
import type { Guide, GuideRecord, GuideStep } from "./guide-types";
import type { AssistedProvider } from "./assisted-pages";

export type AssistedAction =
  | { id: string; kind: "open-domain"; label: string }
  | { id: string; kind: "click"; label: string }
  | { id: string; kind: "choose"; label: string; value: string }
  | { id: string; kind: "fill"; label: string; value: string }
  | { id: string; kind: "dns-only"; label: string }
  | { id: string; kind: "save"; label: string };

const quoted = (g: Guide, s: GuideStep) =>
  /"([^"{}]+)"/.exec(s.text.en)?.[1];

/** The one action a guide step stands for, or none. */
function actionOf(g: Guide, s: GuideStep, domain: string,
  r: GuideRecord | undefined): AssistedAction | null {
  const label = quoted(g, s) ?? "";
  const name = r?.name === "@" ? g.root.en : r?.name ?? "";
  switch (s.id) {
    case "pick-domain": return { id: s.id, kind: "open-domain",
      label: domain };
    case "open-dns": case "menu-dns": case "dns-records": case "add-open":
      return label ? { id: s.id, kind: "click", label } : null;
    case "add-type": return r ? { id: s.id, kind: "choose",
      label: "Type", value: r.type } : null;
    case "add-name": return r ? { id: s.id, kind: "fill",
      label: "Name", value: name } : null;
    case "add-value": return r ? { id: s.id, kind: "fill",
      label: g.fields?.[r.type].en ?? "Value", value: r.value } : null;
    case "add-proxy": return { id: s.id, kind: "dns-only",
      label: "DNS only" };
    case "add-save": return { id: s.id, kind: "save", label: "Save" };
    default: return null;
  }
}

/** The ordered actions for adding `records` to `domain` at `provider`,
 * from that provider's guide. Empty when the guide is not there. */
export function marketingAssistedPlan(provider: AssistedProvider,
  domain: string, records: readonly GuideRecord[]): AssistedAction[] {
  const g = MARKETING_GUIDES.find((x) => x.id === provider);
  if (!g) return [];
  const out: AssistedAction[] = [];
  const once = g.steps.filter((s) => !s.each);
  const each = g.steps.filter((s) => s.each);
  const lead = once.filter((s) => g.steps.indexOf(s)
    < g.steps.indexOf(each[0] as GuideStep));
  for (const s of lead) {
    const a = actionOf(g, s, domain, undefined);
    if (a) out.push(a);
  }
  for (const r of records) {
    for (const s of each) {
      const a = actionOf(g, s, domain, r);
      if (a) out.push(a);
    }
  }
  return out;
}
