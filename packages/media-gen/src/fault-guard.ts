// A read through the breaker and the back-off: the one door for status,
// estimate and download calls. A refused read names the provider.
import { Breakers } from "./fault-breaker";
import { callRead, type Outcome, type RetryOptions } from "./fault-retry";
import type { Fault } from "./fault-types";
import type { Http, HttpRequest, ProviderId } from "./types";

export type Guarded = Outcome | { ok: false; fault: Fault; tries: 0 };

/** Makes a read for `provider`, unless its breaker is open. */
export async function guardedRead(
  breakers: Breakers, provider: ProviderId, http: Http,
  r: HttpRequest, o: RetryOptions,
): Promise<Guarded> {
  if (!breakers.allow(provider)) {
    return { ok: false, tries: 0, fault: { kind: "server",
      action: "switch_model", outcomeUnknown: false,
      message: `${provider} reads are paused after repeated failures; `
        + "switch provider or wait for the cool-down" } };
  }
  const out = await callRead(http, r, o);
  if (out.ok) breakers.success(provider);
  else if (out.fault.kind === "server" || out.fault.kind === "timeout") {
    breakers.failure(provider);
  } else breakers.success(provider);
  return out;
}
