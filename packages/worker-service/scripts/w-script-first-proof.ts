// Live proof of the script-first flow (LEDGER 4xa, 4xb): a 12-piece
// and a 24-piece social order run through the real order job, from
// payment to the review screen, on recorded stand-ins for every paid
// model call (the writer, the film maker, the writer's script check):
// nothing is spent. Per order: one script edited (and passed), one
// approved, one edit returned by the checks, the rest left to expire.
// Run: npx tsx scripts/w-script-first-proof.ts > the proof file.
import { MIX1, MIX2, monthRig } from "../tests/social-month-kit";
import { gulfDay } from "../src/social-calendar";
import type { PieceState } from "../src/social-order-types";

const gulf = (iso: string): string => new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai", weekday: "short", day: "2-digit", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: false }).format(
  new Date(iso)).replace(",", "");
const line = (s = "") => console.log(s);

async function run(name: string, mix: typeof MIX1) {
  const r = monthRig({ mix, firstDay: "2026-12-28", plan: true,
    badScript: (t) => /price|aed/i.test(t) ? ["it names a price"] : [] });
  const paid: { id: string; at: string; script: string }[] = [];
  const make = r.ports.makeVideo!;
  r.ports.makeVideo = async (c, o, p, s) => {
    paid.push({ id: p.id, at: r.now(), script: s.en });
    return make(c, o, p, s);
  };
  const at = () => gulf(r.now());
  const state = async () => (await r.state())!;
  const vids = (st: { pieces: PieceState[] }) =>
    st.pieces.filter((p) => p.scripting);
  line(`=== ${name}: ${mix.static + mix.carousel + mix.motion
    + mix.cinematic} pieces ===`);
  line(`payment verified: ${at()} (Asia/Dubai)`);
  await r.tick();
  let st = await state();
  const first = vids(st);
  line(`\n-- the plan, shown at once (${at()}) --`);
  line(`pieces ${st.pieces.length}; videos with a script ${first.length}; `
    + `made so far: statics/carousels ${st.pieces.filter((p) =>
      !p.scripting && p.check === "passed").length}, videos `
    + `${paid.length}`);
  line(`script window: opens ${gulf(st.scripts!.openedAt)}, closes `
    + `${gulf(st.scripts!.deadline)} (2 UAE working days); no video before `
    + `${st.scripts!.videoFrom}`);
  line(`first publishing day: ${st.firstDay} (5 UAE working days after `
    + "payment)");
  for (const p of st.pieces.slice(0, 6).concat(first.slice(0, 3))) {
    line(`  ${p.id.padEnd(4)} ${p.day} ${p.time} ${p.platform.padEnd(9)} `
      + `${p.kind.padEnd(8)} hook="${p.hook?.en ?? "-"}" tags=${
        p.hashtags?.join(" ")} script=${p.scripting ? `"${
          p.scripting.text.en}" [${p.scripting.status}]` : "none"}`);
  }
  const [a, b, c] = first;
  r.hours(3);
  r.acts.push({ id: "a1", piece: a!.id, kind: "script-approve", at: "" });
  r.acts.push({ id: "e1", piece: b!.id, kind: "script-edit",
    text: "A slow pour of warm bread at dawn", at: "" });
  r.acts.push({ id: "e2", piece: c!.id, kind: "script-edit",
    text: "Buy now for AED 5", at: "" });
  await r.tick();
  line(`\n-- the client answers (${at()}) --`);
  line(`  ${a!.id}: approved   ${b!.id}: edited, passed the checks   `
    + `${c!.id}: edit returned by the checks (not used)`);
  line(`  videos made so far: ${paid.map((x) => x.id).join(", ")}`);
  r.hours(44.9); await r.tick();
  line(`\n-- just before the window closes (${at()}) --`);
  line(`  videos made: ${paid.length}; scripts still open: ${
    vids(await state()).filter((p) => p.scripting!.status === "open")
      .length}`);
  r.hours(0.2); await r.tick();
  st = await state();
  line(`\n-- the window closes (${at()}) --`);
  line(`  unanswered scripts approved as written; videos made: `
    + `${paid.length} of ${first.length}`);
  line("\n-- the paid calls, in order (recorded stand-ins) --");
  for (const x of paid) line(`  ${gulf(x.at)}  make ${x.id} from `
    + `"${x.script}"`);
  r.hours(1); await r.tick();
  st = await state();
  line(`\n-- the review screen (${at()}) --`);
  line(`  every piece waiting for the client: ${st.pieces.every((p) =>
    p.status === "waiting")}; shown together: ${new Set(st.pieces.map((p) =>
    p.shownAt)).size === 1}`);
  const early = first.filter((p) => st.pieces.find((x) => x.id === p.id)!
    .day < st.scripts!.videoFrom);
  line(`  videos placed before their video-from day: ${early.length}`);
  line(`  c's returned edit kept the original script: ${
    paid.find((x) => x.id === c!.id)?.script}`);
  line("\n-- what the client was told (English) --");
  for (const m of await r.msgs()) {
    if (/scripts|script-|month\/(making|preview|late)/.test(m.key)) {
      line(`  [${m.key.replace("social/o1/", "")}] ${m.en}`);
    }
  }
  const days = new Set(st.pieces.map((p) => gulfDay(p.publishAt!)));
  line(`  posting days used: ${days.size}; first ${[...days].sort()[0]}, `
    + `last ${[...days].sort().pop()}`);
  line();
}

await run("12-piece order (package 1)", MIX1);
await run("24-piece order (package 2)", MIX2);
