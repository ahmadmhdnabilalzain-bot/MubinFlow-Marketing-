// Arabic stock phrasing, from skills/taste/slop-arabic.md (read
// 2026-12-10). These are our own practice, not a published list; a
// person (the Arabic editor or the Gulf reader) confirms each against
// attested usage before it binds. A phrase is matched ignoring vowel
// marks and tatweel.
import { tasteAr } from "./taste-entry";
import type { MarketingTasteEntry } from "./taste-entry";

const R = "Brochure phrase from a translated pitch; ";
const W = { weight: "weak" } as const;

export const MARKETING_TASTE_ARABIC: readonly MarketingTasteEntry[] = [
  tasteAr("ar-exceptional", "تجربة استثنائية",
    R + "it says nothing a rival could not say.",
    "Say what the thing does, with a detail."),
  tasteAr("ar-integrated", "حلول متكاملة",
    R + "it stands for no particular solution.",
    "Name the solution and who it is for."),
  tasteAr("ar-we-offer", "نقدم لكم",
    R + "an English \"providing you\" in Arabic order.",
    "Use an Arabic verb sentence with the actor and the thing."),
  tasteAr("ar-pride", "بكل فخر واعتزاز",
    "Stock honorific opening.", "Cut it."),
  tasteAr("ar-unique", "تجربة فريدة من نوعها",
    R + "uniqueness is claimed, not shown.", "Show the one detail."),
  tasteAr("ar-leading", "الرائد في مجال",
    "An unproved leadership claim; claims need proof on file.",
    "Give the figure and its date, or cut."),
  tasteAr("ar-vision", "رؤية طموحة",
    R + "it fits any brand.", "State the plan in one concrete line."),
  tasteAr("ar-outside-box", "التفكير خارج الصندوق",
    "A carried-over English idiom.",
    "Find the Arabic image for the same job, or say it plainly.", W),
  tasteAr("ar-ground-running", "الانطلاق بقوة",
    "A carried-over English idiom (\"hit the ground running\").",
    "Say what happens on the first day.", W),
  tasteAr("ar-best", "الأفضل على الإطلاق",
    "An unproved superlative.", "Give the measure, or cut."),
  tasteAr("ar-dont-miss", "لا تفوتوا الفرصة",
    "Stock urgency with no date or condition.",
    "Give the date, the condition or the number left.", W),
];
