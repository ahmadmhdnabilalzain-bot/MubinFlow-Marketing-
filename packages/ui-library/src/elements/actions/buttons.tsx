import { useState } from "react";

type Phase = "idle" | "busy" | "done";

/** A button with three honest states: ready, working (announced, and
 * not pressable twice) and done. The label changes with the state. */
export function ElPress(p: { label: string; busy: string; done: string;
  startAs?: Phase }) {
  const [ph, setPh] = useState<Phase>(p.startAs ?? "idle");
  const go = () => {
    if (ph !== "idle") return;
    setPh("busy");
    window.setTimeout(() => setPh("done"), 1400);
  };
  return (
    <button type="button" className="mfe-press" data-phase={ph}
      aria-busy={ph === "busy"} onClick={go}>
      <span className="mfe-press-dot" aria-hidden="true" />
      <span role="status">{ph === "idle" ? p.label
        : ph === "busy" ? p.busy : p.done}</span>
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
