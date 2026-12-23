import { MarketingContactForm, MarketingNewsletterForm,
  MarketingQuoteForm, MarketingWhatsAppCard } from "../components/forms";
import { FOCUS, MOTION_STILL, TARGETS } from "./common";
import type { MarketingSpec } from "../spec";

// The gallery has no server: its stand-in says yes.
const noop = () => true;
const BASE = ["title*|string|Section heading.", "lede|string|Support line.",
  "submitLabel*|string|Text of the button.",
  "action|string|Where the form posts without a handler.",
  "onSubmit|(data) => answer|Send the values; true or ok means "
    + "arrived."];
const KB = "Tab moves between fields; Enter submits. " + TARGETS;
const SR = ["Every field has a visible label tied to it; required "
  + "fields say so in words.",
  "The thank-you or try-again line is a status region, announced."];

export const FORM_SPECS: MarketingSpec[] = [
  { id: "contact-form", name: "MarketingContactForm", family: "forms",
    summary: "Name, email, phone and message.",
    props: [...BASE, "labels*|MarketingContactLabels|name, email, "
      + "phone, message."],
    parts: ["Form|form|form|<form", "Name|input|textbox, required|"
      + "name=\"name\"", "Email|input type=email|ltr text box|"
      + "type=\"email\"", "Phone|input type=tel|ltr text box|type=\"tel\"",
      "Message|textarea|multi-line text box|<textarea",
      "Status|p|status|role=\"status\""],
    keyboard: [KB, FOCUS], screenReader: SR, motion: MOTION_STILL,
    sample: (s) => <MarketingContactForm onSubmit={noop}
      title={s.forms.contact.title}
      lede={s.forms.contact.lede} submitLabel={s.forms.contact.submit}
      labels={s.forms.contact.labels} /> },
  { id: "newsletter-form", name: "MarketingNewsletterForm",
    family: "forms", summary: "One email field, a button and a promise.",
    props: [...BASE, "fieldLabel*|string|Label of the email field.",
      "promise*|string|What the visitor can expect."],
    parts: ["Form|form|form|<form", "Email|input type=email|ltr text "
      + "box|type=\"email\"", "Promise|p|plain text|class=\"mf-hint\""],
    keyboard: [KB, FOCUS], screenReader: SR, motion: MOTION_STILL,
    sample: (s) => <MarketingNewsletterForm onSubmit={noop}
      title={s.forms.news.title}
      fieldLabel={s.forms.news.fieldLabel} submitLabel={s.forms.news.submit}
      promise={s.forms.news.promise} /> },
  { id: "quote-form", name: "MarketingQuoteForm", family: "forms",
    summary: "Pick a service and budget, add details, leave an email.",
    props: [...BASE, "labels*|MarketingQuoteLabels|service, budget, "
      + "details, email.", "services*|string[]|Radio choices.",
      "budgets*|string[]|Options of the select."],
    parts: ["Services|fieldset|radio group named by its legend|<legend",
      "Choice|input type=radio|radio|type=\"radio\"",
      "Budget|select|combo box|<select",
      "Email|input type=email|ltr text box|type=\"email\""],
    keyboard: [KB + " Arrow keys move inside the radio group.", FOCUS],
    screenReader: SR, motion: MOTION_STILL,
    sample: (s) => <MarketingQuoteForm onSubmit={noop}
      title={s.forms.quote.title}
      submitLabel={s.forms.quote.submit} labels={s.forms.quote.labels}
      services={s.forms.quote.services} budgets={s.forms.quote.budgets} /> },
  { id: "whatsapp-card", name: "MarketingWhatsAppCard", family: "forms",
    summary: "A card that opens a chat with the first message ready.",
    props: ["title*|string|Heading.", "body*|string|One line of support.",
      "number*|string|International number; digits kept.",
      "display*|string|The number as shown.",
      "message*|string|The message put in the chat box.",
      "cta*|string|Text of the button."],
    parts: ["Region|section|region named by its heading|aria-labelledby=",
      "Number|p|shown left to right in Arabic too|dir=\"ltr\"",
      "Link|a|link to wa.me|href=\"https://wa.me/"],
    keyboard: ["Tab reaches the button; Enter opens the chat. Nothing "
      + "is sent until the visitor presses send there.", TARGETS],
    screenReader: ["The number is read as digits, in order."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingWhatsAppCard {...s.forms.wa} /> },
];
