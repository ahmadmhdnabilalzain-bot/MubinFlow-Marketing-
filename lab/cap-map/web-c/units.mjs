// Build units for the MISSING techniques. Every unit works in its own
// new folder packages/site-runtime/src/fx/<name>/ (plus tests there and
// one lab page); only capc-wire edits shared files.
const F = (n) => `packages/site-runtime/src/fx/${n}/`;
const LIVE = (n, what) => `Render ${what} in Playwright (Chromium, `
  + `1440 and 375 wide, plus reduced motion), file frames and the run log `
  + `in docs/verification/capc-${n}.txt (4kg).`;
const U = (name, title, closes, hours, creates, tests, live, needs) => ({
  id: `capc-${name}`, title, closes, hours,
  creates: [F(name) + "index.ts and one file a part; "
    + F(name) + "*.test.ts", `lab/cap-map/web-c/${name}/index.html`,
  ...creates],
  changes: "none (registration waits for capc-wire)",
  tests, live: LIVE(name, live), needs: needs || "nothing",
});

export const UNITS = [
  U("text-cycle", "Scramble, decrypt and typewriter text",
    ["TX04", "TX05"], 3, ["scramble.ts, typewriter.ts"],
    "Settles on the exact final string; grapheme-safe; Arabic words "
    + "resolve whole (no letter cycling that breaks joining) via "
    + "split-text hasArabic; reduced motion shows the final text at once.",
    "a UAE clinic headline in English and Arabic", ""),
  U("text-swap", "Rotating phrase flip and split-flap board",
    ["TX06", "TX07"], 3, ["rotate.ts, flap.ts"],
    "Cycle order and timing; aria-live polite with one announcement per "
    + "phrase; RTL flips mirror; reduced motion swaps without motion.",
    "a three-phrase hero rotator and a six-column flap board", ""),
  U("text-glyph", "Glitch, draw-on outline and gradient sheen text",
    ["TX08", "TX09"], 3, ["glitch.ts, draw-on.ts, sheen.ts"],
    "Pseudo-layers carry aria-hidden; draw-on length from SVG getTotalLength"
    + "; Arabic uses sheen and fill only (no glyph splitting).",
    "an English headline drawn on, then filled", "vector-kit/text.ts"),
  U("text-marks", "Animated highlighter, underline, strike and word focus",
    ["TX14"], 2, ["marks.ts, focus.ts"],
    "Mark follows wrapped lines (one box per line fragment); RTL start "
    + "edge; contrast of the mark against the text at four palettes.",
    "a paragraph with three marked phrases", ""),
  U("text-gl", "Text through a shader: warp, ASCII, particle assemble",
    ["TX15"], 3, ["rasterise.ts, warp.ts, ascii.ts, assemble.ts"],
    "Canvas text raster matches the DOM box; text stays in the DOM for "
    + "readers and search; falls back to plain text without WebGL.",
    "a short headline warped by the pointer, then assembled from points",
    "site-runtime gpu/ and scenes/"),
  U("cursor-image", "Image trail and halftone or dither burn-through",
    ["CU04", "CU10"], 3, ["image-trail.ts, burn-through.ts"],
    "Pool never exceeds its cap; touch gets a tap trail; images are the "
    + "client's own (no stock bundled); burn-through mask is cleared on "
    + "leave; reduced motion shows the colour image.",
    "four generated product pictures trailing, one burnt through",
    "image-effects dither and halftone engines"),
  U("glow-surfaces", "Pointer spotlight, travelling border light, glare",
    ["CU07"], 3, ["spotlight.ts, border-beam.ts, glare.ts"],
    "Pure CSS variables written from pointer events; border light follows "
    + "any radius; contrast holds in dark and light; reduced motion "
    + "freezes the light at one still position.",
    "a three-card grid in each treatment", ""),
  U("bg-retro", "Live CRT, radar, glyph-rain and Bayer-dither backgrounds",
    ["BG07"], 3, ["crt.ts, radar.ts, glyphs.ts, dither.ts"],
    "Each loops cleanly (shader-library LOOP_SECONDS); poster frame "
    + "exported for the still tier; frame cost inside the interact budget.",
    "four backgrounds behind a UAE trade-shop hero", "shader-library"),
  U("bg-liquid", "Metaballs, ferrofluid and liquid-metal paint",
    ["BG08"], 3, ["metaballs.ts, ferro.ts, metal-paint.ts"],
    "Metal paint masks to a supplied logo or word; pointer force is "
    + "bounded; poster frame for the still tier; no black frames.",
    "metal paint over an SVG wordmark and a metaball field", "vector-kit"),
  U("electric", "Lightning, electric border and electric outline",
    ["BG10"], 2, ["bolt.ts, border.ts, outline.ts"],
    "Seeded bolt gives the same branches for the same seed; flash rate "
    + "stays under three per second (photosensitivity); still tier is a "
    + "single frozen bolt.", "a hero bolt and a framed card", ""),
  U("path-scrub", "SVG path drawn or followed by scroll",
    ["CP03"], 2, ["draw.ts, follow.ts"],
    "Progress equals scroll fraction at five sample scrolls; uses CSS "
    + "scroll timelines when supported, rAF otherwise; RTL mirrors the "
    + "path origin.", "a timeline page with a drawn beam", "scroll-timeline"),
  U("nav-fx", "Dock magnification, gooey nav and flowing menu",
    ["CP04"], 3, ["dock.ts, gooey.ts, flowing.ts"],
    "Keyboard reaches every item; magnification off for coarse pointers; "
    + "goo filter has a non-filter fallback; RTL order.",
    "each of the three menus with five items", ""),
  U("gallery-fx", "Masonry reflow, expanding layout grid, accordion panels",
    ["CP05"], 3, ["masonry.ts, expand.ts, panels.ts"],
    "Reflow keeps focus; expand uses FLIP and returns focus; images keep "
    + "alt text; no layout shift above 0.02; RTL column order.",
    "a twelve-image gallery in each mode", "ui-library gallery-grid"),
  U("micro-tactile", "Hold, slide-to-confirm, squish switch, scrub, confetti",
    ["CP06"], 3, ["hold.ts, slide.ts, squish.ts, scrub.ts, confetti.ts"],
    "Every control works by keyboard (hold = Enter held, slide = arrow "
    + "keys); success announced to readers; confetti off under reduced "
    + "motion; Arabic numerals in the scrub field.",
    "five controls on one page", "ui-library elements/forms"),
  U("globe", "Dotted globe and UAE map with arcs and pins",
    ["CP09"], 3, ["globe.ts, dots.ts, arcs.ts, uae-map.ts"],
    "Default scene is the seven emirates with pins; sample copy names no "
    + "other country (4fq); dot data from public-domain Natural Earth, "
    + "licence filed; flat map is the still tier.",
    "the UAE map with five pins and two arcs", "field-library map data"),
  U("lanyard", "Hanging 3D badge on a physics rope",
    ["CP10"], 3, ["rig.ts, badge.ts"],
    "Rapier rope joint keeps length within 2 percent; throw settles in "
    + "under six seconds; still tier is a posed badge image.",
    "a badge dragged, thrown and let settle", "Rapier (on allowlist)"),
  U("paper-fx", "Sticker peel, ticket tear and 3D card flip",
    ["CP11"], 3, ["peel.ts, tear.ts, flip.ts"],
    "Peel angle follows the drag and rests at release; pieces never "
    + "leave the container; keyboard activates the flip; RTL peels from "
    + "the start edge.", "each effect once on a sample card", ""),
  U("webcam-grid", "Webcam pixel grid with consent",
    ["CP12"], 2, ["grid.ts, consent.ts"],
    "No camera call before a clear button press; nothing stored or sent; "
    + "stops tracks on leave; denial shows the still picture.",
    "granted and denied paths (fake media stream)", "site-runtime consent"),
  U("site-utils", "Scroll progress, hide-on-scroll, share and shortcuts",
    ["CP13"], 3, ["progress.ts, hide.ts, share.ts, keys.ts, squircle.ts"],
    "Share falls back to copy link; exit-intent prompt uses the consent "
    + "banner state and never fires before consent; shortcuts never "
    + "capture keys inside inputs; squircle clip passes at four sizes.",
    "a long page with all five behaviours", "site-runtime consent"),
  { id: "capc-wire", title: "Register the new effects",
    closes: ["all capc units"], hours: 2,
    creates: ["docs/verification/capc-wire.txt"],
    changes: "packages/site-runtime/src/index.ts (export lines); "
      + "packages/library-mcp/src/effect-meta.ts (one row each, "
      + "the catalogue test fails until they exist)",
    tests: "Catalogue test passes with every new effect named; each "
      + "export imports from the package root.",
    live: "Call each effect through library-mcp from a sample order and "
      + "file the result.", needs: "all other capc units merged first" },
];
