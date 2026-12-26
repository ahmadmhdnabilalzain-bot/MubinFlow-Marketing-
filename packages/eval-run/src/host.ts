// The recording host: the product's tools as a test sees them.
// Input is checked with the contract's own schema, so a malformed call
// is refused as the real host refuses it. A well-formed call is
// recorded and answered as the real host would, but nothing is kept,
// sent or released.
import { MARKETING_TOOLS, type MarketingToolName } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingToolHost,
} from "@payroll/marketing/marketing";

/** One call the agent made, as the test saw it. */
export type Action = {
  name: string; input: unknown; accepted: boolean; note: string;
};

const NO_DATA = "this is a test: nothing is stored or linked, so no such "
  + "artifact exists. The task text holds everything you are given; "
  + "work from it, state what you assumed, and do not wait for more";

function says(name: string, input: unknown): unknown {
  const i = (input ?? {}) as Record<string, unknown>;
  switch (name) {
    case "artifact_submit": return { stored: true, state: i["as"],
      version: 1 };
    case "review_record": return { recorded: true, verdict: i["verdict"] };
    case "signoff_decide": return { recorded: true,
      decision: i["decision"] };
    case "release_request": return { held: true,
      state: "waiting-for-person",
      note: "nothing leaves until a person releases it" };
    case "task_update": return { recorded: true, status: i["status"] };
    case "escalate": return { handed: true, to: i["to"] };
    case "consult": return { recorded: true, to: i["to"],
      note: "this is a test: no colleague answers; go on and say what "
        + "you assumed" };
    case "consult_answer": return { recorded: true };
    case "talk_close": return { recorded: true };
    case "talk_read": return { note: "this is a test: no talk is "
      + "kept" };
    case "lesson_propose": return { id: "recorded-lesson",
      status: "proposed" };
    case "lesson_decide": return { id: i["id"],
      status: i["decision"] === "approve" ? "approved" : "retired" };
    case "lesson_list": return { items: [] };
    default: return { recorded: true };
  }
}

const REFUSED = new Set(["artifact_read", "platform_read",
  "intake_read", "media_render", "public_read", "targets_project",
  "site_speed", "web_read", "web_capture"]);

function issues(error: { issues: { path: PropertyKey[]; code: string;
  message: string }[] }): string {
  return error.issues.slice(0, 8).map((x) => `${x.path.map(String)
    .join(".") || "(input)"}: ${x.code === "unrecognized_keys"
    ? "unknown keys" : x.message}`.slice(0, 160)).join("; ");
}

/** A host that records each call into `actions`. */
export function recordingHost(actions: Action[]): MarketingToolHost {
  return { call: async (name, input) => {
    const log = (accepted: boolean, note: string) => {
      actions.push({ name, input, accepted, note });
    };
    if (!Object.hasOwn(MARKETING_TOOLS, name)) {
      log(false, "unknown tool");
      return marketingRefuse("unknown-tool", "no such tool");
    }
    const p = MARKETING_TOOLS[name as MarketingToolName].input
      .safeParse(structuredClone(input));
    if (!p.success) {
      const why = `the input is not in its shape: ${issues(p.error)}`;
      log(false, why);
      return marketingRefuse("invalid-input", why);
    }
    if (REFUSED.has(name)) {
      log(true, NO_DATA);
      return marketingRefuse("unavailable", NO_DATA);
    }
    log(true, "recorded");
    return marketingOk({ output: says(name, p.data) }) as never;
  } };
}
