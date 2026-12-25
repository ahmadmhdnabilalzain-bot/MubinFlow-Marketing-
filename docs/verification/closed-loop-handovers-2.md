# Table 1, continued: document hand-overs

The key is at the top of `closed-loop-handovers.md`.

```text
generation-plan <- generation-specialist
  hand-over: film-editor~ (rough-cut), graphic-designer~ (design-deliverable)
  NO ROW: compositor, sound-designer, colourist, web-developer
rough-cut <- film-editor
  hand-over: colourist (grade-pass), sound-designer (sound-pass),
    compositor (composite-pass)
  NO ROW: quality-reviewer
grade-pass <- colourist
  hand-over: film-editor (video-deliverable)
  NO ROW: quality-reviewer
sound-pass <- sound-designer
  hand-over: film-editor (video-deliverable)
  NO ROW: quality-reviewer
composite-pass <- compositor
  hand-over: film-editor~ (video-deliverable)
  NO ROW: quality-reviewer
video-deliverable <- film-editor
  review-point/return: social-media-manager
  NO ROW: ppc-specialist, crm-email-specialist, web-developer
content-calendar <- social-media-manager
  hand-over: account-manager* (agency-recommendation)
  NO ROW: copywriter, graphic-designer, project-manager
trend-watch <- trend-analyst
  NO ROW: social-media-manager, creative-director, copywriter
video-brief <- social-media-manager
  hand-over: film-producer~ (production-plan)
  NO ROW: graphic-designer, copywriter, film-editor
community-rules <- community-manager
  review-point/return: account-manager
publishing-log <- social-media-manager
  NO ROW: marketing-analyst
engagement-log <- community-manager
  hand-over: social-media-manager~ (social-report)
  review-point/return: account-manager
  NO ROW: marketing-analyst
seo-audit <- seo-specialist
  NO ROW: web-developer, copywriter
keyword-map <- seo-specialist
  hand-over: ppc-specialist~ (paid-media-plan +1)
  NO ROW: copywriter, marketing-strategist
seo-change-set <- seo-specialist
  NO ROW: web-developer, copywriter
paid-media-plan <- ppc-specialist
  NO ROW: graphic-designer, copywriter, marketing-analyst
campaign-build <- ppc-specialist
  review-point/return: marketing-analyst
cro-audit <- cro-specialist
  NO ROW: web-developer, graphic-designer, copywriter
experiment-plan <- cro-specialist
  NO ROW: web-developer, ppc-specialist, crm-email-specialist,
    marketing-analyst, copywriter, graphic-designer
landing-page-spec <- cro-specialist
  hand-over: web-developer (landing-page-build +1)
  NO ROW: copywriter, graphic-designer, operations-manager
landing-page-build <- web-developer
  hand-over: generation-specialist*~ (generation-plan)
  review-point/return: seo-specialist, cro-specialist
  NO ROW: ppc-specialist, marketing-analyst, performance-lead
qa-report <- web-developer
  hand-over: project-manager (website-launch)
  review-point/return: cro-specialist, seo-specialist
  NO ROW: ppc-specialist, marketing-analyst, performance-lead
website-brief <- account-manager
  hand-over: creative-director~ (website-concept),
    web-developer (website-build)
  review-point/return: marketing-strategist
  NO ROW: seo-specialist, cro-specialist
website-concept <- creative-director
  hand-over: copywriter (website-copy),
    generation-specialist (website-concept-pictures)
  NO ROW: graphic-designer, web-developer, cro-specialist
concept-cards <- creative-director
  hand-over: generation-specialist (card-preview)
  NO ROW: account-manager
card-preview <- generation-specialist
  NO ROW: creative-director, account-manager
concept-preview <- generation-specialist
  review-point/return: creative-director
  NO ROW: account-manager
website-copy <- copywriter
  hand-over: web-developer (website-build), graphic-designer (website-design)
  NO ROW: seo-specialist, cro-specialist
website-concept-pictures <- generation-specialist
  hand-over: account-manager (website-motion-choice)
  review-point/return: creative-director
  NO ROW: graphic-designer, web-developer, copywriter
website-visuals <- generation-specialist
  hand-over: web-developer (website-build), graphic-designer (website-design)
  NO ROW: seo-specialist
website-design <- graphic-designer
  hand-over: web-developer (website-motion +1)
  review-point/return: creative-director
  NO ROW: copywriter
council-record <- creative-director
  hand-over: generation-specialist (concept-preview)
  review-point/return: quality-reviewer
  NO ROW: marketing-strategist
website-motion-choice <- account-manager
  hand-over: web-developer (website-motion +1)
  review-point/return: creative-director
  NO ROW: graphic-designer
website-motion <- web-developer
  review-point/return: cro-specialist, quality-reviewer
  NO ROW: seo-specialist, performance-lead
website-build <- web-developer
  hand-over: project-manager (website-launch)
  review-point/return: seo-specialist, cro-specialist
  NO ROW: ppc-specialist, marketing-analyst, performance-lead
website-launch <- project-manager
  NO ROW: account-manager, web-developer, seo-specialist, marketing-analyst,
    performance-lead
lifecycle-map <- crm-email-specialist
  NO ROW: copywriter, graphic-designer, marketing-analyst
optimisation-plan <- performance-lead
  hand-over: cro-specialist (experiment-plan +1)
  NO ROW: seo-specialist, ppc-specialist, crm-email-specialist,
    account-manager, project-manager, web-developer
learning-log <- marketing-analyst
  NO ROW: marketing-strategist, creative-director, copywriter,
    graphic-designer, social-media-manager, ppc-specialist, account-manager
performance-dashboard <- marketing-analyst
  hand-over: performance-lead (optimisation-plan)
  review-point/return: account-manager
performance-report <- marketing-analyst
  hand-over: account-manager (client-update),
    performance-lead (optimisation-plan), cro-specialist (cro-audit)
  NO ROW: marketing-strategist
social-report <- social-media-manager
  hand-over: marketing-analyst~ (performance-report)
  review-point/return: account-manager
ranking-report <- seo-specialist
  hand-over: marketing-analyst~ (performance-report),
    performance-lead~ (optimisation-plan)
  NO ROW: account-manager
paid-report <- ppc-specialist
  hand-over: marketing-analyst~ (learning-log +2),
    performance-lead~ (optimisation-plan)
  NO ROW: account-manager
lifecycle-report <- crm-email-specialist
  hand-over: marketing-analyst~ (learning-log +2),
    performance-lead~ (optimisation-plan)
client-report <- marketing-analyst
  review-point/return: account-manager, managing-director
effectiveness-case <- marketing-analyst [not in the app]
  NO ROW: account-manager, performance-lead
client-update <- account-manager
  NO ROW: project-manager, marketing-strategist
account-plan <- account-manager [not in the app]
  NO ROW: managing-director
escalation <- account-manager
  NO ROW: managing-director
ops-review <- operations-manager [not in the app]
  NO ROW: managing-director, project-manager
usage-report <- operations-manager
  hand-over: project-manager (website-launch +1),
    seo-specialist* (seo-change-set), ppc-specialist* (campaign-build),
    web-developer* (landing-page-build), business-kit-designer* (business-kit)
  review-point/return: managing-director
  NO ROW: costing-analyst, account-manager
sop <- operations-manager
  NO ROW: all
agency-scorecard <- managing-director [not in the app]
  NO ROW: operations-manager, account-manager, creative-director,
    performance-lead
service-plan <- project-manager
  hand-over: account-manager~ (request-routing)
  review-point/return: operations-manager
  NO ROW: costing-analyst, logo-designer
service-update <- project-manager
  review-point/return: account-manager
logo-brief <- logo-designer
  hand-over: creative-director~ (brand-guidelines)
  review-point/return: arabic-editor
  NO ROW: graphic-designer
logo-routes <- logo-designer
  hand-over: creative-director~ (brand-guidelines +1),
    graphic-designer~ (design-deliverable),
    business-kit-designer (business-kit),
    generation-specialist*~ (website-concept-pictures)
business-kit <- business-kit-designer
  NO ROW: account-manager, graphic-designer
meeting-notes <- project-manager
  NO ROW: all
```
