import { useState } from "react";
import { useMarketing } from "../../context";
import { useMarketingSend, type MarketingSend } from "../../send";

type Phase = "idle" | "busy" | "done";

/** A button with honest states: ready, working (announced, and not
 * pressable twice) and done, which is said only once `onPress` says
 * yes. A failure is announced and the button can be pressed again. */
export function ElPress(p: { label: string; busy: string; done: string;
  startAs?: Phase; onPress?: MarketingSend<void> }) {
  const { t } = useMarketing();
  const [start] = useState<Phase>(p.startAs ?? "idle");
  const { state, send } = useMarketingSend(p.onPress);
  const ph = state === "sent" ? "done"
    : state === "idle" ? start : state;
  const go = () => { if (ph === "idle" || ph === "failed") void send(); };
  return (
    <button type="button" className="mfe-press" data-phase={ph}
      aria-busy={ph === "busy"} onClick={go}>
      <span className="mfe-press-dot" aria-hidden="true" />
      <span role="status">{ph === "idle" ? p.label : ph === "busy"
        ? p.busy : ph === "done" ? p.done : t.sendFailed}</span>
    </button>
  );
}

/** A link that looks like a button; its arrow leans toward the end of
 * the line (so it points left in Arabic) and nudges on hover. */
export function ElArrow(p: { label: string; href: string;
  quiet?: boolean }) {
  return (
    <a href={p.href} className="mfe-arrow"
      data-quiet={p.quiet ? "true" : "false"}>
      <span>{p.label}</span><i aria-hidden="true" />
    </a>
  );
}
