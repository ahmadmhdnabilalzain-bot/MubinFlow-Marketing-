// The brand palette. Every text pair used on the site is listed in
// PAIRS and checked against WCAG AA in tests.
export const C = {
  espresso: "#1b110b", roast: "#2c1b12", cream: "#f5ecdc",
  paper: "#e9dcc3", ember: "#f06a2c", emberDeep: "#a93a0c",
  ghaf: "#a3b177", ghafDeep: "#4b5a2a", kraft: "#c19a6b",
  ink: "#1b110b", mute: "#c9b9a0", muteInk: "#5e4a3a",
} as const;

// [foreground, background, minimum ratio, where it is used]
export const PAIRS: [string, string, number, string][] = [
  [C.cream, C.espresso, 4.5, "body text on the dark hero"],
  [C.mute, C.espresso, 4.5, "secondary text on the dark hero"],
  [C.ember, C.espresso, 4.5, "eyebrow and link text on dark"],
  [C.ink, C.ember, 4.5, "primary button label"],
  [C.ink, C.cream, 4.5, "body text on the light sections"],
  [C.muteInk, C.cream, 4.5, "secondary text on the light sections"],
  [C.emberDeep, C.cream, 4.5, "links on the light sections"],
  [C.ghafDeep, C.cream, 4.5, "tags on the light sections"],
  [C.ink, C.paper, 4.5, "text on cards"],
  [C.muteInk, C.paper, 4.5, "secondary text on cards"],
];
