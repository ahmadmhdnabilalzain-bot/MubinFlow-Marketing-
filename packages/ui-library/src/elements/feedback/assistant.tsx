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
  const edit = (next: string) => { setV(next); reset(); };
  return (
    <form className="mfe-ask" onSubmit={go}>
      <div className="mfe-ask-box">
        <input type="text" value={v} aria-label={p.label}
          placeholder={p.placeholder}
          onChange={(e) => edit(e.target.value)} />
        <button type="submit" aria-busy={state === "busy"}>
          {p.send}</button>
      </div>
      <div className="mfe-ask-chips" role="group" aria-label={p.label}>
        {p.chips.map((c) => (
          <button key={c} type="button"
            onClick={() => edit(c)}>{c}</button>
        ))}
      </div>
      <p className="mfe-ask-reply" role="status">{state === "sent" ? p.reply
        : state === "failed" ? t.sendFailed : ""}</p>
    </form>
  );
}
