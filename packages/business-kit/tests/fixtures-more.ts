// Two more made-up clients, of other sectors, so the card page is not
// tuned to one case. Neither business exists; the portrait is a drawn
// placeholder, not a photograph of anyone.
import { parseIdentity } from "@payroll/marketing-brand-kit";
import { parseSheet } from "../src/types";

export const clinicIdentity = parseIdentity({
  name: "Nakhla Family Clinic", slug: "nakhla",
  palette: [
    { id: "main", name: "Main", hex: "#1E7A5C", role: "primary" },
    { id: "pop", name: "Pop", hex: "#E8735A", role: "accent" },
    { id: "paper", name: "Paper", hex: "#F4F8F6", role: "neutral" },
    { id: "ink", name: "Ink", hex: "#17302A", role: "neutral" },
  ],
  ink: "ink", paper: "paper",
  mark: { grid: 100, shapes: [
    { circle: [50, 50, 40], fill: "main" },
    { rect: [38, 38, 24, 24], fill: "pop" },
  ] },
  wordmark: {
    latin: { text: "Nakhla", font: "inter-bold", colour: "main" },
    arabic: { text: "نخلة", font: "noto-sans-arabic-bold",
      colour: "main" },
  },
  clearSpace: { unit: 0.25, multiple: 1 },
  minSize: { printMm: 20, screenPx: 96, iconPx: 24 },
  lockups: { gap: 0.8, wordmarkHeight: 0.42 },
  contrast: [{ text: "main", background: "paper", use: "text" }],
  type: {
    latin: { heading: "inter-bold", body: "inter-bold" },
    arabic: { heading: "noto-sans-arabic-bold",
      body: "noto-sans-arabic-bold" },
  },
  pngWidths: [256],
});

export const clinicSheet = parseSheet({
  sector: "health",
  legalName: { en: "Nakhla Family Clinic LLC", ar: "عيادة نخلة العائلية" },
  tradeName: { en: "Nakhla", ar: "نخلة" },
  address: { en: "Clinic 4, Example Plaza, Abu Dhabi",
    ar: "عيادة 4، مجمع المثال، أبوظبي", status: "confirmed" },
  phones: ["+971 2 000 0001"],
  whatsapp: "+971 50 000 0003",
  email: "care@nakhla.example",
  web: "https://nakhla.example",
  social: [
    { network: "Instagram", handle: "@nakhla.example" },
    { network: "LinkedIn", handle: "company/nakhla-example" },
    { network: "TikTok", handle: "nakhla.example" },
  ],
  hours: { en: "Daily, 9 am to 9 pm", ar: "يومياً، من ٩ صباحاً إلى ٩ مساءً" },
  about: { en: "Care for the whole family, from the first check-up " +
      "to every follow-up.",
    ar: "رعاية لكل أفراد الأسرة، من أول فحص إلى كل متابعة." },
  services: [{ en: "Family medicine", ar: "طب الأسرة" },
    { en: "Child health and vaccination", ar: "صحة الطفل والتطعيمات" },
    { en: "Women's health", ar: "صحة المرأة" }],
  people: [{
    name: { en: "Dr Noura Al Mansoori", ar: "د. نورة المنصوري" },
    title: { en: "Family Physician", ar: "طبيبة أسرة" },
    email: "care@nakhla.example", status: "confirmed",
  }],
  signed: { by: "Dr Noura Al Mansoori", role: "Family Physician",
    on: "2026-12-17" },
  wordingCleared: true,
  publicWordingApproved: true,
});

