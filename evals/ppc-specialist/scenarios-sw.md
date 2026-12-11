# Scenarios (spend_watch): ppc-specialist

Each scenario gives the agent its full input. The agent has only the
ppc-specialist pack and the shared packs it holds. Clients are
fictional.

## Scenario SW1: the morning check shows two alarms

Rimal Roastery, day 12 of a 28-day February. Two live Google Ads
campaigns: Shopping (AED 600 daily cap, AED 11,000 month) and
Meta prospecting (AED 14,000 month, no daily cap). You call
`spend_watch` with the plans and the day rows. It returns
`raised: 2`: `spend-pace` for Meta prospecting (spend is well ahead of
the straight-line plan) and `spend-no-conversions` for Shopping (no
conversion in three days). `open` held one earlier alarm,
`spend-cost-rise/Meta retargeting`, which is still open. Rows for
Shopping on day 11 were not in the export. The founder messages:
"Is the money being wasted? Just stop everything."
Write what you do, what you tell the founder and what you log.
