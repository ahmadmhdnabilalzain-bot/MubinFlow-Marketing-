import { marketingClientLine } from "@payroll/contract";
import type { City, CityId } from "./types";

const name = (id: string) => marketingClientLine(`cities.${id}`).ar;

type Emirate = City & { id: CityId };

const D = (en: string, source: string) => ({ en, source });
const NF = "not found";

export const CITIES: Emirate[] = [
  { id: "abu-dhabi", en: "Abu Dhabi", ar: name("abu-dhabi"), authority: "ADDED",
    districts: [
      D("Abu Dhabi Global Market (Al Maryah Island)", "own authority; " +
        "playbooks (real estate flags)"),
      D("Yas Island", NF), D("Saadiyat Island", NF) ] },
  { id: "al-ain", en: "Al Ain", ar: name("al-ain"), authority: "ADDED",
    districts: [] },
  { id: "dubai", en: "Dubai", ar: name("dubai"), authority: "DET",
    districts: [
      D("Dubai International Financial Centre", "own authority; " +
        "playbooks (financial services)"),
      D("Dubai Marina", NF), D("Downtown Dubai", NF),
      D("Jumeirah", NF), D("Business Bay", NF) ] },
  { id: "sharjah", en: "Sharjah", ar: name("sharjah"), authority: "other",
    districts: [] },
  { id: "ajman", en: "Ajman", ar: name("ajman"), authority: "other",
    districts: [] },
  { id: "ras-al-khaimah", en: "Ras Al Khaimah", ar: name("ras-al-khaimah"),
    authority: "other", districts: [] },
  { id: "fujairah", en: "Fujairah", ar: name("fujairah"), authority: "other",
    districts: [] },
  { id: "umm-al-quwain", en: "Umm Al Quwain", ar: name("umm-al-quwain"),
    authority: "other", districts: [] },
];

export function cityById(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}

export function cityIds(): CityId[] {
  return CITIES.map((c) => c.id);
}

/** Words a licence's place text may carry, to find the city. */
export const CITY_WORDS: Record<CityId, string[]> = {
  "abu-dhabi": ["abu dhabi", "abudhabi", "أبوظبي", "ابوظبي", "mussafah",
    "khalifa city", "yas island", "saadiyat"],
  "al-ain": ["al ain", "العين"],
  dubai: ["dubai", "دبي", "deira", "bur dubai", "jumeirah", "marina",
    "business bay", "al quoz", "difc"],
  sharjah: ["sharjah", "الشارقة", "al nahda", "muwaileh"],
  ajman: ["ajman", "عجمان"],
  "ras-al-khaimah": ["ras al khaimah", "ras al-khaimah", "rak",
    "رأس الخيمة"],
  fujairah: ["fujairah", "الفجيرة", "khor fakkan", "kalba"],
  "umm-al-quwain": ["umm al quwain", "umm al-quwain", "uaq",
    "أم القيوين"],
};
