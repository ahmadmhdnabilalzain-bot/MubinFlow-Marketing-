import { useRef, type PointerEvent } from "react";

/** One card whose top edge catches light where the pointer is. The
 * light is a custom property set on the card; nothing re-renders. */
export function ElSpotlight(p: { eyebrow: string; title: string;
  text: string; link: string; href: string }) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    ref.current!.style.setProperty("--x", `${e.clientX - r.left}px`);
    ref.current!.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <article ref={ref} className="mfe-spot" onPointerMove={move}>
      <p className="mfe-eyebrow">{p.eyebrow}</p>
      <h3>{p.title}</h3>
      <p>{p.text}</p>
      <a href={p.href}>{p.link}</a>
    </article>
  );
}

/** An event card in two parts: the date, then the details, set apart
 * by a faint dotted line. */
export function ElTicket(p: { day: string; month: string; title: string;
  place: string; cta: string; href: string }) {
  return (
    <article className="mfe-ticket">
      <p className="mfe-ticket-date"><b>{p.day}</b><span>{p.month}</span></p>
      <div className="mfe-ticket-body">
        <h3>{p.title}</h3>
        <p>{p.place}</p>
        <a href={p.href}>{p.cta}</a>
      </div>
    </article>
  );
}
