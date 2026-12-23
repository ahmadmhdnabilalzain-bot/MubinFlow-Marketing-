// Every form that claims "sent", each with a handler the test answers.
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { MarketingContactForm, MarketingHeroLead, MarketingNewsletterForm,
  MarketingProvider, MarketingQuoteForm, SAMPLE_AR, SAMPLE_EN } from
  "../../src";
import { ElPress } from "../../src/elements/actions/buttons";
import { ElAssistant } from "../../src/elements/feedback/assistant";

type W = { asked: ((v: unknown) => void)[]; calls: number;
  refuse: (() => void)[] };
const w = window as unknown as W;
Object.assign(w, { asked: [], refuse: [], calls: 0 });
const ask = () => { w.calls++; return new Promise<boolean>((yes, no) => {
  w.asked.push(yes as (v: unknown) => void);
  w.refuse.push(() => no(new Error("down"))); }); };

const q = new URLSearchParams(location.search);
const lang = q.get("lang") === "ar" ? "ar" : "en";
const only = q.get("only");
const s = lang === "ar" ? SAMPLE_AR : SAMPLE_EN;
const c = s.forms.contact;
const h = q.has("nohandler") ? {} : { onSubmit: ask };
const views: Record<string, ReactElement> = {
  contact: <MarketingContactForm {...h} title={c.title}
    submitLabel={c.submit} labels={c.labels} />,
  news: <MarketingNewsletterForm {...h} title="t" submitLabel="go"
    fieldLabel="email" promise="p" />,
  quote: <MarketingQuoteForm {...h} title="t" submitLabel="go"
    labels={s.forms.quote.labels} services={s.forms.quote.services}
    budgets={s.forms.quote.budgets} />,
  hero: <MarketingHeroLead {...s.hero} {...s.heroLead} {...h} />,
  assistant: <ElAssistant label="ask" placeholder="p" send="go"
    chips={["one"]} reply="We will reply." {...(q.has("nohandler") ? {}
    : { onSend: ask })} />,
  press: <ElPress label="Send brief" busy="Sending" done="Brief sent"
    {...(q.has("nohandler") ? {} : { onPress: ask })} />,
};
createRoot(document.getElementById("app")!).render(
  <MarketingProvider lang={lang}>{views[only!]}</MarketingProvider>);
