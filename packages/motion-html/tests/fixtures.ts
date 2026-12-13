import { resolve } from "node:path";
import { brandTokens } from "../src/tokens";

const arabicFont = resolve(
  import.meta.dirname,
  "../../brand-kit/fonts/NotoSansArabic-Bold.ttf",
);

export const brand = brandTokens.parse({
  name: "Demo Brand",
  colours: { ground: "#101820", ink: "#ffffff", accent: "#f2a900" },
  fonts: {
    display: "DejaVu Sans",
    body: "DejaVu Sans",
  },
});

export const brandAr = brandTokens.parse({
  name: "Demo Brand",
  colours: { ground: "#101820", ink: "#ffffff", accent: "#f2a900" },
  fonts: {
    display: "Noto Sans Arabic",
    body: "Noto Sans Arabic",
    files: [{ family: "Noto Sans Arabic", file: arabicFont, weight: 700 }],
  },
});

export const arabicLine = "ابدأ رحلتك معنا اليوم";
