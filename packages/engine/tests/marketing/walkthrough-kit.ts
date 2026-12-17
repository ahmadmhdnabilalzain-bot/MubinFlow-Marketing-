import {
  MARKETING_ARTIFACTS,
  MARKETING_LIFECYCLE,
  MARKETING_ORDER,
  MARKETING_STAGES,
  MARKETING_SUPPORT_STAGES,
  MARKETING_TOOLS,
  marketingSchemaFor,
  MarketingServiceId,
} from "@payroll/contract";
import type {
  MarketingAgentId,
  MarketingArtifactId,
  MarketingEnvelope,
} from "@payroll/contract";
import { marketingCatalogueEntry, marketingLifecycleRow }
  from "../../src/marketing/common";
import { MARKETING_CONDITIONS } from "../../src/marketing/conditions";
import type { MarketingHaveDoc } from "../../src/marketing/lifecycle";
import { loadFixture } from "../../../contract/tests/marketing-fixture";

export type Doc = { envelope: MarketingEnvelope; body: Record<string, any> };
export type Id = MarketingArtifactId;

/** The one step a negative proof alters. */
export type Alter = {
  skipSignOff?: Id;
  skipClientApproval?: Id;
  dropNeed?: { artifact: Id; need: Id };
  outsiderReview?: Id;
};

/** A change to a fixture body that a scenario's level makes necessary. */
export type Adaptation = {
  artifact: Id;
  reason: string;
  apply: (body: Record<string, any>) => Record<string, any>;
};

export type Settings = {
  client: string;
  adapt?: readonly Adaptation[];
  level: 0 | 1 | 2;
  major: boolean;
  alter?: Alter;
};

/** The walk stopped: which artifact, which step, which refusal code. */
export class WalkRefusal extends Error {
  constructor(
    readonly artifact: string,
    readonly step: string,
    readonly code: string,
    message = "",
  ) {
    super(`${artifact} at ${step}: ${code} ${message}`.trim());
  }
}

export type Item = { id: Id; version: 1 | 2 };

const DAY = 86_400_000;
export const START = "2026-12-01";
export const dayOf = (n: number) =>
  new Date(Date.parse(START) + n * DAY).toISOString().slice(0, 10);

/** Every condition any lifecycle row declares: all are said to hold. */
export const CONDITIONS: string[] = [...MARKETING_CONDITIONS.keys()];

/** Every service in scope. */
export const FULL_SCOPE = MarketingServiceId.options.filter((id) =>
  id !== "agency-only");

/** The period every walk is made in. */
export const PERIOD = "2026-12-01-31d";

/** The items in the order of work, then the second versions. */
export function orderedItems(): Item[] {
  const order = MARKETING_ORDER as Record<string, readonly Id[]>;
  const stages = [...MARKETING_STAGES, ...MARKETING_SUPPORT_STAGES];
  const first = stages.flatMap((s) => order[s.id] ?? [])
    .filter((id) => MARKETING_ARTIFACTS.some((a) => a.id === id
      && a.inProduct))
    .map((id): Item => ({ id, version: 1 }));
  const second = first.filter((i) => marketingLifecycleRow(i.id)?.needsV2)
    .map((i): Item => ({ id: i.id, version: 2 }));
  return [...first, ...second];
}

/** The references the fixture lists, pointed at what the walk holds. */
function refsOf(
  fixture: Record<string, any>,
  id: Id,
  version: number,
  docs: readonly Doc[],
): { artifact: Id; version: number }[] {
  const seen = new Set<string>();
  const out: { artifact: Id; version: number }[] = [];
  for (const ref of fixture["envelope"]?.builtFrom ?? []) {
    const own = ref.artifact === id;
    const held = docs.filter((d) => d.envelope.artifact === ref.artifact)
      .map((d) => d.envelope.version);
    const v = own ? version - 1 : Math.max(0, ...held) || ref.version;
    if (v < 1 || seen.has(ref.artifact)) continue;
    seen.add(ref.artifact);
    out.push({ artifact: ref.artifact, version: v });
  }
  return out;
}

/** A fresh document: the fixture's body, a new envelope. */
export function freshDoc(
  id: Id, version: number, date: string, client: string,
  docs: readonly Doc[], adapt: readonly Adaptation[] = [],
): Doc {
  const entry = marketingCatalogueEntry(id);
  if (!entry) throw new WalkRefusal(id, "create", "unknown-artifact");
  const fixture = loadFixture(id);
  return {
    envelope: {
      artifact: id, client, version, date, author: entry.producer,
      status: "draft", builtFrom: refsOf(fixture, id, version, docs),
      reviews: [], openItems: [], handOff: [],
    },
    body: adapt.filter((a) => a.artifact === id)
      .reduce((b, a) => a.apply(b), fixture["body"]),
  };
}

/** The whole document must parse by the registry's schema. */
export function assertParses(doc: Doc, step: string): void {
  const id = doc.envelope.artifact;
  const schema = marketingSchemaFor(id);
  const r = schema?.safeParse(doc);
  if (!r || !r.success) {
    const issue = r?.error?.issues[0];
    const where = issue ? issue.path.join(".") : "";
    throw new WalkRefusal(id, `${step}: parse`, "schema",
      `${where}: ${issue?.message ?? "no schema"}`);
  }
}

/** The submit tool must accept the document as it stands. */
export function assertSubmit(doc: Doc, as: "draft" | "for-review"): void {
  const r = MARKETING_TOOLS.artifact_submit.input.safeParse({
    document: doc, as,
  });
  if (!r.success) {
    const i = r.error.issues[0];
    throw new WalkRefusal(doc.envelope.artifact, "submit-tool", "schema",
      `${i?.path.join(".")}: ${i?.message}`);
  }
}

/** What exists, in the shape the gates and the next steps read. */
export function haveOf(docs: readonly Doc[]): MarketingHaveDoc[] {
  return docs.map((d) => ({
    artifact: d.envelope.artifact,
    version: d.envelope.version,
    status: d.envelope.status,
    clientApproved: d.envelope.clientApproval !== undefined,
    period: PERIOD,
    reviewedBy: d.envelope.reviews.map((r) => r.by),
    approved: d.envelope.approval !== undefined,
  }));
}

/** An agent that is in the roster but reviews nothing of this artifact. */
export function outsiderOf(id: Id): MarketingAgentId {
  const e = marketingCatalogueEntry(id);
  const rev: readonly string[] = e?.reviewers ?? [];
  const all = MARKETING_ARTIFACTS.map((a) => a.producer);
  return all.find((a) => !rev.includes(a)) as MarketingAgentId;
}
