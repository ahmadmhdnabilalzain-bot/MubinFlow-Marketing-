// Every artifact is either put in front of people, through a door that
// checks it (LEDGER 5dq), or stays with the client and the agency. A
// new artifact has to be listed here, or the test fails.

/** Published: the artifact, and the file whose writer calls the door. */
export const PUBLISHED: Record<string, string> = {
  "website-build": "site-publish.ts",
  "website-launch": "site-publish.ts",
  "campaign-build": "ads-maker.ts",
  "content-calendar": "publish-gate.ts",
  "copy-deliverable": "publish-gate.ts",
  "design-deliverable": "publish-gate.ts",
  "video-deliverable": "publish-gate.ts",
  "publishing-log": "publish-gate.ts",
  "business-kit": "logo-host.ts",
  "seo-change-set": "search-doors.ts",
};

const list = (ids: string) => ids.trim().split(/\s+/);

/** Not published, with the reason. */
export const NOT_PUBLISHED: Record<string, string[]> = {
  "a study, plan, brief or record the agency works from": list(`
    client-brief access-checklist onboarding-pack arabic-brand-sheet
    research-dossier competitor-watch marketing-strategy roadmap-90d
    content-pillars measurement-plan budget-allocation project-plan
    task-log work-request request-routing brand-guidelines
    creative-direction creative-brief review-decision disclosure-record
    production-plan generation-plan trend-watch video-brief
    community-rules engagement-log keyword-map paid-media-plan
    website-brief council-record optimisation-plan learning-log sop
    logo-brief meeting-notes`),
  "a step toward a piece that is published under another name": list(`
    rough-cut grade-pass sound-pass composite-pass website-concept
    concept-cards card-preview concept-preview website-copy
    website-concept-pictures website-visuals website-design
    website-motion-choice website-motion logo-routes`),
  "a report or proposal sent to the client only": list(`
    assessment-social assessment-copy assessment-design
    assessment-arabic assessment-search assessment-paid
    assessment-website win-plan agency-recommendation status-report
    seo-audit cro-audit qa-report performance-dashboard
    performance-report social-report ranking-report paid-report
    client-report client-update escalation usage-report`),
};
