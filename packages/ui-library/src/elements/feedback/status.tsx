import { useState } from "react";

type Tone = "ok" | "warn" | "bad" | "idle";

/** A status: a small glowing dot and plain words. Colour is never the
 * only signal; the words say it. */
export function ElStatus(p: { label: string; tone: Tone; pulse?: boolean }) {
  return (
    <span className="mfe-status" data-tone={p.tone}
      data-pulse={p.pulse ? "true" : "false"}>
      <i aria-hidden="true" /><span>{p.label}</span>
    </span>
  );
}

/** A short note on a button. It shows on hover and on focus, stays when
 * the pointer moves onto it, and Escape puts it away. */
export function ElTip(p: { trigger: string; tip: string; open?: boolean }) {
  const [off, setOff] = useState(false);
  const id = `mfe-tip-${p.trigger.length}-${p.tip.length}`;
  return (
    <span className="mfe-tip" data-off={off} data-open={p.open ?? false}
      onMouseLeave={() => setOff(false)} onBlur={() => setOff(false)}
      onKeyDown={(e) => { if (e.key === "Escape") setOff(true); }}>
      <button type="button" aria-describedby={id}>{p.trigger}</button>
      <span role="tooltip" id={id}>{p.tip}</span>
    </span>
  );
}

/** A message that slides in, with one action and a way to close it. */
export function ElToast(p: { message: string; action: string;
  dismiss: string }) {
  const [shown, setShown] = useState(true);
  if (!shown) return null;
  return (
    <div className="mfe-toast" role="status">
      <span>{p.message}</span>
      <button type="button" className="mfe-toast-act"
        onClick={() => setShown(false)}>{p.action}</button>
      <button type="button" aria-label={p.dismiss} className="mfe-toast-x"
        onClick={() => setShown(false)}><i aria-hidden="true" /></button>
    </div>
  );
}
