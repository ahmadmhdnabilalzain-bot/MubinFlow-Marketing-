import { useId, useRef, useState, type KeyboardEvent, type ReactNode }
  from "react";
import { MarketingIcon } from "../icons";
import { MarketingHeading, MarketingSection } from "../primitives";
import type { HeadingLevel } from "../types";

export type MarketingAccordionItem = { id: string; question: string;
  answer: ReactNode };
export type MarketingAccordionProps = { items: MarketingAccordionItem[];
  headingLevel?: HeadingLevel; single?: boolean; openFirst?: boolean };

/** Headings with buttons that show and hide their answers. Up, Down,
 *  Home and End move between the buttons. */
export function MarketingAccordion(p: MarketingAccordionProps) {
  const uid = useId();
  const [open, setOpen] = useState<Set<string>>(
    new Set(p.openFirst && p.items[0] ? [p.items[0].id] : []));
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const toggle = (id: string) => setOpen((o) => {
    const n = new Set(p.single ? [] : o);
    if (!o.has(id)) n.add(id);
    return n;
  });
  const key = (e: KeyboardEvent, i: number) => {
    const last = p.items.length - 1;
    const to = e.key === "ArrowDown" ? (i + 1) % (last + 1)
      : e.key === "ArrowUp" ? (i + last) % (last + 1)
      : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (to < 0) return;
    e.preventDefault(); btns.current[to]?.focus();
  };
  return (
    <div className="mf-accordion">
      {p.items.map((it, i) => {
        const on = open.has(it.id);
        return (
          <div key={it.id} className="mf-acc-item">
            <MarketingHeading level={p.headingLevel ?? 3}>
              <button type="button" id={`${uid}-b-${it.id}`}
                ref={(el) => { btns.current[i] = el; }}
                aria-expanded={on} aria-controls={`${uid}-p-${it.id}`}
                onClick={() => toggle(it.id)}
                onKeyDown={(e) => key(e, i)}>
                <span>{it.question}</span>
                <MarketingIcon name={on ? "minus" : "plus"} />
              </button>
            </MarketingHeading>
            <div role="region" id={`${uid}-p-${it.id}`} hidden={!on}
              aria-labelledby={`${uid}-b-${it.id}`}>{it.answer}</div>
          </div>
        );
      })}
    </div>
  );
}

export type MarketingFaqProps = { title: string; lede?: string;
  items: { id: string; question: string; answer: string }[] };

/** Frequently asked questions: title beside the accordion when wide. */
export function MarketingFaq(p: MarketingFaqProps) {
  return (
    <MarketingSection title={p.title} className="mf-faq"
      {...(p.lede ? { lede: p.lede } : {})}>
      <MarketingAccordion openFirst headingLevel={3} items={p.items.map(
        (q) => ({ id: q.id, question: q.question,
          answer: <p className="mf-muted">{q.answer}</p> }))} />
    </MarketingSection>
  );
}
