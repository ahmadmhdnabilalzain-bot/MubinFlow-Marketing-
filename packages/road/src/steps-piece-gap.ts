// The piece chain: the walk takes it to its end, and says where that is.
import { marketingPlanSlots } from "@payroll/engine/marketing";
import { marketingReadView } from "@payroll/marketing/marketing";
import { marketingStepsOf }
  from "../../marketing/src/marketing/services/orchestrator-steps";
import { expect } from "vitest";
import { answerOwner, walk } from "./steps-study";
import type { Road } from "./road";

export async function pieceChain(r: Road) {
  const rounds: string[] = [];
  for (let i = 0; i < 25; i += 1) {
    const said = await answerOwner(r);
    const ran = await walk(r);
    rounds.push(`${said.length}/${ran}`);
    if (said.length === 0 && ran === 0) break;
  }
  const all: any = await r.w.ports.store.list(r.client, "document");
  const count: Record<string, number> = {};
  for (const x of all.records) {
    const k = `${x.record.envelope.artifact}:${x.record.envelope.status}`;
    count[k] = (count[k] ?? 0) + 1;
  }
  const v: any = await marketingReadView(r.w.ports as never,
    r.w.ports.store as never, r.client, r.period);
  const rel: any = all.records.map((x: any) => ({ artifact:
    x.record.envelope.artifact, version: x.record.envelope.version,
  status: x.record.envelope.status, period: x.record.envelope.period
      ?? r.period, body: x.record.body }));
  const st: any = marketingStepsOf(v.view, marketingPlanSlots(rel).triggers);
  const n = async (c: string) => {
    const l: any = await r.w.ports.store.list(r.client, c as never);
    return l.ok ? l.records.length : -1;
  };
  expect(count["creative-direction:released"]).toBe(1);
  expect(count["copy-deliverable:released"]).toBe(7);
  expect(count["design-deliverable:released"]).toBe(4);
  expect(count["video-deliverable:released"]).toBe(3);
  expect(st.steps).toHaveLength(0);
  const made = { pieces: await n("piece"), mediaJobs: await n("media-job"),
    posts: await n("post"), actions: await n("action") };
  // the only actions are the report and the weekly update shown to the
  // client (the account manager's `show` step); no piece is acted on
  const acts: any = await r.w.ports.store.list(r.client, "action" as never);
  expect(acts.records.map((x: any) => x.record.classId).sort())
    .toEqual(["send-client-update", "send-client-update"]);
  expect(made).toMatchObject({ pieces: 3, mediaJobs: 3, posts: 0,
    actions: 2 });
  r.acct.add("The piece chain", "Creative direction starts by itself; the "
    + "seven pieces' briefs, copy, plans, cuts, grades and sounds were "
    + "made by the agents through the queue; 3 films were rendered "
    + "(final, by the film's maker through media_render) and cited by "
    + "hash; 4 designs and 3 films were released. Nothing is left for "
    + "the walk to do.", { documents: count, ...made },
  "the tools and the Store (release_request names a post that must "
    + "already be stored, and no service or tool stores one: only the "
    + "worker and `changes` replace posts), so the agents' pieces never "
    + "become posts or actions; the road enters those");
}
