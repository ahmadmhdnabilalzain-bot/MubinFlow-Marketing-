// Every agent on org.json can open, answer, close and read its talks
// with the tools it is really shown, and no tool carries words to
// another agent outside a talk.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_TOOLS } from "@payroll/contract";
import { readAgentFile } from "../src/definition";
import { toolNamesFor } from "../src/subsets";
import { sessionTools } from "../src/tools";
import { ROOT } from "./kit";

const ROSTER = (JSON.parse(readFileSync(path.join(ROOT, "org", "org.json"),
  "utf8")) as { agents: { id: string }[] }).agents.map((a) => a.id);
const shown = (agent: string, artifact: string, step: string) =>
  sessionTools(readAgentFile(ROOT, agent), toolNamesFor(ROOT, agent,
    { artifact: artifact as never, step })).map((t) => t.name);

describe("talk tools across the roster", () => {
  it.each(ROSTER)("%s opens, answers, closes and reads", (agent) => {
    expect(shown(agent, "copy-deliverable", "start")).toEqual(
      expect.arrayContaining(["consult", "talk_close", "talk_read"]));
    expect(shown(agent, "consult", "start")).toEqual(expect.arrayContaining(
      ["consult", "consult_answer", "talk_close", "talk_read"]));
  });
});

/** The tools that carry words to a colleague, each with the channel of
 * org/talk-channels.json that makes them a talk to be confirmed
 * (run for real by talk-channels.test.ts). */
const TALKS: Record<string, string> = { consult: "consult",
  consult_answer: "consult", talk_close: "consult",
  escalate: "escalation", review_record: "review-point",
  signoff_decide: "return", artifact_submit: "hand-over",
  meeting_call: "meeting-decisions",
  meeting_contribute: "meeting-decisions", meeting_close: "meeting-action",
  lesson_propose: "lesson", lesson_decide: "lesson",
  alarm_answer: "alarm-up" };

/** The tools that say nothing to a colleague: they read, make files and
 * records, or speak outward to the client or the public. */
const SILENT = `ad_build ad_math artifact_check artifact_patch
  artifact_read brand_kit comment_moderate film_finish hour_to_post
  intake_read learning_note lesson_list media_make media_render
  meeting_read order_pictures platform_read public_read release_request
  reply_send site_check site_look site_speed site_survey site_workspace
  social_report spend_watch talk_read targets_project task_update
  web_capture web_read`.split(/\s+/);

describe("no tool sends a one-way message", () => {
  it("has every tool down as a talk or as saying nothing", () => {
    expect([...Object.keys(TALKS), ...SILENT].sort())
      .toEqual(Object.keys(MARKETING_TOOLS).sort());
  });
  it("names a built channel for each tool that speaks", () => {
    const built = (JSON.parse(readFileSync(path.join(ROOT, "org",
      "talk-channels.json"), "utf8")) as { channels: { id: string;
      built: boolean }[] }).channels.filter((c) => c.built)
      .map((c) => c.id);
    expect(Object.values(TALKS).filter((c) => !built.includes(c)))
      .toEqual([]);
  });
});
