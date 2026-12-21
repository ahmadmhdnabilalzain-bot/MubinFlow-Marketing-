// Live proof of cm-ss-trend: five pictures through our typed fal path
// (planFalOp, runFalOp), then four trend posts for a UAE
// cafe, English and Arabic. Run from the repository root:
// NODE_USE_ENV_PROXY=1 node --import tsx \
//   lab/cap-map/social-static/cm-ss-trend/prove.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../../../", import.meta.url));
const out = path.join(root, "lab/cap-map/social-static/cm-ss-trend");
const pics = path.join(out, "pictures");
fs.mkdirSync(pics, { recursive: true });
const m = await import(`${root}packages/media-gen/src/index.ts`);
const t = await import(`${root}packages/social-templates/src/index.ts`);
const BIZ = "Majlis Tea House";
const brand = { name: BIZ, handle: "@majlis.tea", colours: {
  ground: "#F6EBDD", ink: "#3A2417", accent: "#B4572B",
  accentInk: "#FFF6EA" } };
const TAIL = " Studio-lit editorial photograph, warm light, shallow depth"
  + " of field,"
  + " no text, no letters, no people.";
const shots = {
  karak: "A steaming glass of karak chai on a brass tray in a Dubai cafe",
  glass: "A single empty tea glass with a mint leaf on a marble table",
  dates: "A plate of dates and saffron cookies on a woven mat",
  pot: "Overhead view of a brass teapot and two small glasses",
  table: "A crowded cafe table covered with many tea glasses and plates",
};
// the guideline files read before making (4tn, 4sd)
const GUIDE = ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
  "docs/standards/ui-bans-3.md"];
const log = []; let spend = 0;
// the worker path of the cap maps: fal through our planner, plain fetch
const http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body });
  const h = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const CHECK = { notes: [], sections: ["look"] };
for (const [name, p] of Object.entries(shots)) {
  const file = path.join(pics, `${name}.png`);
  if (fs.existsSync(file)) { t.marketingTagPicture(file, BIZ); continue; }
  const op = m.planFalOp("nano_banana_3", "generate", { prompt: p + TAIL,
    aspect_ratio: "4:5", resolution: "1K", num_images: 1 },
  { check: CHECK, facts: {} });
  if (op.ok === false) { log.push(`${name}: plan refused ${op.message}`);
    continue; }
  const c = { planId: `cap-map-ss-trend-${name}`, client: "cap-map",
    key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "inline",
    ceilings: {}, references: [], checklist: GUIDE,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)) };
  try {
    const got = await m.runFalOp(c, op);
    if (!got.ok) { log.push(`${name}: ${got.message}`); continue; }
    fs.writeFileSync(file, Buffer.from(got.files[0]));
    t.marketingTagPicture(file, BIZ);
    spend += op.cost / 1e6;
    log.push(`spend ${name}: USD ${(op.cost / 1e6).toFixed(4)} (planned)`
      + ` id ${got.id}`);
  } catch (e) { log.push(`${name}: ERR ${String(e.message).slice(0, 160)}`); }
}
const P = (n) => path.join(pics, `${n}.png`);
const cell = (label, n) => ({ label, photo: P(n) });
const base = { shape: "4:5", brand, business: BIZ };
const posts = [
  { name: "1-caption-en", ...base, format: "caption", lang: "en",
    caption: "Me explaining that one glass is never enough",
    reply: "Three glasses later, still thirsty", photo: P("karak") },
  { name: "2-grid-en", ...base, format: "grid", lang: "en",
    caption: "Your tea week, in four moods", cells: [
      cell("Monday: one glass", "glass"), cell("Midweek: dates", "dates"),
      cell("Friday: the pot", "pot"), cell("Weekend: the table",
        "table")] },
  { name: "3-caption-ar", ...base, format: "caption", lang: "ar",
    caption: "أنا أشرح أن كوب الشاي الواحد لا يكفي أبداً",
    reply: "بعد ثلاثة أكواب ما زلت عطشان", photo: P("karak") },
  { name: "4-grid-ar", ...base, format: "grid", lang: "ar",
    caption: "أسبوعك مع الشاي في أربعة أمزجة", cells: [
      cell("الاثنين: كوب واحد", "glass"), cell("منتصف الأسبوع", "dates"),
      cell("الجمعة: الإبريق", "pot"), cell("نهاية الأسبوع", "table")] },
  { name: "5-refused-person", ...base, format: "caption", lang: "en",
    caption: "Mohammed Rahman after one glass", photo: P("karak") },
];
const b = await t.marketingLaunch();
for (const { name, ...inp } of posts) {
  try {
    const r = await t.marketingRenderTrend(inp,
      path.join(out, `${name}.png`), b);
    log.push(`ok ${name}: ${r.width}x${r.height} overflow=`
      + `${JSON.stringify(r.overflow)}`);
  } catch (e) { log.push(`REFUSED ${name}: ${e.message}`); }
}
await b.close();
log.push(`total fal spend: USD ${spend.toFixed(4)} (cap 5)`);
fs.writeFileSync(path.join(out, "run.txt"), log.join("\n") + "\n");
console.log(log.join("\n"));
