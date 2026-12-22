import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingOwner,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Kind = z.enum(["picture", "film", "voice", "mixed"]);
const Class = z.enum(["generated", "edited", "minor", "none"]);
const Known = z.enum(["read in file", "read on page", "assumed"]);
const Mode = z.enum(["organic", "paid", "creator post"]);
const StopCase = z.enum([
  "real person", "public figure", "national symbol", "minor",
  "result shown",
]);

const Chain = marketingSection({
  hops: marketingTable(z.strictObject({
    hop: text(1, 120),
    toolAndVersion: text(1, 200),
    whatItDid: text(1, 200),
    marksAdded: text(1, 200),
    marksKept: text(1, 200),
    howKnown: Known,
  }), { min: 1 }),
});

const ClassSection = marketingSection({
  assets: marketingTable(z.strictObject({
    asset: text(1, 120),
    class: Class,
    evidence: text(1, 300),
  }), { min: 1 }),
  pieceClass: Class,
});

const StopCases = marketingSection({
  cases: marketingTable(z.strictObject({
    case: StopCase,
    answer: z.enum(["yes", "no"]),
    record: text(1, 300),
    // one answer for each of the five stop cases
  }), { min: 5 }),
});

const PlatformRows = marketingSection({
  rows: marketingTable(z.strictObject({
    platformAndPlacement: text(1, 200),
    rulePage: text(1, 200),
    readOn: IsoDate,
    action: text(1, 300),
    setBy: MarketingOwner,
  }), { min: 1 }),
});

const VisibleLabel = marketingOptionalSection({
  wording: marketingProse(400),
  ratios: marketingTable(z.strictObject({
    ratio: text(1, 40),
    position: text(1, 200),
    size: text(1, 120),
    duration: text(1, 120),
    contrast: text(1, 120),
  }), { min: 1 }),
});

const Tests = marketingSection({
  crop: marketingTable(z.strictObject({
    ratio: text(1, 40),
    result: z.enum(["pass", "fail"]),
  }), { min: 1 }),
  reEncode: z.strictObject({
    viewerQuestion: text(1, 120),
    sureness: z.number().min(0).max(1),
    result: text(1, 200),
  }),
  date: IsoDate,
});

const Watch = marketingSection({
  pages: marketingTable(z.strictObject({
    page: text(1, 200),
    nextRead: IsoDate,
  }), { min: 1 }),
  versionHistory: marketingProse(600),
});

/** The body of a disclosure record, one key per template section. */
export const MarketingDisclosureRecordBody = z.strictObject({
  piece: z.strictObject({ id: boundedText(1, 40, "id"), title: text(1, 120),
    kind: Kind }),
  coversFile: text(1, 200),
  placements: marketingTable(z.strictObject({
    platformAndPlacement: text(1, 200),
    mode: Mode,
  }), { min: 1 }),
  releasePlanned: IsoDate,
  verdict: z.enum(["clear", "hold", "stop"]),
  chain: Chain,
  class: ClassSection,
  stopCases: StopCases,
  platformRows: PlatformRows,
  visibleLabel: VisibleLabel,
  tests: Tests,
  watch: Watch,
  verdictReason: marketingProse(600),
});
export type MarketingDisclosureRecordBody =
  z.infer<typeof MarketingDisclosureRecordBody>;

/** The whole disclosure record: frame and body. */
export const MarketingDisclosureRecord =
  marketingArtifact("disclosure-record", MarketingDisclosureRecordBody);
export type MarketingDisclosureRecord =
  z.infer<typeof MarketingDisclosureRecord>;

/** Template heading -> body key (header lines are the frame). */
export const MARKETING_DISCLOSURE_RECORD_SECTIONS = {
  "1. Chain": "chain",
  "2. Class": "class",
  "3. Stop cases": "stopCases",
  "4. Platform rows": "platformRows",
  "5. Visible label": "visibleLabel",
  "6. Tests": "tests",
  "7. Watch": "watch",
  "8. Verdict": "verdictReason",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_DISCLOSURE_RECORD_HEADER = [
  "piece", "coversFile", "placements", "releasePlanned", "verdict",
] as const;
