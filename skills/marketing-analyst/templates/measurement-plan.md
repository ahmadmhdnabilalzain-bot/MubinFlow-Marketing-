# Template: measurement-plan

Artifact id `measurement-plan`. Produced by the Marketing Analyst,
signed off by the Account Manager. Built with the
[measurement plan playbook](../playbooks/measurement-plan.md).

## Structure

### 1. Header
- Client, version, date, author, sign-off status. One line each.
- Reporting currency (AED), time zone (Gulf Standard Time), week start.

### 2. Business goal and decision list
- The goal as the client states it, with number and deadline.
- The three to five decisions this data must support (for example "stop
  or scale Meta prospecting"). A KPI with no decision behind it is cut.

### 3. KPI tree
- North-star outcome (AED revenue, booked jobs, qualified leads).
- Two to four drivers beneath it, then channel metrics beneath those.
- For each KPI: definition, formula, source system, refresh cadence,
  owner, target and the target's basis (judgment, history, benchmark).
- Mark each metric `outcome`, `driver` or `diagnostic`.

### 4. Conversion and event map
- Table of events: name, trigger, parameters, key event yes/no, value,
  system that records it, who builds it, test method.
- Offline and phone/WhatsApp outcomes: how each is captured (call
  tracking, click-to-chat parameter, CRM stage, manual log) and the
  expected undercount.

### 5. Campaign parameter rules
- UTM schema: allowed values per parameter, case rule, separators,
  who creates links, where the register lives. Link to the shared
  [measurement](../../measurement/SKILL.md) pack for definitions.

### 6. Data sources and joins
- Per source: account id, access holder, export or API route, refresh,
  lag, known limits. Join keys and the currency and time-zone rule.

### 7. Attribution stance
- Which number answers which question (platform vs analytics vs CRM).
- Accepted tolerance between sources, from the
  [platform vs analytics framework](../frameworks/platform-vs-analytics.md).

### 8. Consent, privacy and retention
- Consent banner behaviour, modelling expected, retention setting,
  personal-data rule for reports.

### 9. Reporting rhythm
- Weekly, monthly, alert rules, recipients, sign-off route.

### 10. Known gaps and risks
- What cannot be measured, estimated size, plan to close it, date.

### 11. Build list
- Ordered tasks to implement, owner, due date, how each is verified.
