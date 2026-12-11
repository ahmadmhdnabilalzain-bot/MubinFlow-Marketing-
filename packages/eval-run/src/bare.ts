// The bare model: the same brief, no agent file, no pack, no tools.
import type { ModelSession, RunLimits } from "@payroll/marketing-runner";
import type { Scenario } from "./pack";

const SYSTEM = "You are a capable marketing professional. Do the work "
  + "the brief asks for and give the finished piece, nothing else.";

/** What the plain model says for the scenario; "" if it fails. */
export async function bareAnswer(session: ModelSession, model: string,
  limits: RunLimits, s: Scenario): Promise<string> {
  const said: string[] = [];
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), limits.maxSeconds * 1000);
  try {
    await session.run({ system: SYSTEM, model, limits, first: s.input,
      tools: [], native: [], signal: ctl.signal,
      emit: (e) => { if (e.kind === "message") said.push(e.text); },
      dispatch: async () => ({ text: "Refused.", images: [] }) });
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
  return said.join("\n\n").trim();
}
