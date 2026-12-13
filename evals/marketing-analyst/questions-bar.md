# Questions (bar): marketing-analyst

An agent must answer each from the pack alone.

### QB1: Can the agent run a BigQuery query?
Expected: No. It writes the query; the client's access holder or a connector
runs it and
  pastes the result with rows and bytes billed.
File: skills/marketing-analyst/frameworks/sql-and-bigquery.md

### QB2: Which time zone converts GA4 export timestamps for the UAE?
Expected: Asia/Dubai (GST, UTC+4); event_timestamp is microseconds
  in UTC.
File: skills/marketing-analyst/frameworks/sql-and-bigquery.md

### QB3: Two sources for a sized prize differ by more than about 30 per
  cent. Which wins?
Expected: The lower one binds; never average; the gap is the finding.
File: skills/marketing-analyst/frameworks/opportunity-sizing.md

### QB4: What is the score used to rank options?
Expected: AED impact x confidence / effort in working days.
File: skills/marketing-analyst/frameworks/opportunity-sizing.md

### QB5: What spam rate should a sender stay below, and what is the
  line never to reach?
Expected: Below 0.10 per cent; never 0.30 per cent or more.
File: skills/marketing-analyst/frameworks/list-health-and-deliverability.md

### QB6: Why not report open rate?
Expected: Apple Mail Privacy Protection loads mail in the background;
  use clicks and downstream outcomes.
File: skills/marketing-analyst/frameworks/list-health-and-deliverability.md

### QB7: Which list tests run weekly on a CRM list?
Expected: Duplicates, invalid and risky addresses, suppression and
  consent, staleness and source (tests 15 to 18).
File: skills/marketing-analyst/frameworks/data-quality-checks.md

### QB8: What do you do first when reviewing a junior's report?
Expected: Reproduce one number from the source end to end.
File: skills/marketing-analyst/checklists/review-and-coaching.md

### QB9: Someone wants "doubled" in the report; what is the first test?
Expected: Check what changed in the measurement (tag, call tracking,
  consent) before the cause; then offer the strongest claim the data
  bears.
File: skills/marketing-analyst/frameworks/stakeholder-challenge.md

### QB10: Who runs the tracking validation test order?
Expected: Whoever holds the client's tag access (the client's); the
agent writes the script and reads the evidence; the refresh must not fire
  purchase again.
File: skills/marketing-analyst/playbooks/tracking-audit.md

### QB11: Name one leading metric each for a clinic and a subscription
  retailer.
Expected: Clinic: attended rate of booked or cost per attended visit;
  retailer: early 60 to 90 day repeat or contribution per order.
File: skills/marketing-analyst/frameworks/cohort-ltv-funnel.md

### QB12: Can the agent build in Tableau or QuickSight?
Expected: No; it writes the page map, dictionary, fields and layout
  and the client's analyst builds; same checks apply.
File: skills/marketing-analyst/frameworks/dashboard-tool.md
