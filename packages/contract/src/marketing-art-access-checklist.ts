import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingOwner,
  MarketingPerson,
  marketingKnown,
  marketingKnownAsked as KA,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Rules = marketingSection({
  grantsAccess: KA(z.strictObject({
    name: text(1, 80),
    role: text(1, 120),
    backup: MarketingPerson,
  })),
  assetOwner: KA(text(1, 200)),
  multiFactor: marketingKnown(z.boolean()),
  accessDueBy: IsoDate,
});

const AccessStatus = z.strictObject({
  state: z.enum(["not-asked", "asked", "granted", "blocked"]),
  date: IsoDate.optional(),
}).superRefine((s, ctx) => {
  const dated = s.state === "asked" || s.state === "granted";
  if (dated && s.date === undefined) {
    ctx.addIssue({ code: "custom", path: ["date"],
      message: `status ${s.state} needs its date` });
  }
  if (!dated && s.date !== undefined) {
    ctx.addIssue({ code: "custom", path: ["date"],
      message: `status ${s.state} has no date` });
  }
});

const PlatformBlock = z.strictObject({
  platformAndAsset: text(1, 200),
  owner: KA(text(1, 120)),
  method: z.enum([
    "partner-share", "manager-link", "user-invite",
    "delegated-owner", "collaborator-request",
  ]),
  level: text(1, 400),
  identifier: marketingKnown(text(1, 200)),
  status: AccessStatus,
  verifiedBy: text(1, 300),
});

const Asset = z.strictObject({
  asset: text(1, 120),
  status: text(1, 200),
  format: marketingKnown(text(1, 120)),
  qualityNote: marketingKnown(text(1, 300)),
  owner: MarketingOwner,
  suppliedBy: marketingKnown(IsoDate),
});

const Missing = z.strictObject({
  item: text(1, 300),
  createdBy: MarketingOwner,
  ownedBy: text(1, 120),
  by: IsoDate,
});

const Exception = z.strictObject({
  date: IsoDate,
  record: marketingProse(600),
});

/** The body of an access checklist, one key per template section. */
export const MarketingAccessChecklistBody = z.strictObject({
  rulesForThisClient: Rules,
  platformAccess: marketingTable(PlatformBlock, { min: 1 }),
  assets: marketingTable(Asset),
  notAvailable: marketingTable(Missing),
  exceptions: marketingTable(Exception),
  offboarding: marketingProse(900),
});
export type MarketingAccessChecklistBody =
  z.infer<typeof MarketingAccessChecklistBody>;

/** The whole access checklist: frame and body. */
export const MarketingAccessChecklist =
  marketingArtifact("access-checklist", MarketingAccessChecklistBody);
export type MarketingAccessChecklist =
  z.infer<typeof MarketingAccessChecklist>;

/** Template heading -> body key. */
export const MARKETING_ACCESS_CHECKLIST_SECTIONS = {
  "Rules for this client": "rulesForThisClient",
  "Platform access": "platformAccess",
  "Assets": "assets",
  "Not available": "notAvailable",
  "Exceptions": "exceptions",
  "Offboarding": "offboarding",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ACCESS_CHECKLIST_HEADER = [] as const;
