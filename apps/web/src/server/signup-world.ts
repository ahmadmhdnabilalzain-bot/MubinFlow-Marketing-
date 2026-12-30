// The sign-up service of the application, over the host: its records
// are the Store's, its owner's session is the host's, its payment
// provider is Stripe when both secrets are stored and the scripted
// one otherwise, and the page says which. The e-mail proof is still
// the scripted one (nothing is sent). Loaded by file address, like
// host-file.ts, so the bundler never reads the workspace packages.
import { loadServer } from "./load";
import path from "node:path";
import {
  buildPdf, closePayPage, createFlow, ensureInvoice, fromFils, handleCallback,
  invoiceRows, loadTexts, marketingPriceOf, marketingPriceShown, maySpendOn,
  priceKeyOf, scriptedPay, scriptedProof, SOCIAL_CONTENT_SERVICE,
  showAed, storeBook, storeListMissing, storeTiers,
  studyProgress,
  tierLinesFrom, uaeDay, type Supplier, type Tiers,
} from "@payroll/marketing-signup";
import { choosePay, livePayOnly } from "@payroll/marketing-pay-stripe";
import { supplierOf } from "./issuer";
import { paymentsOn } from "./flags";
import { paySecret } from "./pay-secret";
import { priceTable } from "./price-table";
import type { HostKit } from "./kit";

/** Demonstration tiers, in the shape of the recommendation's tier
 * rows. They stand in only when MARKETING_SIGNUP_DEMO_TIERS=1 and a
 * client has no recommendation yet; a real recommendation wins. */
const row = (platform: string, presents: string, kind: string,
  perWeek: number, priceEach: string, lengthSeconds?: number) =>
  ({ platform, presents, kind, perWeek, priceEach,
    ...(lengthSeconds ? { lengthSeconds } : {}) });
const SEARCH = { service: "search", workId: "search-month",
  name: "SEO, GEO and related services", priceForPeriod: "137.72" };
const DEMO: unknown[] = [
  { tier: "lean", boostingForPeriod: "0.00",
    plan: [row("instagram", "picture-post", "image", 2, "8.03")],
    services: [] },
  { tier: "standard", boostingForPeriod: "400.00",
    plan: [row("instagram", "picture-post", "image", 3, "8.03"),
      row("instagram", "reel", "short-video", 2, "75.47", 15)],
    services: [SEARCH] },
  { tier: "ambitious", boostingForPeriod: "900.00",
    plan: [row("instagram", "picture-post", "image", 4, "8.03"),
      row("instagram", "reel", "short-video", 3, "75.47", 15),
      row("tiktok", "creator-film", "short-video", 1, "210.00", 30)],
    services: [SEARCH] },
];
const demoLines = () => DEMO.flatMap((t) => tierLinesFrom(t) ?? []);

function tiersOf(k: HostKit, now: () => Date): Tiers {
  const real = storeTiers(k.ports.store, now);
  if (process.env.MARKETING_SIGNUP_DEMO_TIERS !== "1") return real;
  return { prices: real.prices, async of(client) {
    const own = await real.of(client);
    return own.length > 0 ? own : demoLines();
  } };
}

/** Where the payment secrets are: the production host's vault by the
 * names its configuration gives (and only when Stripe is switched
 * on), otherwise the variables a development run names. */
function payRefs(k: HostKit, env: NodeJS.ProcessEnv) {
  const p = k.prod;
  if (!p) return { holder: env.MARKETING_PAY_HOLDER ?? "",
    keyRef: env.MARKETING_STRIPE_KEY_REF,
    webhookRef: env.MARKETING_STRIPE_WEBHOOK_REF };
  const s = p.config.vendors.stripe;
  return { holder: p.config.holder,
    keyRef: s.on ? p.vault.ref(s.keySecret) : undefined,
    webhookRef: s.on ? p.vault.ref(s.webhookSecret) : undefined };
}

type Holds = typeof import(
  "../../../../packages/host-prod/src/checkout-holds");

const noMail = async (): Promise<never> => {
  throw new Error("no e-mail provider is wired");
};

/** The scripted e-mail proof; in production, where it must not stand in,
 * one that sends nothing and refuses. */
