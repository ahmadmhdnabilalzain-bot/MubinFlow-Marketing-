# Table 1: every document hand-over, and the row that covers it

The independent reader's third search, part one, over `org/artifacts.json`
at 9b275577. Built by script from that file and the needs of the app's
lifecycle rows. It reads lists and rules; it is not a run.

- `hand-over:` the reader is given a task for a document that needs this
  one (in brackets; `+n` more). Row `hand-over`, not yet built.
- `review-point/return:` the reader only reviews or signs it. Rows
  `review-point` and `return`, not yet built.
- `NO ROW:` the list names a reader, but no step hands them the document,
  so there is no moment at which they could confirm it. The `hand-over`
  row covers them in words only. They may read it with the read tools.
- `*` the reader gets it through a need but `consumers` does not name them.
- `~` the need is conditional or cited only: the task made for the reader
  does not list the document (`builtFrom` carries plain `needs` only).

Counts of listed readers: 355 in all; 134 hand-over;
32 review or sign only; 167 in the app with no step; 22 on
documents not made in the app. Readers with a need but not listed: 26.
Listed hand-overs marked `~`: 45.

```text
proposal-draft <- managing-director [not in the app]
  NO ROW: client-onboarding, account-manager
proposal <- managing-director [not in the app]
  NO ROW: account-manager, client-onboarding, operations-manager
security-questionnaire-answers <- operations-manager [not in the app]
  NO ROW: account-manager, managing-director
client-brief <- client-onboarding
  hand-over: arabic-editor* (arabic-brand-sheet),
    social-media-manager* (assessment-social), copywriter* (assessment-copy),
    graphic-designer* (assessment-design),
    seo-specialist* (assessment-search), ppc-specialist* (assessment-paid),
    cro-specialist* (assessment-conversion),
    crm-email-specialist* (assessment-lifecycle),
    web-developer* (assessment-website), marketing-strategist* (win-plan),
    account-manager* (agency-recommendation),
    marketing-analyst* (measurement-plan), project-manager* (project-plan),
    creative-director* (website-concept), logo-designer* (logo-brief)
  NO ROW: all
access-checklist <- client-onboarding
  hand-over: marketing-analyst (measurement-plan), seo-specialist (seo-audit),
    crm-email-specialist (lifecycle-map)
  NO ROW: web-developer, ppc-specialist, social-media-manager,
    operations-manager
onboarding-pack <- client-onboarding
  hand-over: project-manager (project-plan)
  review-point/return: account-manager
  NO ROW: operations-manager
resource-confirmation <- operations-manager [not in the app]
  NO ROW: project-manager, account-manager, managing-director
arabic-brand-sheet <- arabic-editor
  hand-over: copywriter~ (copy-deliverable +1),
    graphic-designer~ (design-deliverable),
    social-media-manager~ (content-calendar +1),
    creative-director~ (brand-guidelines +2),
    film-editor~ (video-deliverable), community-manager~ (community-rules),
    generation-specialist~ (generation-plan),
    film-producer~ (production-plan), cro-specialist~ (landing-page-spec),
    logo-designer~ (logo-routes), marketing-analyst~ (client-report)
  NO ROW: crm-email-specialist, ppc-specialist, account-manager,
    sound-designer
assessment-social <- social-media-manager
  hand-over: account-manager (agency-recommendation),
    marketing-strategist (win-plan)
assessment-copy <- copywriter
  hand-over: account-manager (agency-recommendation),
    marketing-strategist (win-plan)
assessment-design <- graphic-designer
  hand-over: account-manager (agency-recommendation),
    marketing-strategist (win-plan)
assessment-arabic <- arabic-editor
  hand-over: account-manager (agency-recommendation),
    marketing-strategist (win-plan)
assessment-search <- seo-specialist
  hand-over: account-manager~ (agency-recommendation),
    marketing-strategist (win-plan)
assessment-paid <- ppc-specialist
  hand-over: account-manager~ (agency-recommendation),
    marketing-strategist (win-plan)
assessment-conversion <- cro-specialist
  hand-over: account-manager~ (agency-recommendation),
    marketing-strategist (win-plan)
assessment-lifecycle <- crm-email-specialist
  hand-over: account-manager~ (agency-recommendation),
    marketing-strategist (win-plan)
assessment-website <- web-developer
  hand-over: account-manager (agency-recommendation +1),
    marketing-strategist (win-plan), creative-director~ (website-concept +1)
win-plan <- marketing-strategist
  hand-over: account-manager~ (agency-recommendation)
  review-point/return: trend-analyst
agency-recommendation <- account-manager
  hand-over: marketing-analyst* (measurement-plan),
    graphic-designer* (design-deliverable), film-editor* (rough-cut)
  review-point/return: marketing-strategist
cost-model <- costing-analyst [not in the app]
  NO ROW: account-manager, managing-director, project-manager
research-dossier <- marketing-strategist
  hand-over: creative-director (brand-guidelines +2),
    seo-specialist (keyword-map), ppc-specialist (paid-media-plan),
    trend-analyst (trend-watch)
  NO ROW: performance-lead, copywriter
competitor-watch <- marketing-strategist
  NO ROW: social-media-manager, creative-director, ppc-specialist,
    performance-lead, copywriter
marketing-strategy <- marketing-strategist
  hand-over: project-manager (project-plan),
    creative-director (brand-guidelines +3),
    performance-lead (budget-allocation),
    social-media-manager (content-calendar), seo-specialist (keyword-map),
    ppc-specialist (paid-media-plan), cro-specialist (cro-audit +1),
    crm-email-specialist (lifecycle-map),
    marketing-analyst~ (measurement-plan),
    community-manager (community-rules), arabic-editor~ (arabic-brand-sheet),
    account-manager* (agency-recommendation)
roadmap-90d <- marketing-strategist
  hand-over: project-manager (project-plan), account-manager (request-routing)
content-pillars <- marketing-strategist
  hand-over: creative-director (creative-direction +1),
    social-media-manager (content-calendar +1), project-manager (project-plan)
  NO ROW: copywriter
measurement-plan <- marketing-analyst
  hand-over: web-developer (landing-page-build +2),
    ppc-specialist (paid-media-plan +1), seo-specialist (seo-audit +1),
    crm-email-specialist (lifecycle-map), marketing-strategist (roadmap-90d),
    cro-specialist (landing-page-spec), social-media-manager (social-report)
  NO ROW: performance-lead
budget-allocation <- performance-lead
  hand-over: ppc-specialist (paid-media-plan),
    marketing-analyst~ (measurement-plan)
  NO ROW: seo-specialist, crm-email-specialist, account-manager
project-plan <- project-manager
  NO ROW: all
status-report <- project-manager
  hand-over: account-manager (client-update)
  NO ROW: operations-manager
task-log <- project-manager
  NO ROW: operations-manager, marketing-analyst
work-request <- account-manager
  hand-over: creative-director~ (creative-direction +1)
  NO ROW: project-manager, performance-lead
request-routing <- account-manager
  review-point/return: managing-director
  NO ROW: project-manager, operations-manager
brand-guidelines <- creative-director
  hand-over: graphic-designer (design-deliverable),
    copywriter (copy-deliverable), social-media-manager (content-calendar +1),
    generation-specialist~ (website-concept-pictures +1),
    community-manager (community-rules),
    creative-director (creative-direction +2),
    business-kit-designer (business-kit)
  NO ROW: web-developer, film-editor, sound-designer, colourist, film-producer
creative-direction <- creative-director
  hand-over: copywriter (copy-deliverable),
    graphic-designer (design-deliverable)
  NO ROW: social-media-manager, film-producer
creative-brief <- creative-director
  hand-over: copywriter (copy-deliverable),
    graphic-designer (design-deliverable), film-producer (production-plan),
    social-media-manager (video-brief)
  NO ROW: generation-specialist, film-editor, sound-designer
review-decision <- creative-director
  NO ROW: copywriter, graphic-designer, social-media-manager, film-producer,
    film-editor, colourist, sound-designer, compositor, account-manager
disclosure-record <- quality-reviewer
  NO ROW: creative-director, social-media-manager
copy-deliverable <- copywriter
  hand-over: graphic-designer~ (design-deliverable),
    social-media-manager (video-brief +1), ppc-specialist (campaign-build),
    web-developer~ (landing-page-build), film-editor~ (video-deliverable)
  review-point/return: creative-director
  NO ROW: crm-email-specialist, seo-specialist
design-deliverable <- graphic-designer
  hand-over: social-media-manager (publishing-log),
    ppc-specialist~ (campaign-build), web-developer~ (landing-page-build)
  NO ROW: crm-email-specialist
production-plan <- film-producer
  hand-over: generation-specialist (generation-plan),
    film-editor (rough-cut +1)
  review-point/return: creative-director
  NO ROW: social-media-manager, account-manager, compositor, colourist,
    sound-designer
```

Continued in `closed-loop-handovers-2.md`.
