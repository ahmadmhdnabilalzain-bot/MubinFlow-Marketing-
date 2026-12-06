# Template: ranking-report

Artifact `ranking-report`: monthly organic search ranking and traffic
report. Built with [the report playbook](../playbooks/monitoring-report.md).
The client reads the first page; the second is for the team.

## Structure

### 1. Headline (five lines maximum)
- Non-brand organic clicks versus last month and the same month last
  year; organic conversions or leads; the one thing that moved the number;
  the one risk; the decision needed from the client, if any.

### 2. Scorecard
- Per KPI: this month, last month, same month last year, target, status.
  KPIs: non-brand clicks, impressions, average position for tracked
  non-brand terms, share of search where measured, organic conversions,
  indexed valid pages, Core Web Vitals pass rate by URL group, referring
  domains gained that month (quality-checked).

### 3. What changed and why
- Each movement above 15 per cent that has a cause: change shipped,
  update, seasonality, competitor, tracking. State the evidence, and say
  "cause not established" when it is not.

### 4. Work shipped and its early read
- Changes released with dates (from the change log) and the first read of
  each against its decision rule. Do not claim an effect inside the
  measurement window.

### 5. Rankings
- Tracked keywords by cluster: position, change, URL, SERP features owned
  or lost. Local pack and map positions listed separately by language.

### 6. Local and reviews (if local)
- Business Profile views, calls, direction requests, review count and
  rating, reply rate, new review velocity.

### 7. Links and mentions
- Links won, outreach status, lost links worth recovering.

### 8. Risks and technical health
- Indexing errors, crawl issues, speed regressions, penalties or manual
  actions (state "none shown in Search Console").

### 9. Next month
- Three to five actions in order, with owners, and what the client must
  approve or provide.

### 10. Method note
- Data sources and date ranges, tracker location and device settings,
  anything that changed in how data is collected.
