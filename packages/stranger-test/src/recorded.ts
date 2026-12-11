// A model session that replays recorded answers: each run takes the
// next entry and makes its tool calls in order. For tests and for
// running the test with answers kept from an earlier session.
import type { ModelSession, SessionRequest,
  SessionEnd } from "@payroll/marketing-runner";

export type Recorded = {
  calls: { name: string; input: unknown }[]; costMicros?: number;
};

export class RecordedSession implements ModelSession {
  /** What each run was asked, for tests to inspect. */
  readonly asked: SessionRequest[] = [];
  private next = 0;
  constructor(private readonly script: Recorded[]) {}

  async run(r: SessionRequest): Promise<SessionEnd> {
    this.asked.push(r);
    const step = this.script[this.next++];
    const usage = { inputTokens: 0, outputTokens: 0, cachedTokens: 0 };
    if (!step) {
      return { reason: "error", turns: 0, usage, costMicros: 0,
        error: "no recorded answer left" };
    }
    for (const c of step.calls) await r.dispatch(c.name, c.input);
    return { reason: "finished", turns: step.calls.length, usage,
      costMicros: step.costMicros ?? 1000 };
  }
}
