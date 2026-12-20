import type { Bi } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

export interface Service {
  id: string;
  name: Bi;
  blurb: Bi;
  minutes: number;
  from: number;
}

export const SERVICES: Service[] = [
  { id: "checkup", minutes: 45, from: 250,
    name: { en: "Check-up and clean", ar:
      marketingArabicOr("proof-clinic-content-data.k001",
        "Check-up and clean") },
    blurb: {
      en: "A full look, a scale and polish, and a plain plan.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k002",
          "A full look, a scale and polish, and a plain plan."),
    } },
  { id: "whitening", minutes: 60, from: 900,
    name: { en: "Whitening", ar:
      marketingArabicOr("proof-clinic-content-data.k003", "Whitening") },
    blurb: {
      en: "Up to six shades lighter in one visit, gentle on gums.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k004",
          "Up to six shades lighter in one visit, gentle on gums."),
    } },
  { id: "aligners", minutes: 40, from: 6500,
    name: { en: "Clear aligners", ar:
      marketingArabicOr("proof-clinic-content-data.k005", "Clear aligners") },
    blurb: {
      en: "A digital scan, a preview of the finish, no wires.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k006",
          "A digital scan, a preview of the finish, no wires."),
    } },
  { id: "implants", minutes: 90, from: 4800,
    name: { en: "Implants", ar:
      marketingArabicOr("proof-clinic-content-data.k007", "Implants") },
    blurb: {
      en: "One tooth or several, planned from a 3D scan.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k008",
          "One tooth or several, planned from a 3D scan."),
    } },
  { id: "veneers", minutes: 75, from: 1800,
    name: { en: "Veneers", ar:
      marketingArabicOr("proof-clinic-content-data.k009", "Veneers") },
    blurb: {
      en: "Thin, natural shells to even out shape and shade.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k010",
          "Thin, natural shells to even out shape and shade."),
    } },
  { id: "kids", minutes: 30, from: 200,
    name: { en: "Children's dentistry", ar:
      marketingArabicOr("proof-clinic-content-data.k011",
        "Children's dentistry") },
    blurb: {
      en: "Short, friendly visits for ages two and up.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k012",
          "Short, friendly visits for ages two and up."),
    } },
  { id: "rootcanal", minutes: 90, from: 1200,
    name: { en: "Root canal", ar:
      marketingArabicOr("proof-clinic-content-data.k013", "Root canal") },
    blurb: {
      en: "Pain relief first, then a careful, single-visit repair.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k014",
          "Pain relief first, then a careful, single-visit repair."),
    } },
  { id: "urgent", minutes: 30, from: 300,
    name: { en: "Same-day pain visit", ar:
      marketingArabicOr("proof-clinic-content-data.k015",
        "Same-day pain visit") },
    blurb: {
      en: "Call before noon and we see you the same day.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k016",
          "Call before noon and we see you the same day."),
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
    name: { en: "Dr Layla Haddad", ar:
      marketingArabicOr("proof-clinic-content-data.k017", "Dr Layla Haddad") },
    role: { en: "Clinical lead", ar:
      marketingArabicOr("proof-clinic-content-data.k018", "Clinical lead") },
    focus: {
      en: "Implants and complex repairs.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k019",
          "Implants and complex repairs."),
    },
    langs: { en: "Arabic, English", ar: "العربية، الإنجليزية" } },
  { id: "omar", hue: 28,
    name: { en: "Dr Omar Rahimi", ar:
      marketingArabicOr("proof-clinic-content-data.k020", "Dr Omar Rahimi") },
    role: { en: "Orthodontist", ar:
      marketingArabicOr("proof-clinic-content-data.k021", "Orthodontist") },
    focus: {
      en: "Clear aligners for teens and adults.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k022",
          "Clear aligners for teens and adults."),
    },
    langs: { en: "English, Persian, Arabic",
      ar: "الإنجليزية، الفارسية، العربية" } },
  { id: "mei", hue: 340,
    name: { en: "Dr Mei Tanaka", ar:
      marketingArabicOr("proof-clinic-content-data.k023", "Dr Mei Tanaka") },
    role: { en: "Cosmetic dentist", ar:
      marketingArabicOr("proof-clinic-content-data.k024", "Cosmetic dentist") },
    focus: {
      en: "Whitening and veneers, shade by shade.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k025",
          "Whitening and veneers, shade by shade."),
    },
    langs: { en: "English, Japanese",
      ar: "الإنجليزية، اليابانية" } },
  { id: "samir", hue: 212,
    name: { en: "Dr Samir Nasser", ar:
      marketingArabicOr("proof-clinic-content-data.k026", "Dr Samir Nasser") },
    role: { en: "Family dentist", ar:
      marketingArabicOr("proof-clinic-content-data.k027", "Family dentist") },
    focus: {
      en: "Children, check-ups and nervous first visits.",
      ar:
        marketingArabicOr("proof-clinic-content-data.k028",
          "Children, check-ups and nervous first visits."),
    },
    langs: { en: "Arabic, English, French",
      ar: "العربية، الإنجليزية، الفرنسية" } },
];
