// The price of the machine's hour, as operator data: one row for each
// device, the page the price was read from and the day. Nothing here
// is a figure in code: `marketingPieceCost` takes its rates from this
// table, and a device with no row (or a row read too long ago) is
// listed as unrated, as before.
import type { MarketingMachineRates } from "./records-cost";

/** One device and what an hour of it costs the operator. */
export type MarketingMachineRate = {
  /** As the runner names the device: `cpu`, or the GPU's name. */
  device: string;
  /** Millionths of a US dollar for one hour. */
  usdMicrosPerHour: number;
  provider: string; page: string; readOn: string;
  /** How the hour was worked out from the page's own figures. */
  basis: string;
};

/** The shape rented in each row: a choice of the operator's, not a
 * figure of the provider's page. */
const SHAPE = "a machine of 4 physical cores and 8 GiB of memory";

/** Read on 2026-12-07 from Modal's public pricing page. Why this
 * provider: its page states the price of every device in plain text,
 * to the second, with no sign-in and no quote, and the product costs a
 * film by the machine's milliseconds, so a price to the second is the
 * price of exactly what a film used. */
export const MARKETING_MACHINE_RATE_TABLE: readonly MarketingMachineRate[]
= [
  { device: "cpu", usdMicrosPerHour: 252_576, provider: "Modal",
    page: "https://modal.com/pricing", readOn: "2026-12-07",
    basis: `${SHAPE}: 4 x $0.0000131 per core per second plus 8 x `
      + "$0.00000222 per GiB per second = $0.00007016 per second, "
      + "x 3600" },
  { device: "NVIDIA L4", usdMicrosPerHour: 994_176, provider: "Modal",
    page: "https://modal.com/pricing", readOn: "2026-12-07",
    basis: `${SHAPE} and one Nvidia L4: ($0.000206 + $0.00007016) per `
      + "second, x 3600" },
];

/** A row older than this many days is not used: its device is
 * unrated until the page is read again. */
export const MARKETING_MACHINE_RATE_MAX_DAYS = 90;

const DAY = 86_400_000;

/** The table as the cost reads it: device to price. Rows read longer
 * ago than `maxDays` before `today` are left out and named. */
export function marketingMachineRates(today: string,
  table: readonly MarketingMachineRate[] = MARKETING_MACHINE_RATE_TABLE,
  maxDays = MARKETING_MACHINE_RATE_MAX_DAYS):
  { rates: MarketingMachineRates; stale: string[] } {
  const rates: MarketingMachineRates = {}; const stale: string[] = [];
  for (const r of table) {
    const age = (Date.parse(today) - Date.parse(r.readOn)) / DAY;
    if (age > maxDays) stale.push(r.device);
    else rates[r.device] = r.usdMicrosPerHour;
  }
  return { rates, stale };
}
