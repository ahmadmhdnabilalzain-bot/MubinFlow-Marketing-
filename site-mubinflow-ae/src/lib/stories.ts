/**
 * The real screens behind each product story, in the order of that
 * product's steps (`story.<id>.steps` in the dictionaries). The words
 * live in the dictionaries; the product names live in sectors.ts.
 */
import type { SectorId } from "./sectors";

export interface Shot {
  src: string;
  width: number;
  height: number;
}

export const STORY_SHOTS: Partial<Record<SectorId, readonly Shot[]>> = {
  marketing: [
    { src: "/products/marketing-setup.webp", width: 780, height: 585 },
    { src: "/products/marketing-questions.webp", width: 780, height: 585 },
    { src: "/products/marketing-work.webp", width: 780, height: 520 },
  ],
  insurance: [
    { src: "/products/insurance-renewals-full.webp", width: 900, height: 550 },
    { src: "/products/insurance-quotes.webp", width: 900, height: 513 },
    { src: "/products/insurance-premiums.webp", width: 900, height: 354 },
  ],
};
