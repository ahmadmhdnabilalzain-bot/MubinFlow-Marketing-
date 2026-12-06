// Stand-in records for the Arabic check. Each is `contract: missing`:
// the contract worker adds the real ones, and these shapes are
// written so that the swap is mechanical. Words in them are data.
import {
  Id, MarketingClientId, MarketingHash, MarketingSigner, Timestamp,
  marketingData,
} from "@payroll/contract";
import { z } from "zod";

// contract: missing (the asset will gain `hash`). The hash of the
// full file of an asset, written by whoever stores the asset.
// Key: the asset; create-only.
export const MarketingArabicFile = z.strictObject({
  client: MarketingClientId, piece: Id, asset: Id,
  hash: MarketingHash, at: Timestamp,
});
export type MarketingArabicFile = z.infer<typeof MarketingArabicFile>;

// contract: missing. The words of a piece, by part, as data; the
// latest version is the piece's texts. Key: piece and version;
// create-only.
export const MarketingPieceTexts = z.strictObject({
  client: MarketingClientId, piece: Id,
  version: z.number().int().min(1),
  caption: marketingData(200_000).optional(),
  speechScript: marketingData(200_000).optional(),
  onScreen: z.array(marketingData(200_000)).max(100), at: Timestamp,
});
export type MarketingPieceTexts = z.infer<typeof MarketingPieceTexts>;

// contract: missing. The client's confirmation of one file: they have
// looked at it, and (when the comparison was unsure) accept it. Key:
// piece and file hash; create-only.
export const MarketingArabicConfirmation = z.strictObject({
  client: MarketingClientId, piece: Id, fileHash: MarketingHash,
  by: MarketingSigner, at: Timestamp,
});
export type MarketingArabicConfirmation =
  z.infer<typeof MarketingArabicConfirmation>;

// contract: missing (added beyond the five rulings: nothing else says
// who set the lettering). Whether the renderer set the on-screen
// Arabic of an asset's file. Key: the asset; create-only.
export const MarketingArabicLettering = z.strictObject({
  client: MarketingClientId, piece: Id, asset: Id,
  setByRenderer: z.boolean(), at: Timestamp,
});
export type MarketingArabicLettering =
  z.infer<typeof MarketingArabicLettering>;
