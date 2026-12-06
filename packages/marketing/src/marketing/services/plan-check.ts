// The plan screen's own check: every document the screen lists for
// this client is there, signed off, and the version shown.
import { MARKETING_SCREENS, type MarketingStoredDocument }
  from "@payroll/contract";
import {
  marketingCatalogueEntry, marketingScreenOf, marketingServiceOf,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingDocumentHash } from "./plan-shown";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

type Shown = { artifact: string; version: number }[];
type Reads = Pick<MarketingStoreOps, "get" | "list">;
const LISTED = MARKETING_SCREENS.plan.documents as
  unknown as readonly { artifact: string; when: string }[];
const LIVE = ["signed-off", "released"];

function newest(docs: MarketingStoredDocument[], artifact: string) {
  const own = docs.filter((d) => d.envelope.artifact === artifact
    && d.envelope.status !== "superseded");
  return own.reduce<MarketingStoredDocument | undefined>((a, b) =>
    !a || b.envelope.version > a.envelope.version ? b : a, undefined);
}

function required(docs: MarketingStoredDocument[], scope: string[]):
  string[] {
  return LISTED.filter((l) => {
    if (marketingCatalogueEntry(l.artifact as never)?.inProduct !== true) {
      return false;
    }
    if (l.when === "always") return true;
    if (l.when === "in-scope") {
      return scope.includes(marketingServiceOf(l.artifact as never) ?? "");
    }
    return newest(docs, l.artifact)?.envelope.status === "signed-off";
  }).map((l) => l.artifact);
}

function shownProblem(docs: MarketingStoredDocument[], x: Shown[number]) {
  if (marketingScreenOf(x.artifact as never) !== "plan") {
    return marketingActRefuse("not-on-screen",
      `${x.artifact} is not a document of the plan screen`);
  }
  const held = docs.find((d) => d.envelope.artifact === x.artifact
    && d.envelope.version === x.version);
  if (!held) return marketingActRefuse("not-found",
    `${x.artifact} version ${x.version} is not stored`);
  if (!LIVE.includes(held.envelope.status)) {
    return marketingActRefuse("document-not-ready",
      `${x.artifact} version ${x.version} is not signed off`);
  }
  const top = newest(docs, x.artifact);
  return top && top.envelope.version > x.version
    ? marketingActRefuse("newer-version",
      `${x.artifact} has a newer version than the one shown`) : null;
}

/** Whether the documents shown are the plan screen's whole list for
 * this client, each signed off and the newest version. */
export async function marketingPlanCheck(
  r: Reads, client: string, period: string, shown: Shown,
): Promise<MarketingActAnswer<{ hashes: { artifact: string;
  version: number; hash: string }[] }>> {
  const docs = await r.list(client, "document");
  const scope = await r.get(client, "scope", period);
  if (!docs.ok || !scope.ok) {
    return marketingActRefuse("facts-missing",
      "the documents or the scope cannot be read");
  }
  // the plan's own documents: those of its period, and those with none
  const all = docs.records.map((d) => d.record).filter((d) =>
    d.period === undefined || d.period === period);
  for (const x of shown) {
    const bad = shownProblem(all, x);
    if (bad) return bad;
  }
  const named = new Set(shown.map((x) => x.artifact));
  const lacking = required(all, scope.record.inScope)
    .filter((a) => !named.has(a));
  const hashes = shown.map((x) => ({ ...x, hash: marketingDocumentHash(
    all.find((d) => d.envelope.artifact === x.artifact
      && d.envelope.version === x.version)!) }));
  return lacking.length === 0 ? marketingOk({ hashes })
    : marketingActRefuse("documents-missing",
      `the plan screen also lists: ${lacking.join(", ")}`);
}
