// A vendor's price table too old to read with: nothing is read, so the
// Operations Manager is alarmed at once, the table and its date named,
// one alarm for each platform and table day.
import type { MarketingAlarm, MarketingPlatform } from "@payroll/contract";
import { marketingAnswerBy } from "@payroll/engine/marketing";
import type { MarketingPorts } from "../ports";
import { marketingAlarmUp } from "./talks-alarm";
import { marketingToldCut } from "./told-cut";

/** What the agent is told beside any figures it could not get. */
export const MARKETING_FIGURES_NOT_READ = "You did not read these "
  + "figures: never say or imply you checked them. Say you could not "
  + "read them and ask the client for them: followers, how often they "
  + "post and what works.";

export async function marketingPriceStale(
  ports: Pick<MarketingPorts, "store" | "clock">, client: string,
  platform: MarketingPlatform, message: string): Promise<void> {
  if (!message.startsWith("price-stale")) return;
  const now = await ports.clock.now();
  if (!now.ok) return;
  const at = now.instant;
  const day = /read on (\d{4}-\d{2}-\d{2})/.exec(message)?.[1] ?? "";
  const a: MarketingAlarm = { client, kind: "price-stale",
    subject: `${platform} ${day}`.trim(), raisedAt: at,
    answerBy: marketingAnswerBy(at),
    figures: marketingToldCut(message, 400),
    clientWords: `We could not read the public ${platform} figures. `
      + "We will ask you for them.",
    owner: "operations-manager", escalatedAt: at,
    escalatedTo: "operations-manager" };
  // a second refusal finds the alarm there, and remakes a lost talk
  await ports.store.create(client, "alarm", a);
  await marketingAlarmUp(ports.store, a, at);
}
