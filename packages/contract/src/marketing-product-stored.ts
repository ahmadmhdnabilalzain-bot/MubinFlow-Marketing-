// A document as the Store keeps it: the envelope, and the body checked
// by the schema of its artifact.
import { z } from "zod";
import { MarketingEnvelope } from "./marketing-envelope";
import { marketingSchemaFor } from "./marketing-registry";
import { MarketingPeriod, MarketingWeek } from "./marketing-fields";
import { MARKETING_LIFECYCLE } from "./marketing-lifecycle";
import { MarketingClientId, MarketingSigner }
  from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";
import { marketingCopyByLanguage }
  from "./marketing-website-copy-languages";

type Path = (string | number)[];

const KEY = /^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/;
const TRIGGERED = ["on-event", "per-campaign"];

const cadenceOf = (artifact: string): string | undefined =>
  (MARKETING_LIFECYCLE as Record<string, { cadence: string }>)[artifact]
    ?.cadence;

/** What a document is a version of: its artifact, its period and its
 * key. Two pieces of one calendar differ by key. */
export type MarketingDocumentIdentity = {
  artifact: string; period?: string | undefined; key?: string | undefined;
};

type Identified = {
  jobNumber?: string | undefined;
  envelope: { artifact: string; version: number };
  period?: string | undefined; key?: string | undefined;
};

/** The identity of a document: artifact, period, key. */
export function marketingDocumentIdentity(d: Identified):
MarketingDocumentIdentity {
  return { artifact: d.envelope.artifact, period: d.period, key: d.key };
}

/** The key a document is stored under: its identity plus its version,
 * as `artifact/period/key/vN` with `-` for what is absent. The Store
 * keys documents by it, under the client. */
export function marketingDocumentStorageKey(d: Identified): string {
  const i = marketingDocumentIdentity(d);
  return [...(d.jobNumber ? [`j:${d.jobNumber}`] : []), i.artifact,
    i.period ?? "-", i.key ?? "-",
    `v${d.envelope.version}`].join("/");
}

/** A stored document. Key: the client and `marketingDocumentStorageKey`
 * (artifact, period, key and version). `period` is required unless the
 * artifact's cadence is `once`; `key` is the ISO week of a weekly
 * document, the slot, campaign or event id of a triggered one, and
 * absent for a periodic one; `major` is for a strategy only. */
function checkIdentity(d: {
  envelope: { artifact: string }; period?: string | undefined;
  key?: string | undefined; major?: boolean | undefined;
}, fail: (path: Path, message: string) => void) {
  const cadence = cadenceOf(d.envelope.artifact);
  if (d.major !== undefined && d.envelope.artifact !== "marketing-strategy") {
    fail(["major"], "only a strategy is major or not");
  }
  if (cadence === undefined) return;
  if (cadence === "once") {
    if (d.period !== undefined) fail(["period"], "a once document has none");
  } else if (d.period === undefined) {
    fail(["period"], `a ${cadence} document has a period`);
  }
  const wanted = cadence === "weekly" || TRIGGERED.includes(cadence);
  if (wanted && d.key === undefined) {
    fail(["key"], `a ${cadence} document has a key`);
  }
  if (!wanted && d.key !== undefined) {
    fail(["key"], `a ${cadence} document has no key`);
  }
  if (cadence === "weekly" && d.key !== undefined
    && !MarketingWeek.safeParse(d.key).success) {
    fail(["key"], "the key of a weekly document is its ISO week");
  }
}

export const MarketingStoredDocument = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber.optional(),
  envelope: MarketingEnvelope,
  period: MarketingPeriod.optional(),
  key: z.string().regex(KEY).optional(),
  major: z.boolean().optional(),
  body: z.record(z.string(), z.unknown()),
  /** The client's yes to a release held by an open talk: kept, never
   * asked twice, and released by the next clock step once confirmed. */
  releaseAsked: z.strictObject({ signer: MarketingSigner,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).optional(),
}).superRefine((d, ctx) => {
  const fail = (path: Path, message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  checkIdentity(d, fail);
  if (d.envelope.client !== d.client) {
    fail(["envelope", "client"], "the envelope is for this client");
  }
  const schema = marketingSchemaFor(d.envelope.artifact);
  if (!schema) {
    fail(["envelope", "artifact"], "no schema exists yet for it");
    return;
  }
  // an old website copy is checked as read; the record stays as filed
  const body = d.envelope.artifact === "website-copy"
    ? marketingCopyByLanguage(d.body) : d.body;
  const r = schema.safeParse({ envelope: d.envelope, body });
  if (r.success) return;
  for (const i of r.error.issues) {
    fail(i.path.map((p) => typeof p === "symbol" ? String(p) : p),
      i.message);
  }
});
export type MarketingStoredDocument = z.infer<typeof MarketingStoredDocument>;
