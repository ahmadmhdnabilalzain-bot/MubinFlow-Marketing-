// A document as the Store keeps it: the envelope, and the body checked
// by the schema of its artifact.
import { z } from "zod";
import { MarketingEnvelope } from "./marketing-envelope";
import { marketingSchemaFor } from "./marketing-registry";
import { MarketingClientId } from "./marketing-product-ids";

type Path = (string | number)[];

/** A stored document. Key: the client, the artifact id and the version
 * (all three are in the envelope). */
export const MarketingStoredDocument = z.strictObject({
  client: MarketingClientId,
  envelope: MarketingEnvelope,
  body: z.record(z.string(), z.unknown()),
}).superRefine((d, ctx) => {
  const fail = (path: Path, message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  if (d.envelope.client !== d.client) {
    fail(["envelope", "client"], "the envelope is for this client");
  }
  const schema = marketingSchemaFor(d.envelope.artifact);
  if (!schema) {
    fail(["envelope", "artifact"], "no schema exists yet for it");
    return;
  }
  const r = schema.safeParse({ envelope: d.envelope, body: d.body });
  if (r.success) return;
  for (const i of r.error.issues) {
    fail(i.path.map((p) => typeof p === "symbol" ? String(p) : p),
      i.message);
  }
});
export type MarketingStoredDocument = z.infer<typeof MarketingStoredDocument>;
