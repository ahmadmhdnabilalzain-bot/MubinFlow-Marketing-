// What each owner-held row of org/workflow-gaps.json runs the day the
// owner lifts the hold (LEDGER 4sm, 4ts). A "model" row is one or more
// calls through the knowledge door (tools/lib/live-run.mjs); an
// "owner" row has no model step: it waits for the owner's own input
// and the harness only names what is awaited. `judging` rows are the
// ones the judging hold (4oj, 4ok) refuses outright. Cases are
// realistic and UAE only (4fq); no client names.
const brief = (what) => `A Dubai clinic wants ${what}. Answer as `
  + "you would for a real client, in British spelling, in short lines.";
const vet = (seat, what) => `You are the ${seat}. Review ${what} and `
  + 'reply with JSON only: {"verdict":"approve"|"return",'
  + '"reasons":["..."]}.';
const ar = (service) => ({ judging: true, service,
  proof: "the Arabic gate run: org/client-arabic/groups, then gated.json",
  calls: [{ role: "arabic-editor", step: "ar-edit",
    task: "Check each client line of this journey reads as natural Gulf "
      + "Arabic for a UAE reader and reply with JSON: "
      + '{"group":"...","verdict":"pass"|"fail","notes":["..."]}.' },
  { role: "arabic-editor", seat: "arabic-second", step: "ar-second",
    task: "Second reading of the same lines, independently. Reply with "
      + 'JSON: {"verdict":"pass"|"fail","notes":["..."]}.' }] });
const seat = (role, journey, service) => ({ judging: true, service,
  proof: `${journey} journey, approval step: approve() in `
    + "tools/lib/approval-run.mjs", calls: [{ role, step: "approve",
    task: vet(role, "the plan and creatives for a Sharjah cafe "
      + "launch offer") }] });
const owner = (ask) => ({ kind: "owner", awaits: ask, calls: [] });

export const TABLE = {
  "WEB-02": { judging: false, service: "website", proof: "website "
    + "journey, service chat: marketingIntakeChat", calls: [{
    role: "client-onboarding", step: "chat",
    task: brief("a five-page website and asks what you need first") }] },
  "WEB-03": { judging: false, service: "website", proof: "website "
    + "journey, brief: marketingChatApply", calls: [{
    role: "account-manager", step: "brief",
    task: brief("a website brief written from the intake answers") }] },
  "WEB-08": { judging: true, service: "website", proof: "website "
    + "journey, making: runBound (pre-make gate 4tr stays closed "
    + "until the lead lifts it)", calls: [{ role: "graphic-designer",
    step: "make", task: brief("one homepage concept described in "
      + "words, with its layout and palette") }] },
  "WEB-09": seat("creative-director", "website", "website"),
  "WEB-17": owner("the owner sets the price table (4ro)"),
  "WEB-AR": ar("website"),
  "LOGO-09": seat("creative-director", "logo", "logo-and-identity"),
  "LOGO-AR": ar("logo-and-identity"),
  "SOC-08": { judging: true, service: "social-content", proof: "social "
    + "journey, making: makeFirstSet", calls: [{ role: "copywriter",
    step: "caption", task: brief("three Instagram captions for a "
      + "weekend offer") }] },
  "SOC-09": seat("creative-director", "social-content",
    "social-content"),
  "SOC-AR": ar("social-content"),
  "SOC-19": owner("the builds finish, then the owner allows accounts "
    + "to be connected (4uo)"),
  "SOC-24": owner("the owner sets the price table (4ro)"),
  "SEO-09": seat("performance-lead", "seo-geo", "seo-geo"),
  "SEO-AR": ar("seo-geo"),
  "CAM-09": seat("performance-lead", "social-campaigns",
    "social-campaigns"),
  "CAM-AR": ar("social-campaigns"),
  "CAM-25": owner("the owner decides the ads packages and prices "
    + "(4ro)"),
  "SUP-06": { judging: false, service: "website", proof: "support "
    + "journey, drafted answer: support-draft", calls: [{
    role: "account-manager", step: "reply", task: "A client asks when "
      + "their first set of posts will be ready. Draft the reply." }] },
  "SUP-AR": ar("website"),
  "SITE-07": owner("the owner signs off brief v7 of the mubinflow.ae "
    + "site order (4ky, 4lc)"),
};
