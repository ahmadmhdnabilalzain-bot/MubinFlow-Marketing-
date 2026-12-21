import { useState, type FormEvent } from "react";

/** A question box in a pill, with chips that fill it and a reply line
 * announced when a question is sent. */
export function ElAssistant(p: { label: string; placeholder: string;
  send: string; chips: string[]; reply: string }) {
  const [v, setV] = useState("");
  const [sent, setSent] = useState(false);
  const go = (e: FormEvent) => { e.preventDefault();
    if (v.trim()) setSent(true); };
  return (
    <form className="mfe-ask" onSubmit={go}>
      <div className="mfe-ask-box">
        <input type="text" value={v} aria-label={p.label}
          placeholder={p.placeholder}
          onChange={(e) => { setV(e.target.value); setSent(false); }} />
        <button type="submit">{p.send}</button>
      </div>
      <div className="mfe-ask-chips" role="group" aria-label={p.label}>
        {p.chips.map((c) => (
          <button key={c} type="button" onClick={() => { setV(c);
            setSent(false); }}>{c}</button>
        ))}
      </div>
      <p className="mfe-ask-reply" role="status">{sent ? p.reply : ""}</p>
    </form>
  );
}
