// Marks drawn a third time: a bow with tails, tiles of four shapes,
// a leaf with radiating ribs and a gyroscope of rings.
import { circle, line, part, path, poly, rect, ring, stroke, type P }
  from "./kit";
import type { MarketingMark } from "./types";

const bowFrame: MarketingMark = { id: "bow-frame", name: "Bow",
  family: "tile", motion: "pop", rows: ["red-bow"],
  about: "A soft ribbon bow with two tails and a knot.",
  roles: ["bow", "knot"], colours: ["#dc2626", "#fca5a5"], size: [100, 100],
  draw: (c) => part(0, stroke("M50 46C36 22 10 24 12 44C14 62 36 60 50 50",
    c[0]!, 8)) + part(1, stroke("M50 46C64 22 90 24 88 44C86 62 64 60 50 "
    + "50", c[0]!, 8)) + part(2, stroke("M46 56L32 88L42 84L46 92M54 56L68 "
    + "88L58 84L54 92", c[0]!, 7)) + rect(42, 40, 16, 18, 6, c[1]!) };

const quadTan: MarketingMark = { id: "quad-tan", name: "Quad tiles",
  family: "tile", motion: "pop", rows: ["tan-quad"],
  about: "Four tiles of four shapes sit in a square, neutral and tidy.",
  roles: ["tile", "tile2"], colours: ["#d9b99b", "#b98f66"],
  size: [100, 100], draw: (c) => part(0, rect(8, 8, 40, 40, 11, c[0]!))
    + part(1, circle(72, 28, 20, c[1]!))
    + part(2, path("M8 52H48V92H20Q8 92 8 80Z", c[1]!))
    + part(3, poly([[72, 52], [92, 72], [72, 92], [52, 72]], c[0]!,
      `stroke="${c[0]!}" stroke-width="8" stroke-linejoin="round"`)) };

const sproutRibs: MarketingMark = { id: "sprout-ribs", name: "Sprout ribs",
  family: "nature", motion: "rise", rows: ["sprout-tile"],
  about: "A green leaf unfolds, its ribs fanning from the stem.",
  roles: ["leaf"], colours: ["#22a559"], size: [100, 100], draw: (c) => {
    const ribs = [[88, 14], [90, 36], [84, 58], [64, 12], [44, 22]].map(
      ([x, y]) => `<path d="M16 86Q${(16 + x!) / 2 + 4} ${(86 + y!) / 2 + 6} `
      + `${x} ${y}" fill="none" stroke="#000" stroke-width="2.6" `
      + 'stroke-linecap="round"/>').join("");
    return `<defs><mask id="sr"><rect width="100" height="100" fill="#fff"/>`
      + `${ribs}</mask></defs><g mask="url(#sr)">`
      + path("M8 92C6 44 36 8 94 6C96 62 62 94 8 92Z", c[0]!) + "</g>"
      + stroke("M6 96L22 78", c[0]!, 5);
  } };

const tiltRing: MarketingMark = { id: "tilt-ring", name: "Gyro rings",
  family: "stroke", motion: "turn", rows: ["tilted-ring"],
  about: "Two thick rings tilt against each other round a bright core.",
  roles: ["ring", "ring2"], colours: ["#3b82f6", "#93c5fd"],
  size: [100, 100], draw: (c) => part(0, `<g transform="rotate(-34 50 50)">`
    + `<ellipse cx="50" cy="50" rx="42" ry="22" fill="none" stroke="`
    + `${c[0]!}" stroke-width="9"/></g>`) + part(1, `<g transform="rotate(`
    + '34 50 50)"><ellipse cx="50" cy="50" rx="42" ry="22" fill="none" '
    + `stroke="${c[1]!}" stroke-width="7" stroke-opacity=".9"/></g>`)
    + circle(50, 50, 7, c[0]!) };