function mailProof(env: NodeJS.ProcessEnv) {
  const scripted = scriptedProof(() => Date.now());
  return env.NODE_ENV === "production" && env.MARKETING_SIGNUP !== "scripted"
    ? { ...scripted, port: { start: noMail, check: noMail } } : scripted;
}

async function open(k: HostKit) {
  const env = process.env;
  const proof = mailProof(env);
  const scripted = scriptedPay(paySecret(env));
  // in production Stripe takes the money or nobody does
  const chosen = livePayOnly(await choosePay({ secrets: k.ports.secrets,
    adapter: k.capabilities.adapter, ...payRefs(k, env) },
  scripted.port), env);
  const SUPPLIER = supplierOf(env);
  const book = storeBook(k.ports.store, k.capabilities.billing);
  const texts = loadTexts(path.join(process.cwd(), "..", "..",
    "packages", "signup", "texts"));
  const now = () => new Date();
  // the owner's price table: a 0 is not set yet (LEDGER 4qq, 5ca)
  const prices = priceTable();
  // the holds and the carry-forward are the host's own (5bf, 4un)
  const hooks = await loadServer<Holds>(
    "../../../../packages/host-prod/src/checkout-holds.ts");
  const holds = hooks.checkoutHolds(k.ports.store, k.prod);
  const flow = createFlow({ book, proof: proof.port, pay: chosen.port,
    supplier: SUPPLIER, texts, now,
    tiers: tiersOf(k, now), prices,
    listMissing: storeListMissing(k.ports.store),
    paymentsOn: () => paymentsOn(),
    ...holds });
  // LEDGER 4rp: a verified payment puts a unit that starts the order
  // at once (the host's queue), so the concept run waits for no tick
  const onPaid = async (order: { client: string; id: string;
    service?: string | undefined }) => {
    if (order.service === undefined || !k.prod) return;
    await k.prod.queue.enqueue({ client: order.client,
      kind: "website-order-start", key: `order:${order.id}`,
      payload: { order: order.id } });
  };
  /** The month's price of a content package in fils, from the one
   * table (LEDGER 4vf); null for anything but package 1 or 2. */
  const socialPrice = (pkg: number | undefined) => {
    const key = priceKeyOf({ service: SOCIAL_CONTENT_SERVICE,
      ...(pkg === undefined ? {} : { package: pkg }) });
    return key === null ? null : marketingPriceOf(prices, key);
  };
  return { flow, book, proof, texts, now, showAed, fromFils,
    socialPrice, stampPackage: flow.stampPackage,
    shows: (o: Parameters<typeof marketingPriceShown>[1]) =>
      marketingPriceShown(prices, o),
    /** Which provider takes the payment: said on the page. */
    provider: chosen.name, pending: scripted.pending,
    closePage: (client: string, id: string) =>
      closePayPage({ book, pay: chosen.port }, client, id),
    callPending: scripted.call,
    /** May this client's spending work start today: its period of the
     * day (its plan, budget or order) must be paid. */
    spend: (client: string) => maySpendOn(book, k.ports.store, client,
      uaeDay(now())),
    progress: (client: string) => studyProgress(k.ports.store, client),
    /** The provider's call-back, verified and acted on once. */
    callback: (body: string, sig: string) => handleCallback({ book,
      pay: chosen.port, supplier: SUPPLIER, now, onPaid,
<<<<<<< HEAD
      owed: flow.owed, onHeld: holds.onHeld }, body, sig),
||||||| merged common ancestors
      pay: chosen.port, supplier: SUPPLIER, now, onPaid }, body, sig),
=======
      onThirdFailure: hooks.cardFailedOf(k.prod) }, body, sig),
>>>>>>> origin/claude/w-fourth-join
    /** An invoice as a PDF: asked of the book, never from the URL. */
    async pdf(client: string, number: string) {
      const v = await book.invoice(client, number);
      return v ? buildPdf(invoiceRows(v)) : null;
    },
    /** An order the operator marks paid. */
    ensureInvoice: async (client: string, id: string) => {
      const o = await book.order(client, id);
      return o ? ensureInvoice({ book, supplier: SUPPLIER, order: o,
        at: now().toISOString() }) : null;
    } };
}

export type SignupWorld = Awaited<ReturnType<typeof open>>;
export function world(k: HostKit): Promise<SignupWorld> {
  const g = globalThis as unknown as { __signup?: Promise<SignupWorld> };
  return (g.__signup ??= open(k));
}
