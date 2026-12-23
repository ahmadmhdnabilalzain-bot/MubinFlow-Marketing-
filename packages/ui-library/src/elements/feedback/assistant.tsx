import { useState, type FormEvent } from "react";

import { useMarketing } from "../../context";
import { useMarketingSend, type MarketingSend } from "../../send";

/** A question box in a pill, with chips that fill it and a reply line
 * announced once `onSend` says the question arrived. */
export function ElAssistant(p: { label: string; placeholder: string;
  send: string; chips: string[]; reply: string;
  onSend?: MarketingSend<string> }) {
  const [v, setV] = useState("");
  const { t } = useMarketing();
  const { state, send, reset } = useMarketingSend(p.onSend);
  const go = (e: FormEvent) => { e.preventDefault();
    if (v.trim()) void send(v.trim()); };
  // the words stay as sent until the answer is in
  const busy = state === "busy";
  const edit = (next: string) => {
    if (busy) return;
    setV(next); reset();
  };
  return (
    <form className="mfe-ask" onSubmit={go}>
      <div className="mfe-ask-box">
        <input type="text" value={v} aria-label={p.label}
          placeholder={p.placeholder} readOnly={busy}
          onChange={(e) => edit(e.target.value)} />
        <button type="submit" aria-busy={busy}>
          {p.send}</button>
      </div>
      <div className="mfe-ask-chips" role="group" aria-label={p.label}>
        {p.chips.map((c) => (
          <button key={c} type="button" disabled={busy}
            onClick={() => edit(c)}>{c}</button>
        ))}
      </div>
      <p className="mfe-ask-reply" role="status">{state === "sent" ? p.reply
        : state === "failed" ? t.sendFailed : ""}</p>
    </form>
  );
}