const splitOval: MarketingMark = { id: "split-oval", name: "Sliced oval",
  family: "stroke", motion: "pop", rows: ["split-ellipse"],
  about: "An oval sliced by one flowing cut, the halves slipping apart.",
  roles: ["top", "bottom"], colours: ["#2563eb", "#1e3a8a"],
  size: [100, 100], draw: (c) => {
    const cut = "C60 90 30 20 0 60";
    const half = (clip: string, id: string, dy: number, fill: string) =>
      `<clipPath id="${id}"><path d="${clip}"/></clipPath><g clip-path=`
      + `"url(#${id})" transform="translate(0 ${dy})"><ellipse cx="50" `
      + `cy="50" rx="44" ry="36" fill="${fill}"/></g>`;
    return `<defs>${half(`M0 0H100V40${cut}Z`, "so-t", -3.5, c[0]!)}`
      + `${half(`M0 100H100V40${cut}Z`, "so-b", 3.5, c[1]!)}</defs>`
      + part(0, `<g clip-path="url(#so-t)" transform="translate(0 -3.5)">`
        + `<ellipse cx="50" cy="50" rx="44" ry="36" fill="${c[0]!}"/></g>`)
      + part(1, `<g clip-path="url(#so-b)" transform="translate(0 3.5)">`
        + `<ellipse cx="50" cy="50" rx="44" ry="36" fill="${c[1]!}"/></g>`);
  } };

const stripeGlobe: MarketingMark = { id: "stripe-globe", name: "Latitude globe",
  family: "stroke", motion: "rise", rows: ["striped-globe"],
  about: "A sphere cut by curved lines of latitude, fast and digital.",
  roles: ["globe"], colours: ["#2563eb"], size: [100, 100], draw: (c) => {
    const cuts = [22, 34, 46, 58, 70].map((y, i) => `<path d="M4 ${y}Q50 `
      + `${y + 10 + i * 1.4} 96 ${y}" fill="none" stroke="#000" `
      + `stroke-width="${3 + i * 0.5}" stroke-linecap="round"/>`).join("");
    return `<defs><mask id="sg2"><rect width="100" height="100" fill="#fff"`
      + `/>${cuts}</mask></defs><g mask="url(#sg2)">${circle(50, 50, 43,
        c[0]!)}</g>`;
  } };

const ringCore: MarketingMark = { id: "ring-core", name: "Tunnel rings",
  family: "radial", motion: "pop", rows: ["orange-core"],
  about: "Rings slip off-centre toward a bright core, like a tunnel.",
  roles: ["rings", "core"], colours: ["#ff8a1f", "#ffd24a"],
  size: [100, 100], draw: (c) => [44, 34, 24, 14].map((r, i) => part(i,
    ring(46 + i * 4, 46 + i * 4, r, 6.4, c[0]!,
      `stroke-opacity="${[0.5, 0.68, 0.84, 1][i]}"`))).join("")
    + part(4, circle(62, 62, 6.4, c[1]!)) };

const wireCube: MarketingMark = { id: "wire-cube", name: "Node cube",
  family: "solid", motion: "draw", rows: ["wire-cube"],
  about: "A wireframe cube with a node at every corner.",
  roles: ["front", "back", "node"], colours: ["#2563eb", "#93c5fd",
    "#1e3a8a"], size: [100, 100], draw: (c) => {
    const f: P[] = [[16, 40], [58, 40], [58, 84], [16, 84]];
    const b: P[] = f.map(([x, y]) => [x! + 26, y! - 24] as P);
    const back: [P, P][] = [[b[0]!, b[1]!], [b[1]!, b[2]!], [b[2]!, b[3]!],
      [b[3]!, b[0]!], [f[3]!, b[3]!]];
    const front: [P, P][] = [[f[0]!, f[1]!], [f[1]!, f[2]!], [f[2]!, f[3]!],
      [f[3]!, f[0]!], [f[0]!, b[0]!], [f[1]!, b[1]!], [f[2]!, b[2]!]];
    return back.map(([p, q]) => line(p, q, 5, c[1]!)).join("")
      + front.map(([p, q], i) => part(i % 3, line(p, q, 5.6, c[0]!)))
        .join("")
      + [...f, ...b].map((p) => circle(p[0], p[1], 5.4, c[2]!)).join("");
  } };

export const V3: MarketingMark[] = [bowFrame, quadTan, sproutRibs, tiltRing,
  splitOval, stripeGlobe, ringCore, wireCube];
