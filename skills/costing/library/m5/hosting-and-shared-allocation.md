# Cloud, hosting and relay costs: allocation

Verified: 2026-12-14

Shared infrastructure is not one client's cost, and it is not free.
The FinOps framework names the capabilities: allocation, reporting,
anomaly management, unit economics [S10409]. OpenCost is an open-
source tool that does allocation for cloud and Kubernetes spend
[S10410]; this pack needs it only when the agency runs its own
cluster.

## What counts

| Cost | Kind | Allocate by |
| --- | --- | --- |
| GPU render hours | usage | seconds rendered per client |
| Server, relay, database | fixed | agreed key (below) |
| Storage of client assets | usage | gigabytes held |
| Monitoring, backups | fixed | even or by revenue |

GPU is per-second metered: H100 PCIe USD 1.99 an hour on community
cloud, 2.59 to 3.19 for H100 NVL, A100 PCIe 1.19, L40S 0.79 [S10405].
Sheets use the card's L40S USD 1.09 ([rate card](
../../frameworks/rate-card.md)).
A 12-minute render on H100 PCIe = 0.2 h x 1.99 = USD 0.398
([GPU lines](../../frameworks/gpu-render-lines.md)). Other hosting
plans were not read for this file; read the plan page on the day.
Any hosting spend not already approved needs the owner.

## Allocation keys

1. Usage: from the run log. Most accurate; needs the log.
2. Run count: runs per client over the month. Good proxy for a
   relay or server.
3. Revenue share: each client's price over total. Simple; shifts
   cost to big clients whether or not they use it.
4. Even split: only under 5 clients and similar size.

Pick one key per cost, write it down, keep it for 12 months;
changing a key to flatter a client is not allowed.

## Worked

Relay and database USD 40 a month shared by 5 clients; run counts
60, 30, 30, 20, 10 (150). Per run USD 0.267. The 60-run client
carries USD 16.00; the 10-run client USD 2.67. Idle fixed cost
(no client using it) stays a
[fixed cost](../../frameworks/shared-and-fixed-costs.md) of the
agency, not loaded on whoever is on the sheet.

## Showback and chargeback

Showback tells the client or the owner what the usage cost; chargeback
bills it. This pack does showback only: the price already carries
the allocated cost through the [price rule](../../frameworks/price-rule.md).

## Rule, start, depart, trap

- Rule: flat plan fees by equal share across active clients
  ([shared costs](../../frameworks/shared-and-fixed-costs.md)); usage
  where logged, else run count; fixed idle stays out.
- Start: run-count key for metered use.
- Depart: usage key once the log has 3 months.
- Trap: allocating on last month's mix when a big client left;
  re-key each month.

## Choosing

- Usage key: fits GPU and storage; does not fit a flat fee.
- Revenue key: fits a flat fee where nobody can measure use; does
  not fit one client that renders 80% of the hours.
- Near alternative: bill the cloud to the client directly as a
  pass-through. Right when the client owns the account; otherwise
  not chosen ([pass-through](../../frameworks/pass-through-lines.md)).
