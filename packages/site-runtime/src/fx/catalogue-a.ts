// Descriptors for the fx effects of the order maker (W-CAPC-WIRE): the
// backgrounds, pictures, gallery, globe, glow and menu blocks. One
// block a folder; the folders the bans or the size cap keep out are
// listed in tools/lib/web-runtime/registry.mjs (FX_HELD_OUT).
import { bool, num, obj, pick, str, type WebBlockDescriptor }
  from "../web-blocks";

const PKG = "@payroll/marketing-site-runtime";
// Arabic joins the list when the gate has attested its words (4me).
const LANG = pick("en", ["en"], "Language of the built-in words");
const GL2 = "Needs WebGL2; none or a data saver keeps the still.";
const HEX = "^#[0-9a-fA-F]{6}$";
const hex = (d: string, what: string) =>
  str(d, what, { pattern: HEX, minLength: 7, maxLength: 7 });

export const FX_A: WebBlockDescriptor[] = [
  { id: "bg-liquid", package: PKG, family: "background", kind: "mount",
    mount: "mountBgLiquid",
    what: "A slow liquid background behind the words: metaballs, a " +
      "ferrofluid, or metal paint that fills the mount's own words.",
    props: obj({
      kind: pick("metaballs", ["metaballs", "ferro", "metal"],
        "Which liquid; metal paints the mount's words"),
      seed: num(7, 1, 99, "Changes the shape of the pool", "integer"),
    }),
    budget: { gzipBytes: 7000, frameMs: 16 },
    reducedMotion: "One poster frame, drawn once; nothing moves.",
    rtl: { supported: true, how: "No text; the picture is symmetric." },
    fallback: "The mount's own words on its own colour. " + GL2,
    needs: ["none"] },
  { id: "bg-retro", package: PKG, family: "background", kind: "mount",
    mount: "mountBgRetro",
    what: "A retro screen behind the words: CRT glass, a radar scope, " +
      "grey glyph columns or a dithered field that loops without a seam.",
    props: obj({
      kind: pick("crt", ["crt", "radar", "glyphs", "dither"],
        "Which screen"),
      intensity: num(0.8, 0, 1, "How strong the effect is"),
      cell: num(3, 2, 48, "Size of one dither cell or scan line", "integer"),
    }),
    budget: { gzipBytes: 5500, frameMs: 16 },
    reducedMotion: "One frozen frame at the poster angle.",
    rtl: { supported: true, how: "No text; the picture is symmetric." },
    fallback: "A CSS gradient and the mount's own words. " + GL2,
    needs: ["none"] },
  { id: "cursor-image", package: PKG, family: "pictures", kind: "mount",
    mount: "mountImageTrail",
    what: "The mount's own pictures follow the pointer as a trail, or " +
      "one picture is burnt through to colour where the pointer passes.",
    props: obj({
      mode: pick("trail", ["trail", "burn"], "Trail or burn-through"),
      size: num(150, 60, 300, "Trail picture edge in px", "integer"),
      life: num(900, 300, 3000, "How long a trail picture lives, ms",
        "integer"),
      cap: num(12, 1, 12, "Most trail pictures alive at once", "integer"),
      veil: pick("halftone", ["halftone", "dither"],
        "The burn-through's screen"),
      cell: num(6, 2, 24, "Burn screen cell in px", "integer"),
      radius: num(70, 20, 200, "Burn radius in px", "integer"),
    }),
    budget: { gzipBytes: 4500, frameMs: 16 },
    reducedMotion: "No trail; the burn-through shows the colour picture.",
    rtl: { supported: true, how: "No text; pointer effects are symmetric." },
    fallback: "The mount's <img> files, shown as they are.",
    needs: ["picture"] },
  { id: "gallery-fx", package: PKG, family: "pictures", kind: "mount",
    mount: "mountGalleryFx",
    what: "A gallery from the mount's own children: a masonry that " +
      "reflows, pictures that open large, or accordion panels.",
    props: obj({
      mode: pick("masonry", ["masonry", "expand", "panels"],
        "Which gallery"),
      gap: num(12, 0, 64, "Space between items in px", "integer"),
      minColumn: num(220, 120, 600, "Narrowest column in px", "integer"),
      maxColumns: num(4, 1, 6, "Most columns", "integer"),
      duration: num(320, 100, 1200, "Open and close time, ms", "integer"),
      single: bool(true, "Panels: only one open at a time"),
    }),
    budget: { gzipBytes: 3500 },
    reducedMotion: "Items sit in place; nothing slides or grows.",
    rtl: { supported: true, how: "The first column and arrows follow dir." },
    fallback: "The children as a plain list; the pictures show.",
    needs: ["picture"] },
  { id: "electric", package: PKG, family: "background", kind: "mount",
    mount: "mountElectric",
    what: "A hairline bolt of light that strikes now and then behind " +
      "the words, or a hairline border that ripples round the mount. " +
      "One thin stroke, no glow.",
    props: obj({
      kind: pick("bolt", ["bolt", "border"], "A bolt or a border"),
      seed: num(7, 1, 99, "Changes the shape of the bolt or ripple",
        "integer"),
      amp: num(3, 1, 4, "Border ripple in px", "integer"),
      radius: num(16, 0, 40, "Border corner in px", "integer"),
    }),
    budget: { gzipBytes: 3500, frameMs: 8 },
    reducedMotion: "One frozen frame; no timer runs and nothing flashes.",
    rtl: { supported: true, how: "No text; the picture is symmetric." },
    fallback: "The mount's own words on its own colour.",
    needs: ["none"] },
  { id: "globe", package: PKG, family: "scene", kind: "mount",
    mount: "mountGlobe",
    what: "A slow globe of the UAE with the seven emirates pinned and " +
      "arcs drawn out of Dubai, behind a caption.",
    props: obj({
      lang: LANG,
      labels: bool(true, "Name the pinned emirates"),
      zoom: num(1, 0.5, 3, "How close the globe sits"),
      tilt: num(14, 0, 40, "Tilt in degrees"),
      sway: num(4, 0, 20, "Sway in degrees"),
      period: num(24000, 8000, 60000, "One turn in ms", "integer"),
    }),
    budget: { gzipBytes: 21000, frameMs: 16 },
    reducedMotion: "A flat map of the UAE, drawn once.",
    rtl: { supported: true, how: "Built-in words are English until gated." },
    fallback: "The mount's caption; no canvas keeps a flat map.",
    needs: ["none"] },
  { id: "glow-surfaces", package: PKG, family: "interact", kind: "mount",
    mount: "mountSpotlight",
    what: "A soft spotlight or a glare band that follows the pointer " +
      "over a card; its strength is capped so the text stays legible.",
    props: obj({
      mode: pick("spotlight", ["spotlight", "glare"], "Which light"),
      radius: num(220, 80, 500, "Spotlight radius in px", "integer"),
      text: hex("#eef1f5", "Text colour of the card"),
      base: hex("#14181f", "Card colour under the light"),
      glow: hex("#c8a24a", "Colour of the light"),
    }),
    budget: { gzipBytes: 2500 },
    reducedMotion: "The light rests at one fixed point.",
    rtl: { supported: true, how: "No directional layout; text follows dir." },
    fallback: "The card with its words on the base colour.",
    needs: ["none"] },
  { id: "micro-tactile", package: PKG, family: "interact", kind: "mount",
    mount: "mountHold",
    what: "A press-and-hold button, a slide-to-confirm track, a squish " +
      "switch over the mount's checkbox or a scrub control over its " +
      "range; the mount's text is the label.",
    props: obj({
      mode: pick("hold", ["hold", "slide", "squish", "scrub"],
        "Hold, slide, squish (a checkbox) or scrub (a range)"),
      ms: num(1500, 600, 4000, "Hold time in ms", "integer"),
      lang: LANG,
      href: str("", "A page of this order to open when confirmed",
        { pattern: "^[A-Za-z0-9_./#-]{0,200}$", maxLength: 200 }),
    }),
    budget: { gzipBytes: 4000 },
    reducedMotion: "Fills at once; no sliding or spring.",
    rtl: { supported: true, how: "The track and fill run from the end." },
    fallback: "The mount's text, as a line or link.",
    needs: ["none"] },
  { id: "nav-fx", package: PKG, family: "navigation", kind: "mount",
    mount: "mountDock",
    what: "A menu effect on the mount's own <nav>: a dock that swells " +
      "under the pointer, rows that flow, or a gooey pill.",
    props: obj({
      mode: pick("dock", ["dock", "flowing", "gooey"], "Which menu"),
      max: num(1.7, 1.1, 2.2, "Dock: the biggest scale"),
      radius: num(140, 60, 300, "Dock: reach of the swell in px"),
      repeat: num(4, 1, 8, "Flowing: copies of the row text", "integer"),
      blur: num(9, 2, 20, "Gooey: blur in px"),
    }),
    budget: { gzipBytes: 3500 },
    reducedMotion: "Plain links; no swell, flow or goo.",
    rtl: { supported: true, how: "Arrow keys and the flow follow dir." },
    fallback: "The nav's own links.",
    needs: ["none"] },
];
