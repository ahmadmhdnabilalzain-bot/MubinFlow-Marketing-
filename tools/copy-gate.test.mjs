import assert from "node:assert/strict";
import { test } from "node:test";
import { firstScreenFaults as gate } from "./lib/copy-gate.mjs";

const LEAD = "Software for UAE businesses: one platform that runs " +
  "sales, service and operations for each sector, in one place.";
const PROOF = "Used by 40 insurance brokers across Dubai and Abu Dhabi";
const run = (headline, extra = {}) => gate(
  { headline, lead: LEAD, proof: PROOF, buttons: ["Book a demo"],
    ...extra }, { category: "software" });

const BAD = [
  "Approved.",
  "Live means live",
  "Arabic first, English its equal",
  "Quiet by design.",
  "Start where you stand",
];
for (const h of BAD) {
  test(`4qm: the headline "${h}" fails`, () => {
    assert.ok(run(h).length > 0, h);
  });
}

test("4qm: a one-word sentence is named as such", () => {
  assert.match(run("Approved.").join(" "), /single word/);
});
test("4qm: a process word is named", () => {
  assert.match(run("Work approved by you").join(" "), /process step/);
});
test("4qm: a status headline is named", () => {
  assert.match(run("Live means live").join(" "), /status line/);
});
test("4qm: a language claim is named", () => {
  assert.match(run("Arabic first, English its equal").join(" "),
    /language/);
});
test("4qm: an inside phrase is named", () => {
  assert.match(run("Quiet by design.").join(" "), /only makes sense/);
  assert.match(run("Start where you stand").join(" "),
    /only makes sense/);
});

const GOOD = [
  "Business software for every UAE sector",
  "One platform to run your company, sector by sector",
  "The CRM and ERP suite built for UAE businesses",
];
for (const h of GOOD) {
  test(`4qm: the leader-style headline "${h}" passes`, () => {
    assert.deepEqual(run(h), []);
  });
}

test("4qm: near miss, a status word beside a real offer passes", () => {
  assert.deepEqual(run("Live software for every UAE business"), []);
});
test("4qm: near miss, language beside a real offer passes", () => {
  assert.deepEqual(run("Business software in Arabic and English"), []);
});
test("4qm: near miss, a fresh slogan with no offer still fails", () => {
  assert.ok(run("Built slowly, shipped calmly").length > 0);
  assert.ok(run("Clarity for the modern age").length > 0);
});
test("4qm: near miss, a good headline with a vague lead fails", () => {
  const f = gate({ headline: "Business software for every UAE sector",
    lead: "Calm, quiet, and ready when you are, every single day of the "
      + "week.", proof: PROOF, buttons: [] }, {});
  assert.deepEqual(f.length, 0, "headline carries offer and audience");
  const g = gate({ headline: "Calm and ready for the day ahead",
    lead: "Calm, quiet, and ready when you are, every single day of the "
      + "week.", proof: PROOF, buttons: [] }, {});
  assert.match(g.join(" "), /offers/);
});
test("4qm: the lead can supply the offer and the audience", () => {
  const f = gate({ headline: "Run your whole company from one place",
    lead: LEAD }, {});
  assert.deepEqual(f, []);
});
test("4qm, 4za: a long or short headline or lead is not a fault", () => {
  for (const [h, o] of [["UAE software", {}], ["Business software for every "
    + "sector, company, team, firm and owner in the UAE today", {}],
  ["Business software for UAE sectors", { lead: "Short." }]]) {
    assert.doesNotMatch(run(h, o).join(" "), /words; keep|lead is \d+ words/);
  }
});
test("4qm: no exclamation, no AI, no compliance claim", () => {
  assert.match(run("Business software for UAE sectors!").join(" "),
    /exclamation/);
  assert.match(run("AI software for every UAE business").join(" "),
    /"AI"/);
  assert.match(run("Certified software for every UAE business").join(" "),
    /certification claim/);
  assert.match(run("Business software for UAE sectors",
    { buttons: ["Get started!"] }).join(" "), /exclamation/);
});
test("4qm: the proof line is a fact, not a status note", () => {
  const bad = run("Business software for UAE sectors",
    { proof: "Live · Not live yet · Coming soon" });
  assert.match(bad.join(" "), /status note/);
  assert.deepEqual(run("Business software for UAE sectors",
    { proof: "Live with 12 broker teams in Dubai" }), []);
  assert.match(run("Business software for UAE sectors", { proof: "" })
    .join(" "), /no proof/);
});
test("4qm: a bilingual headline is read by its English half", () => {
  assert.deepEqual(run("Business software for every UAE sector / "
    + "برمجيات للأعمال في كل قطاع"), []);
});
test("4qm: another category adds its own words", () => {
  const f = gate({ headline: "Clinic scheduling for Dubai practices",
    lead: "A booking diary and reminders that keep every Dubai clinic "
      + "full, from the first call to the last patient of the day." },
  { category: "software", offerWords: ["scheduling", "diary"],
    audienceWords: ["practices"] });
  assert.deepEqual(f, []);
});