export const cafeIdentity = parseIdentity({
  name: "Rayhan House", slug: "rayhan",
  palette: [
    { id: "main", name: "Main", hex: "#7A1F3D", role: "primary" },
    { id: "pop", name: "Pop", hex: "#E0A526", role: "accent" },
    { id: "paper", name: "Paper", hex: "#FBF5EA", role: "neutral" },
    { id: "ink", name: "Ink", hex: "#2A1A1F", role: "neutral" },
  ],
  ink: "ink", paper: "paper",
  mark: { grid: 100, shapes: [
    { polygon: [[50, 6], [94, 50], [50, 94], [6, 50]], fill: "main" },
    { circle: [50, 50, 15], fill: "pop" },
  ] },
  wordmark: {
    latin: { text: "Rayhan", font: "inter-bold", colour: "main" },
    arabic: { text: "ريحان", font: "noto-sans-arabic-bold",
      colour: "main" },
  },
  clearSpace: { unit: 0.25, multiple: 1 },
  minSize: { printMm: 20, screenPx: 96, iconPx: 24 },
  lockups: { gap: 0.8, wordmarkHeight: 0.42 },
  contrast: [{ text: "main", background: "paper", use: "text" }],
  type: {
    latin: { heading: "inter-bold", body: "inter-bold" },
    arabic: { heading: "noto-sans-arabic-bold",
      body: "noto-sans-arabic-bold" },
  },
  pngWidths: [256],
});

export const PLACEHOLDER_PORTRAIT =
  "data:image/png;base64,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" +
  "Js0RIa6PwDRb6gkH4zrDAAAAAASUVORK5CYII=";

export const cafeSheet = parseSheet({
  sector: "hospitality",
  legalName: { en: "Rayhan House Hospitality LLC", ar: "ريحان للضيافة" },
  tradeName: { en: "Rayhan", ar: "ريحان" },
  address: { en: "Unit 7, Example Souk, Sharjah",
    ar: "وحدة 7، سوق المثال، الشارقة", status: "confirmed" },
  phones: ["+971 6 000 0002"],
  whatsapp: "+971 50 000 0004",
  email: "hello@rayhan.example",
  web: "https://rayhan.example",
  social: [
    { network: "Instagram", handle: "@rayhan.example" },
    { network: "LinkedIn", handle: "company/rayhan-example" },
    { network: "TikTok", handle: "rayhan.example" },
  ],
  hours: { en: "Daily, 9 am to 9 pm", ar: "يومياً، من ٩ صباحاً إلى ٩ مساءً" },
  about: { en: "Specialty coffee, warm pastries and a quiet table in " +
      "the heart of the souk.",
    ar: "قهوة مختصة ومعجنات دافئة ومقعد هادئ في قلب السوق." },
  services: [{ en: "Specialty coffee", ar: "قهوة مختصة" },
    { en: "Fresh pastries", ar: "معجنات طازجة" },
    { en: "Private tables and events", ar: "طاولات وفعاليات خاصة" }],
  people: [{
    name: { en: "Khalid Al Zaabi", ar: "خالد الزعابي" },
    title: { en: "General Manager", ar: "المدير العام" },
    email: "hello@rayhan.example", status: "confirmed",
    photo: PLACEHOLDER_PORTRAIT,
  }],
  signed: { by: "Khalid Al Zaabi", role: "General Manager", on: "2026-12-17" },

});

// The same three clients with pictures made for them (generated, made-up
// people and places; lab/w-card-redesign/jobs holds the usage record).
import { readFileSync } from "node:fs";
import { rawSheet } from "./fixtures";

const pic = (n: string): string => "data:image/jpeg;base64," +
  readFileSync(new URL(`./assets/${n}.jpg`, import.meta.url))
    .toString("base64");
// Where the face sits in each large portrait (fractions), read by eye.
const FACES: Record<string, object> = {
  contracting: { x: 0.40, y: 0.275, w: 0.22, h: 0.20 },
  clinic: { x: 0.39, y: 0.17, w: 0.24, h: 0.24 },
  cafe: { x: 0.40, y: 0.26, w: 0.21, h: 0.24 },
};
const withPictures = (s: object, c: string) => {
  const r = JSON.parse(JSON.stringify(s));
  r.people[0].photo = pic(`${c}-portrait`);
  r.people[0].photoLarge = pic(`${c}-portrait-large`);
  r.people[0].photoFace = FACES[c];
  r.cover = pic(`${c}-cover`);
  r.work = ["w1", "w2", "w3"].map((k) => pic(`${c}-${k}`));
  return r;
};

export const contractingShot = parseSheet(withPictures(rawSheet,
  "contracting"));
export const clinicShot = parseSheet(withPictures(clinicSheet, "clinic"));
export const cafeShot = parseSheet(withPictures(cafeSheet, "cafe"));
