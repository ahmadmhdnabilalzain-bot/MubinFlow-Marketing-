import { MarketingAccordion, MarketingFaq } from "../components/faq";
import { MarketingProcessSteps, MarketingTimeline }
  from "../components/flow";
import { FOCUS, KB_NONE, MOTION_COLOUR, MOTION_STILL, TARGETS }
  from "./common";
import type { MarketingSpec } from "../spec";

const HEAD = ["title*|string|Section heading.", "lede|string|Support line."];
const ACC_KB = ["Tab reaches each question; Enter or Space opens or "
  + "closes it.", "Up and Down arrows, Home and End move between "
  + "questions.", TARGETS];
const ACC_SR = ["Each question is a heading holding a button that "
  + "reports expanded or collapsed.",
  "An open answer is a region named by its question."];

export const FLOW_SPECS: MarketingSpec[] = [
  { id: "timeline", name: "MarketingTimeline", family: "flow",
    summary: "Events in order down a line.",
    props: [...HEAD, "items*|MarketingMilestone[]|when, title, body."],
    parts: ["List|ol|ordered list|<ol", "Item title|h3|heading level 3|"
      + "<h3"],
    keyboard: [KB_NONE],
    screenReader: ["An ordered list, so the order is announced."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingTimeline title={s.titles.timeline}
      items={s.milestones} /> },
  { id: "process-steps", name: "MarketingProcessSteps", family: "flow",
    summary: "Numbered steps of how the work runs.",
    props: [...HEAD, "steps*|MarketingStep[]|title, body."],
    parts: ["List|ol|ordered list|<ol", "Number|p|text read as Step N|"
      + "class=\"mf-step-n\""],
    keyboard: [KB_NONE],
    screenReader: ["The number is read as Step 01, and so on."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingProcessSteps title={s.titles.steps}
      steps={s.steps} /> },
  { id: "accordion", name: "MarketingAccordion", family: "faq",
    summary: "Headings with buttons that show and hide answers.",
    props: ["items*|MarketingAccordionItem[]|id, question, answer.",
      "headingLevel|2, 3 or 4|Level of the question headings.",
      "single|boolean|Only one answer open at a time.",
      "openFirst|boolean|Start with the first answer open."],
    parts: ["Heading|h3|heading holding the button|<h3",
      "Button|button|button with expanded state|aria-expanded=",
      "Answer|div|region named by its question|role=\"region\""],
    keyboard: ACC_KB, screenReader: ACC_SR, motion: MOTION_COLOUR,
    sample: (s) => <MarketingAccordion single openFirst items={s.faq.map(
      (q) => ({ id: q.id, question: q.question,
        answer: <p>{q.answer}</p> }))} /> },
  { id: "faq", name: "MarketingFaq", family: "faq",
    summary: "Frequently asked questions with the first answer open.",
    props: [...HEAD, "items*|{id, question, answer}[]|The questions."],
    parts: ["Section|section|region named by its heading|"
      + "aria-labelledby=", "Button|button|button with expanded state|"
      + "aria-expanded="],
    keyboard: [...ACC_KB, FOCUS], screenReader: ACC_SR,
    motion: MOTION_COLOUR,
    sample: (s) => <MarketingFaq title={s.titles.faq} items={s.faq} /> },
];
