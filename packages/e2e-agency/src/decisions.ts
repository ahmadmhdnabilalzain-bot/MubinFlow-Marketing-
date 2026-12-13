// The invented client's decisions file, as the pilot reads it: its
// profile and choices are its own, with nothing taken from a sample.
import { marketingFixture } from "@payroll/marketing/marketing";
import type { Decisions } from "@payroll/marketing-pilot";
import { CLIENT, NAME_AR, NAME_EN, PEOPLE, PERIOD } from "./client";

/** The name the profile and the intake can hold: they refuse 127.0.0.1. */
const SITE = "https://nuqta.example/";

export type DecisionList = Decisions["decisions"];

export function decisionsOf(decisions: DecisionList = [],
  more: Partial<Decisions> = {}): Decisions {
  const { client: _c, period: _p, ...budget } = marketingFixture(
    "period-budget") as Record<string, unknown>;
  return { client: CLIENT, period: PERIOD, people: PEOPLE,
    platforms: ["instagram"],
    intake: { by: "owner", at: "2026-12-06T08:00:00+04:00",
      website: SITE,
      socialLinks: [{ platform: "instagram",
        url: "https://instagram.example/nuqta" }],
      notes: "A small speciality roaster in Dubai. Made up for this "
        + "test." },
    choices: {
      profile: { names: { en: NAME_EN, ar: NAME_AR },
        sector: "Food and beverage",
        regulated: { verdict: "not-regulated", value: false,
          source: "licence-activity", tableVersion: 1, sectors: [],
          decidedAt: "2026-12-06T09:00:00Z" },
        languages: ["en", "ar"], considerArabic: true,
        links: [{ kind: "website", url: SITE }], cameBy: "proposal",
        sample: true },
      contentChoice: { mode: "boxes",
        kinds: ["short-video", "carousel", "image"] },
      periodBudget: budget,
      settings: { arabicCheck: true } },
    decisions, ...more } as Decisions;
}
