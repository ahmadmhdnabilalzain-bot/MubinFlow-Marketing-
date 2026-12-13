// The release gate the run passes to the pilot: the recorded readers
// of the reader panel, and a finder that reads a held post's own words
// from its record, the Arabic lines apart from the English ones. The
// readers are recorded; the finder and the gate are the host's own.
import type { MarketingAction } from "@payroll/contract";
import type { MarketingGateConfig, MarketingStore }
  from "@payroll/marketing/marketing";
import { recorded, pass, back, same } from
  "../../reader-panel/tests/kit";
import { NAME_EN, POST } from "./client";

const ARABIC = /[؀-ۿ]/;

export function runGate(store: () => MarketingStore | undefined):
  MarketingGateConfig {
  const session = recorded((who) => who === "back-translation"
    ? back([POST.hookEn, `${POST.bodyEn} ${POST.ctaEn}`])
    : who === "compare" ? same : pass);
  const pieceOf = async (a: MarketingAction) => {
    const s = store();
    const got = s && a.payload.type === "post"
      ? await s.get(a.client, "post", a.payload.ref) : undefined;
    const words = got?.ok ? got.record.words : undefined;
    if (!words) return null;
    const parts = words.split("\n\n");
    return { id: a.id, kind: "text" as const,
      lines: parts.filter((l) => ARABIC.test(l)),
      audience: "Coffee drinkers in Dubai",
      channel: `Instagram caption of ${NAME_EN}`,
      intent: parts.filter((l) => !ARABIC.test(l)).join(" ") };
  };
  return { ports: { session, model: "recorded-readers" }, pieceOf };
}
