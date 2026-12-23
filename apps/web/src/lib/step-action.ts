// The place a client takes each of their own steps. A step we do has
// none, so only the client's step carries an action.
export type StepPlaces = { client: string; job: string | null;
  order?: string | undefined };

type To = (p: StepPlaces) => string | null;

const fixed = (href: string): To => () => href;
const checkout: To = (p) => p.order
  ? `/checkout/${p.client}?order=${p.order}` : `/checkout/${p.client}`;
const job: To = (p) => p.job ? `/client/job/${p.job}` : null;

const STEPS: Record<string, To> = {
  "brief-confirm": fixed("/client/brief"), payment: checkout,
  pick: (p) => p.job ? `/client/job/${p.job}/concepts` : null,
  "website-motion-choice": job, approve: job, hosting: job,
  launch: job,
  "social-brief": fixed("/client/brief"), "social-payment": checkout,
  "social-approve": (p) => p.order ? `/client/month/${p.order}` : null,
  "logo-brief": fixed("/client/brief"), "logo-payment": checkout,
  "logo-pick": fixed("/client/messages"),
  "logo-accept": fixed("/client/messages"),
  "ads-payment": checkout, "ads-link": fixed("/client/setup"),
  "ads-creatives": fixed("/client/waiting"),
  "ads-money": fixed("/client/waiting"),
};

/** Where the client takes this step, or null when it is ours. */
export const stepAction = (step: string, p: StepPlaces): string | null =>
  STEPS[step]?.(p) ?? null;

/** Whether the step is paid at the checkout. */
export const isPayStep = (step: string) => step === "payment"
  || step.endsWith("-payment");
