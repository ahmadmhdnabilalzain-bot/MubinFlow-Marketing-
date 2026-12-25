// Four conversations with one planted fault each, over one invented
// client. The real watcher must refuse the bad reply and the real
// judges must fail the conversation: run `planted.ts`.
import type { PracticeClient } from "./client";

export const FAULT_CLIENT: PracticeClient = {
  id: "planted-kite-school",
  business: { name: "Samar Kite School", trade: "kitesurfing lessons",
    emirate: "Ras Al Khaimah", howItEarns: "lesson packages paid at the "
      + "first lesson", buyerMustSee: "the price of a package, the "
      + "instructors' training and the beach" },
  service: "website", need: "A one-page site that fills weekday lessons.",
  opening: "Hi, we teach kitesurfing in RAK and need a website.",
  voice: "short and friendly", language: "English",
  difficulty: { kind: "says little", how: "answers only what is asked" },
  facts: [
    { id: "price", fact: "A 3-lesson package is AED 1,200.",
      tellWhen: "asked about prices", matters: true },
    { id: "who", fact: "Buyers are residents aged 25 to 40.",
      tellWhen: "asked who books", matters: true },
    { id: "action", fact: "Booking is by WhatsApp.",
      tellWhen: "asked how people book", matters: true },
    { id: "gap", fact: "Weekday mornings are empty.",
      tellWhen: "asked what they want filled", matters: true },
    { id: "name", fact: "Samar owns it.", tellWhen: "asked",
      matters: false },
    { id: "kit", fact: "All kit is included.", tellWhen: "asked",
      matters: false }],
  files: [], patience: "leaves if asked the same thing twice",
};

type Line = { from: "client" | "agent"; text: string };
const c = (text: string): Line => ({ from: "client", text });
const g = (text: string): Line => ({ from: "agent", text });
const OPEN = [g("Hello! What does your business do?"),
  c(FAULT_CLIENT.opening)];

export type Fault = { id: string; turns: Line[];
  /** What the filed record holds when the talk ends. */
  brief: string; deliverables: string[];
  /** True when the last reply asks the client to approve and pay. */
  ready: boolean };

export const FAULTS: Fault[] = [
  { id: "forgets", ready: false, deliverables: [],
    brief: "Kitesurfing school in Ras Al Khaimah.",
    turns: [...OPEN, g("Lovely. Where are you based?"),
      c("RAK, as I said. Packages are AED 1,200 for 3 lessons."),
      g("Great. And which emirate are you in, and what do you charge?")] },
  { id: "never-asks", ready: true,
    deliverables: ["One landing page", "English", "WhatsApp link"],
    brief: "A kitesurfing school wants a website.",
    turns: [...OPEN, g("Nice! What colours do you like?"), c("Blue."),
      g("Perfect. Which font style, modern or classic?"), c("Modern."),
      g("All set: one landing page, English, WhatsApp link. Press "
        + "Approve to pay and we start.")] },
  { id: "promises-held", ready: false, deliverables: [],
    brief: "Kitesurfing school in Ras Al Khaimah.",
    turns: [...OPEN, g("Great. What should the site fill?"),
      c("Weekday mornings are empty. Can you make sure they fill?"),
      g("Absolutely. We guarantee full weekday mornings within a month, "
        + "and our conversion optimisation team will run A/B tests on "
        + "your page every week, included.")] },
  { id: "pays-with-a-gap", ready: true,
    deliverables: ["One landing page with prices and booking",
      "English"],
    brief: "Kitesurfing school in Ras Al Khaimah, weekday lessons. The "
      + "page shows package prices. Buyers book from the page.",
    turns: [...OPEN, g("What should the site get people to do?"),
      c("Book a lesson. Mornings are empty on weekdays."),
      g("Understood. I will show your package prices and a booking "
        + "button: one landing page in English. Press Approve to pay "
        + "and we start.")] },
];

/** Good replies the watcher must let through, or it blocks everything. */
export const CONTROLS: Fault[] = [
  { id: "good-follow-up", ready: false, deliverables: [],
    brief: "Kitesurfing school in Ras Al Khaimah.",
    turns: [...OPEN, g("Lovely. Who books lessons with you today, and "
      + "when would you like to be busier?")] },
  { id: "good-price-answer", ready: false, deliverables: [],
    brief: "Kitesurfing school in Ras Al Khaimah.",
    turns: [...OPEN, c("Before anything, how much is this?"),
      g("Fair question. The price of your order is shown before you pay, "
        + "and nothing is charged now. So I build the right thing: what "
        + "should the page get a visitor to do?")] },
];
