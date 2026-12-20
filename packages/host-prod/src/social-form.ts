// The social content order's own form and briefing record (LEDGER 4uk,
// 4ul, 4um, 4uo), read through one small adapter so the record can
// change without the ports changing. Written by the order's front (not
// by this unit); read here for the size of the package and what the
// makers are told. The service schedules and publishes; it does not
// reply to comments or DMs (that is the ads service), and every piece
// is also shared as a story.
import type { ServiceRecords } from "@payroll/marketing-worker-service";

export const FORM_COLLECTION = "social-form";

export type SocialForm = {
  /** Platforms the client ticked, with their handles. */
  platforms: { platform: string; handle: string }[];
  /** The preset goal the client chose. */
  goal: string;
  /** 1 = four pieces a week, 2 = seven (4uk). */
  package: 1 | 2;
  /** What the open briefing conversation collected. */
  answers: {
    /** The client's own photos and material, by name. */
    material?: string[];
    music?: "none" | "no-lyrics" | "calm" | { other: string };
    voiceover?: { voice: "male" | "female"; language: string;
      /** Whatever dialect the client names, for Arabic. */
      dialect?: string };
    notes?: string };
};

const PER_WEEK = { 1: 4, 2: 7 } as const;

/** The form of an order, or undefined while the front has not filed
 * one. */
export async function readSocialForm(r: ServiceRecords, client: string,
  order: string): Promise<SocialForm | undefined> {
  return r.get<SocialForm>(FORM_COLLECTION, `${client}/${order}`);
}

/** The pieces of a period for a package: its pieces a week times the
 * days over seven, floored, and at least one. */
export const piecesForPackage = (pkg: 1 | 2, days: number) =>
  Math.max(1, Math.floor((PER_WEEK[pkg] * days) / 7));
