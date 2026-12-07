import {
  marketingIds, marketingMediaOff, marketingScriptedRunner,
  marketingSiteOff, marketingTestClock, marketingViewerOff,
} from "../../src/marketing";
import { fx } from "./kit";
import { mediaViewerOffContract, runnerContract } from "./contracts/runner";

const task = fx("task", "demo-bakery");
const other = { ...task, agent: "account-manager" };

runnerContract(async () => ({
  runner: marketingScriptedRunner({ clock: marketingTestClock().port,
    ids: marketingIds(),
    scriptFor: (t) => t.agent === task.agent ? {
      calls: [
        { tool: "task_update", input: { client: "demo-bakery",
          task: t.id, status: "started" } },
        { tool: "task_update", input: { client: "demo-bakery",
          task: t.id, status: "done" } },
      ],
      usage: { inputTokens: 120, outputTokens: 40, cachedTokens: 0 },
      actualCost: 900,
    } : undefined }),
  task, calls: 2, unscripted: other,
}));
mediaViewerOffContract(async () => ({ media: marketingMediaOff(),
  viewer: marketingViewerOff(), site: marketingSiteOff() }));
