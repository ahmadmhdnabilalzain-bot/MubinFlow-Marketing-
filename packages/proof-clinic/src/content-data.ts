import type { Bi } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-clinic-content-data.json";
const arIn = marketingArabicIn("proof-clinic-content-data", arGroup);

export interface Service {
  id: string;
  name: Bi;
  blurb: Bi;
  minutes: number;
  from: number;
}

export const SERVICES: Service[] = [
  { id: "checkup", minutes: 45, from: 250,
    name: { en: "Check-up and clean", ar: arIn("k001", "Check-up and clean") },
    blurb: {
      en: "A full look, a scale and polish, and a plain plan.",
      ar: arIn("k002", "A full look, a scale and polish, and a plain plan."),
    } },
  { id: "whitening", minutes: 60, from: 900,
    name: { en: "Whitening", ar: arIn("k003", "Whitening") },
    blurb: {
      en: "Up to six shades lighter in one visit, gentle on gums.",
      ar:
        arIn("k004", "Up to six shades lighter in one visit, gentle on gums."),
    } },
  { id: "aligners", minutes: 40, from: 6500,
    name: { en: "Clear aligners", ar: arIn("k005", "Clear aligners") },
    blurb: {
      en: "A digital scan, a preview of the finish, no wires.",
      ar: arIn("k006", "A digital scan, a preview of the finish, no wires."),
    } },
  { id: "implants", minutes: 90, from: 4800,
    name: { en: "Implants", ar: arIn("k007", "Implants") },
    blurb: {
      en: "One tooth or several, planned from a 3D scan.",
      ar: arIn("k008", "One tooth or several, planned from a 3D scan."),
    } },
  { id: "veneers", minutes: 75, from: 1800,
    name: { en: "Veneers", ar: arIn("k009", "Veneers") },
    blurb: {
      en: "Thin, natural shells to even out shape and shade.",
      ar: arIn("k010", "Thin, natural shells to even out shape and shade."),
    } },
  { id: "kids", minutes: 30, from: 200,
    name: { en: "Children's dentistry", ar:
      arIn("k011", "Children's dentistry") },
    blurb: {
      en: "Short, friendly visits for ages two and up.",
      ar: arIn("k012", "Short, friendly visits for ages two and up."),
    } },
  { id: "rootcanal", minutes: 90, from: 1200,
    name: { en: "Root canal", ar: arIn("k013", "Root canal") },
    blurb: {
      en: "Pain relief first, then a careful, single-visit repair.",
      ar:
        arIn("k014", "Pain relief first, then a careful, single-visit repair."),
    } },
  { id: "urgent", minutes: 30, from: 300,
    name: { en: "Same-day pain visit", ar:
      arIn("k015", "Same-day pain visit") },
    blurb: {
      en: "Call before noon and we see you the same day.",
      ar: arIn("k016", "Call before noon and we see you the same day."),
    } },
];

export interface Doctor {
  id: string;
  name: Bi;
  role: Bi;
  focus: Bi;
  langs: Bi;
  hue: number;
}

export const DOCTORS: Doctor[] = [
  { id: "layla", hue: 172,
    name: { en: "Dr Layla Haddad", ar: arIn("k017", "Dr Layla Haddad") },
    role: { en: "Clinical lead", ar: arIn("k018", "Clinical lead") },
    focus: {
      en: "Implants and complex repairs.",
      ar: arIn("k019", "Implants and complex repairs."),
    },
    langs: { en: "Arabic, English", ar: arIn("k020", "Arabic, English") } },
  { id: "omar", hue: 28,
    name: { en: "Dr Omar Rahimi", ar: arIn("k021", "Dr Omar Rahimi") },
    role: { en: "Orthodontist", ar: arIn("k022", "Orthodontist") },
    focus: {
      en: "Clear aligners for teens and adults.",
      ar: arIn("k023", "Clear aligners for teens and adults."),
    },
    langs: { en: "English, Persian, Arabic",
      ar: arIn("k024", "English, Persian, Arabic") } },
  { id: "mei", hue: 340,
    name: { en: "Dr Mei Tanaka", ar: arIn("k025", "Dr Mei Tanaka") },
    role: { en: "Cosmetic dentist", ar: arIn("k026", "Cosmetic dentist") },
    focus: {
      en: "Whitening and veneers, shade by shade.",
      ar: arIn("k027", "Whitening and veneers, shade by shade."),
    },
    langs: { en: "English, Japanese",
      ar: arIn("k028", "English, Japanese") } },
  { id: "samir", hue: 212,
    name: { en: "Dr Samir Nasser", ar: arIn("k029", "Dr Samir Nasser") },
    role: { en: "Family dentist", ar: arIn("k030", "Family dentist") },
    focus: {
      en: "Children, check-ups and nervous first visits.",
      ar: arIn("k031", "Children, check-ups and nervous first visits."),
    },
    langs: { en: "Arabic, English, French",
      ar: arIn("k032", "Arabic, English, French") } },
];
