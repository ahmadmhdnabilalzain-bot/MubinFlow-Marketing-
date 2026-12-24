// The place a client takes each of their own steps, offered only when
// that page would accept it now. A step we do, or one nothing can take
// yet, has none.
export type StepFacts = { client: string; job: string | null;
  order?: string | undefined;
  /** The checkout would take a payment for this order now. */
  payable: boolean;
  /** The brief waits for the client's approval on its page. */
  briefReady: boolean;
  /** The service's chat, when the brief is still being written. */
  chat?: string | undefined;
  conceptsShown: boolean; motionOpen: boolean; approveReady: boolean;
  socialShown: boolean;
  /** The ads order's plan, and what waits on its preview. */
  ads: { plan: string; creativesDue: boolean; moneyDue: boolean } | null;
  /** The logo order's own step, when the client is asked. */
  logo?: "pick" | "review" | undefined };

type To = (f: StepFacts) => string | null;

const checkout: To = (f) => !f.payable ? null : f.order
  ? `/checkout/${f.client}?order=${f.order}` : `/checkout/${f.client}`;
const job = (ok: (f: StepFacts) => boolean): To => (f) =>
  f.job && ok(f) ? `/client/job/${f.job}` : null;
const brief: To = (f) => f.briefReady ? "/client/brief"
  : f.chat ?? "/client/chat";
const ads = (due: (a: NonNullable<StepFacts["ads"]>) => boolean): To =>
  (f) => f.ads && f.order && due(f.ads)
    ? `/ads-preview/${encodeURIComponent(f.order)}/`
      + encodeURIComponent(f.ads.plan) : null;
const logo = (step: "pick" | "review"): To => (f) =>
  f.order && f.logo === step ? `/client/logo/${f.order}` : null;

const STEPS: Record<string, To> = {
  "brief-confirm": brief, payment: checkout,
  pick: (f) => f.job && f.conceptsShown
    ? `/client/job/${f.job}/concepts` : null,
  "website-motion-choice": job((f) => f.motionOpen),
  "website-film-script": job(() => true),
  approve: job((f) => f.approveReady), hosting: job(() => true),
  "social-brief": brief, "social-payment": checkout,
  "social-approve": (f) => f.order && f.socialShown
    ? `/client/month/${f.order}` : null,
  "logo-brief": brief, "logo-payment": checkout,
  "logo-pick": logo("pick"), "logo-accept": logo("review"),
  "ads-payment": checkout, "ads-link": () => "/client/setup",
  "ads-creatives": ads((a) => a.creativesDue),
  "ads-money": ads((a) => a.moneyDue),
};

/** Where the client can take this step now, or null. */
export const stepOffer = (step: string, f: StepFacts): string | null =>
  STEPS[step]?.(f) ?? null;

/** The steps that are the client's own, offered or not. */
export const isClientStep = (step: string) => step in STEPS
  || step === "launch";

/** Whether the step is paid at the checkout. */
export const isPayStep = (step: string) => step === "payment"
  || step.endsWith("-payment");
