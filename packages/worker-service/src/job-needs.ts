// The ports each job of the table cannot work without. A job with none
// works from the records alone.
import type { JobPorts } from "./types";

const ADS = ["adsOrders"] as const;

export const JOB_NEEDS: Record<string, readonly (keyof JobPorts)[]> = {
  "read-day": ["platforms", "readDay"], "read-post": ["posts", "readPost"],
  "pacing-watch": ["pacing"], "pacing-week": [],
  "trend-watch": ["startTrendWatch"], "voice-watch": ["watchVoices"],
  "rival-study": ["refreshRivals"], "website-order": ["websiteOrders"],
  "logo-order": ["logoOrders"], "search-order": ["searchOrders"],
  "social-order": ["socialOrders"], "social-insights": ["insightsSync"],
  "schedule-order": ["scheduleOrders"], "ads-order": ADS, "ads-run": ADS,
  "ads-close": ADS, "ads-report": ADS, "ads-figures": ADS,
  "ads-listen": ["adsOrders", "adsListen"],
  "ads-commerce": ["adsOrders", "adsCommerce"],
  "ads-crisis": ["adsOrders", "adsCrisis"],
  "disk-clean": ["cleanDisk"], "actions-due": [],
};

/** The jobs these ports cannot run, each with the ports it lacks. */
export function missingPorts(ports: Partial<JobPorts>):
{ job: string; ports: string[] }[] {
  return Object.entries(JOB_NEEDS).flatMap(([job, needs]) => {
    const lacks = needs.filter((n) => !ports[n]);
    return lacks.length ? [{ job, ports: [...lacks] }] : [];
  });
}
