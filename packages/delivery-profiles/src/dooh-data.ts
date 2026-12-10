// DOOH and out-of-home profiles for common UAE formats. Sizes and
// file rules are the ones public industry pages give for most
// inventory; the operator's own sheet decides. Where no public page
// gives a figure (safe area, reading distance of a given screen,
// spectacular sizes) the fact says "confirm with the operator".
import type { DoohFact, DoohProfile } from "./dooh-types";

const pub = (...src: string[]): DoohFact => ({ status: "published", src });
const ASK = (note: string): DoohFact => ({ status: "confirm", note });
const ASK_SAFE = ASK("confirm with the operator: no public page gives "
  + "a safe area; ask for the pixel map and safe area");
const ASK_VIEW = ASK("confirm with the operator: no public page gives "
  + "the reading distance of a given screen; ask for the site's "
  + "sight line");

const VIDEO_FACTS = {
  formats: pub("px-one-sheet", "iab-primer", "uae-reseller"),
  evenPixels: pub("px-one-sheet"),
  "bitRateKbps.max": pub("px-one-sheet", "broadsign-specs"),
  frameRate: pub("px-one-sheet", "uae-reseller"),
  lengthSeconds: pub("iab-primer", "broadsign-specs"),
  fileBytes: pub("iab-primer"),
  audio: pub("iab-primer", "uae-reseller"),
  colour: pub("px-one-sheet"),
  safeArea: ASK_SAFE, viewMetres: ASK_VIEW,
};

const video = (id: string, title: string, w: number, h: number,
  src: string[], setting: DoohProfile["setting"],
  notes: string[] = []): DoohProfile => ({
  id, title, kind: "video", setting, formats: ["mp4", "mov"],
  pixels: { w, h }, exactPixels: true, evenPixels: true,
  frameRate: 30, frameRateTolerance: 0.03,
  lengthSeconds: [8, 10, 15, 30], videoCodec: ["h264"],
  bitRateKbps: { max: 5000 }, fileBytes: { max: 7_000_000 },
  audio: "none", colour: "rgb",
  notes: ["The IAB table lists 29.97 fps and a 7 MB cap; Place "
    + "Exchange lists 30 fps and under 5,000 kbps. The checker "
    + "accepts both rates.", "Direct-view LED has fixed pixels: "
    + "deliver the screen's exact size, not another 16:9 size.",
  ...notes],
  facts: { ...VIDEO_FACTS, pixels: pub(...src),
    exactPixels: pub("iab-primer", "uae-reseller") },
});

const still = (id: string, title: string, w: number, h: number,
  src: string[], setting: DoohProfile["setting"]): DoohProfile => ({
  id, title, kind: "image", setting, formats: ["jpg", "png"],
  pixels: { w, h }, exactPixels: true, colour: "rgb", ppi: 72,
  notes: ["Static file at the screen's size. Ask the operator for "
    + "the file size cap: it varies by owner."],
  facts: { formats: pub("px-one-sheet"), pixels: pub(...src),
    exactPixels: pub("iab-primer"), colour: pub("px-one-sheet"),
    ppi: pub("px-one-sheet"), safeArea: ASK_SAFE,
    viewMetres: ASK_VIEW,
    fileBytes: ASK("confirm with the operator: file caps vary by "
      + "publisher") },
});

export const DOOH_PROFILES: readonly DoohProfile[] = [
  video("dooh.video.1920x1080", "Landscape HD video", 1920, 1080,
    ["px-one-sheet", "broadsign-specs", "iab-primer"], "indoor"),
  video("dooh.video.1080x1920", "Portrait HD video", 1080, 1920,
    ["px-one-sheet", "broadsign-specs", "iab-primer"], "indoor"),
  video("dooh.video.1400x400", "Wide strip video (taxi top, transit)",
    1400, 400, ["px-one-sheet"], "transit"),
  video("dooh.video.1280x720", "Landscape 720p video", 1280, 720,
    ["iab-primer"], "indoor"),
  video("dooh.video.720x1280", "Portrait 720p video", 720, 1280,
    ["iab-primer"], "indoor"),
  video("dooh.video.3840x2160", "Landscape UHD video", 3840, 2160,
    ["iab-primer"], "street", ["UHD is listed as common; no bit-rate "
    + "cap for it is published, so the 5,000 kbps line is the HD one."]),
  video("dooh.video.2160x3840", "Portrait UHD video", 2160, 3840,
    ["iab-primer"], "street"),
  {
    ...video("dooh.video.airport", "Airport screen video (size by "
      + "screen)", 1920, 1080, ["px-one-sheet"], "indoor",
    ["Airport inventory may need a non-standard size; the length is "
      + "typically 10 seconds. Confirm both with the operator."]),
    exactPixels: false, lengthSeconds: [10],
    facts: { ...VIDEO_FACTS, pixels: ASK("confirm with the operator: "
      + "airport sizes are non-standard"),
    lengthSeconds: pub("px-one-sheet") },
  },
  still("dooh.still.1920x1080", "Landscape HD still", 1920, 1080,
    ["px-one-sheet", "iab-primer"], "indoor"),
  still("dooh.still.1080x1920", "Portrait HD still", 1080, 1920,
    ["px-one-sheet", "iab-primer"], "indoor"),
  still("dooh.still.1400x400", "Bulletin strip still", 1400, 400,
    ["px-one-sheet"], "road"),
  still("dooh.still.840x400", "Poster strip still", 840, 400,
    ["px-one-sheet"], "road"),
  {
    id: "dooh.spectacular", title: "Spectacular or landmark screen",
    kind: "video", setting: "street", formats: ["mp4", "mov"],
    exactPixels: true, audio: "none", colour: "rgb",
    notes: ["Every size varies by screen: ask for the pixel map, safe "
      + "area and file rules. Approval lead time is longer: 7 "
      + "business days for controlled inventory."],
    facts: { pixels: ASK("confirm with the operator: spectacular "
      + "specs vary by screen [px-one-sheet]"),
    safeArea: ASK_SAFE, viewMetres: ASK_VIEW,
    formats: pub("uae-reseller"), audio: pub("uae-reseller") },
  },
  {
    id: "dooh.print.static", title: "Static print board (artwork)",
    kind: "document", setting: "road",
    formats: ["pdf", "ai", "eps"], exactPixels: false,
    colour: "cmyk", ppi: 300, bleedMm: 5,
    notes: ["One reseller's default; large boards are often supplied "
      + "at reduced scale. Ask the printer for the template, face "
      + "size and the resolution at final size."],
    facts: { formats: pub("uae-reseller"), colour: pub("uae-reseller"),
      ppi: pub("uae-reseller"), bleedMm: pub("uae-reseller"),
      pixels: ASK("confirm with the operator: face size and template"),
      safeArea: ASK_SAFE, viewMetres: ASK_VIEW },
  },
];

export const getDoohProfile = (id: string): DoohProfile | undefined =>
  DOOH_PROFILES.find((p) => p.id === id);
