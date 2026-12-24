// The cliché tags of the logo bans (LEDGER 4ta, owner items 1 to 25
// and 44, vocabulary in org/logo-bans.json). A mark that shows one of
// these motifs carries the tag; the gate (tools/lib/logo-ban-cliche.mjs)
// refuses it unless the route's sector is the named exception. The
// marks are study only, never starting geometry (5be): a symbol is
// generated, then cut as a clean vector master.
export const BAN_TAGS: Record<string, string[]> = {
  "north-star": ["sparkle"],
  "compass-star": ["sparkle"],
  "flash-cross": ["sparkle"],
  "sparkle-ring": ["sparkle"],
  "ringed-planet": ["orbit"],
  "orbit-swept": ["orbit", "swoosh"],
  "tilt-ring": ["orbit"],
  "stripe-globe": ["globe"],
  "infinity-fade": ["infinity"],
  "seal-loop": ["infinity"],
  "hex-cube": ["hex-cube"],
  "leaf-turn": ["leaf"],
  "sprout-ribs": ["leaf"],
  "pixel-tree": ["leaf", "pixel-grid"],
  "drop-arcs": ["drop"],
  "chalice": ["crown"],
  "quill": ["nib"],
  "arrow-pair": ["arrow-up"],
  "iris-six": ["lens"],
  "starburst": ["splash"],
  "fold-pair": ["ribbon-letter"],
  "ribbon-tile": ["ribbon-letter"],
  "ring-core": ["target"],
  "pixel-plus": ["pixel-grid"],
  "asterisk-hand": ["hand-drawn"],
  "arc-trio": ["wifi"],
  "block-grid": ["pixel-grid"],
  "step-tower": ["skyline"],
  "bold-ring": ["target"],
};
