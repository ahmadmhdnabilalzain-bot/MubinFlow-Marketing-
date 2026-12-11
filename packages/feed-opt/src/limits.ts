import type { Channel } from "./schema";

export type Limits = {
  titleMax: number;
  descriptionMax: number;
  descriptionMin: number;
};

/** Length limits as the channel specifications state them. */
export const LIMITS: Record<Channel, Limits> = {
  google: { titleMax: 150, descriptionMax: 5000, descriptionMin: 20 },
  meta: { titleMax: 200, descriptionMax: 9999, descriptionMin: 20 },
};

/** The first characters of a Google title are what shoppers see. */
export const GOOGLE_VISIBLE_TITLE = 70;
