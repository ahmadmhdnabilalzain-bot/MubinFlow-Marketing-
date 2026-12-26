// Two more made-up clients, of other sectors, so the kit is not tuned
// to one case. Neither business exists.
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
  }],
  signed: { by: "Khalid Al Zaabi", role: "General Manager", on: "2026-12-17" },

});
