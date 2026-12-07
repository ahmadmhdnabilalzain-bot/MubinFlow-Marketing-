import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { words } from "./text";

type Row = { id: string; state: string; note: string };
const TONE = { on: "accent", off: "neutral", "not-connected": "warn" } as
  const;

/** The host's report of every part, as it gave it. */
export async function Parts({ parts }: { parts: { parts: Row[] } }) {
  const { t } = await words();
  const label = (s: string) => s === "on" ? t.partOn
    : s === "off" ? t.partOff : t.partNc;
  return <Card className="p-0" data-testid="parts"><ul>{parts.parts
    .map((p) => <li key={p.id} className={"flex flex-wrap items-center "
      + "justify-between gap-2 border-b border-line p-3 last:border-0"}>
      <span className="font-medium" dir="ltr">{p.id}</span>
      <Badge tone={TONE[p.state as keyof typeof TONE] ?? "neutral"}>
        {label(p.state)}</Badge>
      <span dir="auto" className="w-full text-xs text-ink-3">{p.note}
      </span></li>)}</ul></Card>;
}
