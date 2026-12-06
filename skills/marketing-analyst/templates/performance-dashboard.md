# Template: performance-dashboard

Artifact id `performance-dashboard`: the dashboard specification.
Signed off by the Account Manager. Built with the
[dashboard playbook](../playbooks/dashboard-build.md).

## Structure

### 1. Purpose and audience
- Audience (client owner, Account Manager, channel specialist), the
  question each page answers, and the decision it supports.

### 2. Page map
- One block per page: title, question answered, the one number at the
  top, the visuals in reading order, default date range, filters.
- Page 1 is the outcome page. Channel pages follow. A data-health page
  sits last.

### 3. Metric dictionary
- Per metric: name as shown (English and Arabic), definition, formula,
  source, calculated field text if any, number format, comparison basis.

### 4. Data model
- Sources, connectors, refresh route, blend or join keys, extract or
  live, expected freshness, row limits, owner of each connection.

### 5. Visual spec
- Per visual: type, metric, dimension, sort, colour rule, target line,
  annotation rule. Reason for the chart type in five words.

### 6. Interactivity and access
- Filters and defaults, language toggle, who can view and edit,
  share method, personal-data rule.

### 7. Quality rules
- Reconciliation checks against the platforms, tolerance, the data
  health tiles and what turns them red.

### 8. Maintenance
- Refresh owner, review cadence, change log, retirement rule.
