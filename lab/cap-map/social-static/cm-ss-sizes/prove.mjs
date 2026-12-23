// Live proof of cm-ss-sizes: one post of a Dubai cafe, made into six
// network sizes through our reflow, each file measured against the
// profile of the place it goes. The picture is one real still life
// drawn in code (see the note on picture()).
// Run: NODE_USE_ENV_PROXY=1 node --import tsx \
//   lab/cap-map/social-static/cm-ss-sizes/prove.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../../../", import.meta.url));
const out = path.join(root, "lab/cap-map/social-static/cm-ss-sizes/out");
fs.mkdirSync(out, { recursive: true });
const st = await import(`${root}packages/social-templates/src/index.ts`);
const dp = await import(`${root}packages/delivery-profiles/src/index.ts`);
const log = [];
const say = (s) => { log.push(s); console.log(s); };

// The typed fal path is refused by its plan gate on this base ("the
// plan lists no answer for the guideline files", routed to the lead in
// the map's proof notes), so the picture is drawn in code and
// rendered by Chromium: a table, a plate and dumplings, 1600 x 1200.
async function picture() {
  const f = path.join(out, "still-life.png");
  const dumps = Array.from({ length: 11 }, (_, i) => {
    const a = i * 0.57, r = 40 + i * 16;
    return `<circle cx="${800 + Math.cos(a) * r * 1.3}" cy="${620 +
      Math.sin(a) * r * 0.9}" r="${52 - i}" fill="hsl(${28 - i} 70% `
      + `${44 - i}%)"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" `
    + `height="1200"><defs><linearGradient id="t" x1="0" y1="0" x2="1" `
    + `y2="1"><stop offset="0" stop-color="#d9b88a"/><stop offset="1" `
    + `stop-color="#a87b4d"/></linearGradient></defs><rect width="1600" `
    + `height="1200" fill="url(#t)"/><ellipse cx="800" cy="640" rx="470" `
    + `ry="360" fill="#b5522b"/><ellipse cx="800" cy="620" rx="430" `
    + `ry="320" fill="#e8d6bd"/>${dumps}<circle cx="1260" cy="300" `
    + `r="120" fill="#8a6a2e"/><circle cx="1260" cy="300" r="70" `
    + `fill="#c8a24a"/></svg>`;
  const b = await st.marketingLaunch();
  const pg = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  await pg.setContent(`<body style="margin:0">${svg}</body>`);
  await pg.screenshot({ path: f, type: "png" });
  await b.close();
  say("picture: drawn in code (fal path refused by its plan gate), "
    + "spend USD 0");
  return f;
}

const photo = await picture();
st.marketingTagPicture(photo, "Khaleej Bites");
const brand = { name: "Khaleej Bites", handle: "@khaleejbites.ae",
  colours: { ground: "#fbf4e8", ink: "#2a1b12", accent: "#c4541a" } };
const copy = { en: { kicker: "Friday in Dubai",
  headline: "Fresh luqaimat, warm from the pan every Friday",
  body: "Crisp outside, soft inside, with date syrup. Order by noon.",
  cta: "Order today", stat: "AED 25" },
ar: { kicker: "الجمعة في دبي",
  headline: "لقيمات طازجة وساخنة من المقلاة كل يوم جمعة",
  body: "مقرمشة من الخارج وطرية من الداخل مع دبس التمر. اطلب قبل الظهر.",
  cta: "اطلب الآن", stat: "٢٥ درهم" } };
const shapes = st.MARKETING_REFLOW_PLACEMENTS.map((p) => p.shape);
const rows = [];
for (const lang of ["en", "ar"]) {
  const dir = path.join(out, lang);
  const made = await st.marketingReflowSet({ lang, brand,
    copy: copy[lang], photo, business: "Khaleej Bites",
    focus: { x: 0.5, y: 0.55 } }, shapes, dir);
  for (const p of st.MARKETING_REFLOW_PLACEMENTS) {
    const file = path.join(dir,
      `reflow-${p.shape.replace(":", "x")}.jpg`);
    const prof = dp.PROFILES.find((x) => x.id === p.profile);
    const r = await dp.checkFile(file, prof);
    const spill = made.find((m) => m.shape === p.shape).overflow;
    rows.push(`${lang} | ${p.platform} | ${p.placement} | ${p.shape} | `
      + `${r.measured.width}x${r.measured.height} | ${p.profile} | `
      + `${r.ok ? "PASS" : "FAIL " + r.differences.join("; ")} | `
      + `spill: ${spill.length ? spill.join("; ") : "none"}`);
  }
  const ins = shapes.flatMap((s) => ["-i", path.join(dir,
    `reflow-${s.replace(":", "x")}.jpg`)]);
  const scale = shapes.map((_, i) => `[${i}:v]scale=-2:420[v${i}]`)
    .join(";") + ";" + shapes.map((_, i) => `[v${i}]`).join("")
    + `hstack=inputs=${shapes.length}`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...ins,
    "-filter_complex", scale, "-frames:v", "1",
    path.join(out, `contact-${lang}.jpg`)]);
}
say("lang | platform | placement | shape | size | profile | measure | spill");
rows.forEach(say);
fs.writeFileSync(path.join(out, "run.txt"), log.join("\n") + "\n");
if (rows.some((r) => !r.includes("| PASS |"))) process.exitCode = 1;
