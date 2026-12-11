// The findings of a run: each is written only when the run showed it,
// with what it showed. Ranked by how far it stops a real client:
// 1 stops the client's work at once, 2 stops a part of it, 3 limits
// how the part is reached or watched, 4 is a loose end of this test.
import type { Evidence } from "./run";
import type { Finding } from "./trace";

const S = "packages/marketing/src/marketing/services";
const has = (s: string, w: string) => s.includes(w);

type Make = (e: Evidence) => Finding | null;
const MAKERS: Make[] = [
  (e) => e.waitingBefore.some((w) => has(w, "no file is exported"))
  && has(e.said("finish"), "refused") && has(e.said("make"), "refused")
    ? { id: "E2E-01", rank: 1, stage: "post-production",
      file: `${S}/toolhost-finish.ts`,
      what: "No picture is ever made or exported by the agents.",
      reason: `A walk with every document released leaves "${
        e.waitingBefore.find((w) => has(w, "no file")) ?? ""}"; the `
        + `designer's export is answered "${say(e.said("finish"))}" and `
        + `the generator "${say(e.said("make"))}"; the tasks of these two `
        + `agents were: ${e.makers.join("; ")}; ${e.mediaJobs} media `
        + "jobs exist." }
    : null,
  (e) => e.reports.before.length === 0 && e.reports.after.length > 0
    ? { id: "E2E-02", rank: 1, stage: "report",
      file: "packages/engine/src/marketing/triggers.ts",
      what: "No report starts while social posts are in scope.",
      reason: "social-report needs a publishing-log draft; the log is "
        + "on-event and nothing in marketingTriggers starts it, so the "
        + "social report, the performance report, the weekly update and "
        + "the monthly report all wait (none made before the log was "
        + "put in by hand)." } : null,
  (e) => e.first.ok && e.first.results.every((r) =>
    r.outcome === "held" && r.code === "no-limit-known")
    ? { id: "E2E-03", rank: 2, stage: "publish",
      file: `${S.replace("services", "memory")}/capabilities-demo.ts`,
      what: "The pilot's host cannot publish: no daily limit is known.",
      reason: "The demonstration capabilities carry no quota, the "
        + "engine holds every post as no-limit-known "
        + "(engine/src/marketing/due.ts), and the pilot seeds only "
        + "these; the posts went out after a limit was set by hand." }
    : null,
  (e) => !/[؀-ۿ]/.test(e.posts[0]?.words ?? "")
  && /[؀-ۿ]/.test(e.posts[1]?.words ?? "")
  && e.actions.every((a) => a.payload?.type !== "post"
    || a.carriesArabic === false)
    ? { id: "E2E-04", rank: 2, stage: "post-made", file: `${S}/post-make.ts`,
      what: "A bilingual slot posts English only; Arabic is unmarked.",
      reason: "A slot whose language is both takes the first copy "
        + "block's words, so the Arabic block is dropped, and every "
        + "post's action is stored with carriesArabic false, so an "
        + "Arabic-only post is released and published with the Arabic "
        + "setting and its rules never applied." } : null,
  (e) => e.gates.length === 0
    ? { id: "E2E-05", rank: 2, stage: "arabic-review",
      file: "packages/reader-panel/src/panel.ts",
      what: "No automated Arabic or logo check is on the release path.",
      reason: "No host package (marketing, pilot, worker-service, "
        + "host-prod) depends on arabic-check, reader-panel or "
        + "stranger-test. The Arabic piece was reviewed by agents only, "
        + `on recorded answers (${e.reviewers.join(", ")}); the panel, `
        + `run on its own, said ${e.arabic.status}.` }
    : null,
  (e) => e.jobs.some((j) => has(JSON.stringify(j), "no figures"))
    ? { id: "E2E-06", rank: 2, stage: "report",
      file: "packages/worker-service/src/figures-jobs.ts",
      what: "No real figures; the alarm goes to nobody.",
      reason: "The demonstration Instagram gave no figures for the day, "
        + "so read-day retried and raised an alarm whose escalation "
        + `(${e.blocked.join("; ")}) stays a draft nobody takes. The `
        + "reports carry the recorded sample figures." } : null,
  (e) => e.sent.acts.every((a) => a.state === "refused")
    ? { id: "E2E-07", rank: 3, stage: "report-sent",
      file: "packages/engine/src/marketing/worker-rules.ts",
      what: "Report actions end refused, though the client is told.",
      reason: "The class carries no report payload (payload-not-for-"
        + "class); the owner's inbox did hold to-read items "
        + `(${e.sent.items.length}), so only the operator's list `
        + "shows two refused actions, one for each report." } : null,
  (e) => !e.local.profile && e.local.intake.includes("website")
    && has(e.said("web"), "private or local")
    ? { id: "E2E-08", rank: 3, stage: "site",
      file: "packages/contract/src/marketing-product-client.ts",
      what: "A site on 127.0.0.1 cannot be the client's site.",
      reason: "The profile link and the intake website must be http "
        + "addresses of a named host; the agents' web door refuses a "
        + "private address. The page was read only by the web reader "
        + "called with allowLocal; the agents never saw it." } : null,
  (e) => e.jobs.some((j) => has(JSON.stringify(j), "not joined"))
    ? { id: "E2E-09", rank: 3, stage: "report",
      file: "packages/worker-service/src/unjoined.ts",
      what: "Trend watch and rival study are not connected.",
      reason: "Both jobs answer not connected: the readers are not "
        + "joined to the service." } : null,
  () => ({ id: "E2E-10", rank: 4, stage: "all",
    file: "packages/e2e-agency/src/recorded.ts",
    what: "The recorded answers are relabelled samples.",
    reason: "Only the calendar, the post's words and its Arabic are the "
      + "invented client's own; every other document is a contract "
      + "sample relabelled, so its sector words are not this client's "
      + "and the files a deliverable names exist nowhere." }),
];

const say = (t: string) => (/"message":"([^"]*)"/.exec(t)?.[1]
  ?? t.slice(0, 80));

/** The findings this run showed, most serious first. */
export function findingsOf(e: Evidence): Finding[] {
  return MAKERS.flatMap((m) => m(e) ?? []).sort((a, b) =>
    a.rank - b.rank || (a.id < b.id ? -1 : 1));
}
