// The table of ways-out.test.ts.

/** Way out: the test file and title that prove the hold. */
export const PROVEN: Record<string, [string, string]> = {
  "apps/web/src/app/ads-preview/[order]/[plan]/page.tsx":
    ["apps/web/tests/pieces-talk.test.ts",
      "the ads preview keeps what was approved"],
  "packages/marketing/src/marketing/services/client-send.ts":
    ["packages/marketing/tests/marketing/services/talk-doors-matrix.test.ts",
      "a delivery message"],
  "packages/marketing/src/marketing/services/worker-one.ts":
    ["packages/marketing/tests/marketing/services/talk-doors-matrix.test.ts",
      "an ad launch"],
  "packages/marketing/src/marketing/services/worker-carry.ts":
    ["packages/marketing/tests/marketing/services/talk-doors-matrix.test.ts",
      "an ad launch"],
  "packages/marketing/src/marketing/services/billing-charge.ts":
    ["packages/marketing/tests/marketing/services/held-payment.test.ts",
      "waits, goes by itself"],
  "packages/marketing/src/marketing/services/orchestrator-seat-release.ts":
    ["packages/marketing/tests/marketing/services/talk-doors-matrix.test.ts",
      "a seat's release"],
  "packages/marketing/src/marketing/services/queue-document.ts":
    ["packages/marketing/tests/marketing/services/talk-doors.test.ts",
      "the client's release of a document"],
  "packages/marketing/src/marketing/services/zip-deliver.ts":
    ["packages/marketing/tests/marketing/zip-delivery.test.ts",
      "holds the zip"],
  "packages/worker-service/src/silence.ts":
    ["packages/worker-service/tests/silence-talk.test.ts",
      "never while a talk"],
  "packages/worker-service/src/piece-mail.ts":
    ["packages/worker-service/tests/silence-talk.test.ts",
      "piece/design-deliverable/"],
  "packages/worker-service/src/ads-order.ts":
    ["packages/worker-service/tests/review-talk-hold.test.ts",
      "nothing is shown, built or asked"],
  "packages/site-deploy/src/scheduler.ts":
    ["packages/site-deploy/tests/talk-handover.test.ts",
      "is held while a talk"],
  "packages/host-prod/src/publish-gate.ts":
    ["packages/host-prod/tests/publish-gate.test.ts",
      "sends nothing while a talk"],
  "packages/host-prod/src/ads-replies-door.ts":
    ["packages/host-prod/tests/replies-talk.test.ts",
      "asks first"],
  "tools/lib/site-launch-step.mjs":
    ["tools/site-launch-talk.test.mjs",
      "is held by"],
  "apps/web/src/app/api/file/[client]/[...ref]/route.ts":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/api/file/[client]/[...ref]\""],
  "apps/web/src/app/api/team-film/route.ts":
    ["apps/web/tests/team-order-film.test.ts",
      "serves nobody else, and no other file"],
  "apps/web/src/app/api/shared/[token]/route.ts":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/api/file/[client]/[...ref]\""],
  "apps/web/src/app/client/documents/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/documents\""],
  "apps/web/src/app/client/finish/[job]/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/api/file/[client]/[...ref]\""],
  "apps/web/src/app/client/job/[job]/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"the job page's scene card\""],
  "apps/web/src/app/client/job/[job]/concepts/page.tsx":
    ["apps/web/tests/concept-talk.test.ts",
      "shows none, serves none"],
  "apps/web/src/app/client/job/[job]/concepts/image/[concept]/route.ts":
    ["apps/web/tests/concept-talk.test.ts",
      "shows none, serves none"],
  "apps/web/src/app/client/logo/[order]/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/logo/[order]\""],
  "apps/web/src/app/client/logo/[order]/idea/[id]/route.ts":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/logo/[order]/idea/[id]\""],
  "apps/web/src/app/client/messages/piece/[order]/[piece]/route.ts":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/messages/piece/[order]/[piece]\""],
  "apps/web/src/app/client/month/[order]/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/month/[order]\""],
  "apps/web/src/app/client/piece/[id]/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/piece/[id]\""],
  "apps/web/src/app/client/preview/[job]/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/preview/[job]\""],
  "apps/web/src/app/client/preview/[job]/tile/route.ts":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/preview/[job]/tile\""],
  "apps/web/src/app/client/study/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/study\""],
  "apps/web/src/app/client/tune/[job]/route.ts":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/tune/[job]\""],
  "apps/web/src/app/client/waiting/page.tsx":
    ["apps/web/tests/made-unpaid.test.ts",
      "\"/client/waiting's documents\""],
};

/** Ways that ask, with no call-level proof yet. */
export const ASKS_ONLY: Record<string, string> = {
  "packages/marketing/src/marketing/services/queue-expert.ts":
    "an expert release: checked in its source by talk-doors-walk, no"
      + " call of its own",
};

/** Ways that hand out no work: why. */
export const NO_WORK: Record<string, string> = {
  "apps/web/src/app/client/messages/pack/[order]/route.ts":
    "a pack already handed over, which waited on every talk: signed out "
    + "401, not a client 403, another client's or none filed 404",
  "apps/web/src/app/client/messages/report/[order]/route.ts":
    "sends no file, a redirect to the client's own order page: signed out "
    + "401, anyone else and no report 404",
  "apps/web/src/app/sign/orders/[id]/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/sign/orders/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/team/queue/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/team/queue/item/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/decide/lessons/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/decide/support/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/quality/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/agents/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/orders/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/orders/[order]/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/costs/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/standing/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/rules/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/health/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/support/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/clients/[client]/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/clients/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/reports/file/route.ts":
    "the team's own screens always show",
  "apps/web/src/app/owner/reports/page.tsx":
    "the team's own screens always show",
  "apps/web/src/app/owner/reports/schedule/route.ts":
    "the team's own screens always show",
  "apps/web/src/app/invoices/[client]/page.tsx":
    "money and orders, no work",
  "apps/web/src/app/invoices/[client]/[number]/route.ts":
    "money and orders, no work",
  "apps/web/src/app/checkout/[client]/page.tsx":
    "money and orders, no work",
  "apps/web/src/app/checkout/hosted/[session]/page.tsx":
    "money and orders, no work",
  "apps/web/src/app/start/social/page.tsx":
    "money and orders, no work",
  "apps/web/src/app/start/page.tsx":
    "money and orders, no work",
  "apps/web/src/app/start/seo/page.tsx":
    "money and orders, no work",
  "apps/web/src/app/start/ads/page.tsx":
    "money and orders, no work",
  "apps/web/src/app/sign-up/page.tsx":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/away/route.ts":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/sign-back/route.ts":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/sign-in/page.tsx":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/unsubscribe/[id]/page.tsx":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/support/page.tsx":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/page.tsx":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/gallery/page.tsx":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/health/route.ts":
    "sign-in, sign-up and public pages, no work",
  "apps/web/src/app/site/[client]/[...path]/route.ts":
    "the client's live public pages and their forms",
  "apps/web/src/app/forms/[site]/[form]/route.ts":
    "the client's live public pages and their forms",
  "apps/web/src/app/client/account/page.tsx":
    "the client's own details and answers",
  "apps/web/src/app/client/profile/page.tsx":
    "the client's own details and answers",
  "apps/web/src/app/client/setup/page.tsx":
    "the client's own details and answers",
  "apps/web/src/app/client/questions/page.tsx":
    "the client's own details and answers",
  "apps/web/src/app/client/brief/page.tsx":
    "the client's own details and answers",
  "apps/web/src/app/client/connect/[id]/go/route.ts":
    "the client's own accounts and settings",
  "apps/web/src/app/client/connect/[id]/page.tsx":
    "the client's own accounts and settings",
  "apps/web/src/app/client/connect/[id]/return/route.ts":
    "the client's own accounts and settings",
  "apps/web/src/app/client/connect/google-ads-account/page.tsx":
    "the client's own accounts and settings",
  "apps/web/src/app/client/connect/tiktok-ads-account/go/route.ts":
    "the client's own accounts and settings",
  "apps/web/src/app/client/connect/tiktok-ads-account/page.tsx":
    "the client's own accounts and settings",
  "apps/web/src/app/client/connect/posting/return/route.ts":
    "the client's own accounts and settings",
  "apps/web/src/app/client/connect/tiktok-ads-account/return/route.ts":
    "the client's own accounts and settings",
  "apps/web/src/app/client/connect/zernio/return/route.ts":
    "the client's own accounts and settings",
  "apps/web/src/app/client/tiktok/page.tsx":
    "the client's own accounts and settings",
  "apps/web/src/app/client/commerce/page.tsx":
    "the client's own accounts and settings",
  "apps/web/src/app/client/ads-figures/page.tsx":
    "figures and lessons, no work",
  "apps/web/src/app/client/figures/page.tsx":
    "figures and lessons, no work",
  "apps/web/src/app/client/learnt/page.tsx":
    "figures and lessons, no work",
  "apps/web/src/app/client/page.tsx":
    "order state and money, no work",
  "apps/web/src/app/client/orders/page.tsx":
    "order state and money, no work",
  "apps/web/src/app/client/plan/page.tsx":
    "order state and money, no work",
  "apps/web/src/app/client/upload/route.ts":
    "takes in, hands nothing out",
  "apps/web/src/app/client/upload/finish/route.ts":
    "takes in, hands nothing out",
  "apps/web/src/app/client/upload/[token]/route.ts":
    "takes in, hands nothing out",
  "apps/web/src/app/api/pay/callback/route.ts":
    "takes in, hands nothing out",
  "apps/web/src/app/client/model/[job]/route.ts":
    "the client's own 3D model",
  "apps/web/src/app/client/messages/page.tsx":
    "messages already sent; each was held at its door",
  "apps/web/src/app/client/chat/page.tsx":
    "messages already sent, and cards that ask on their own road",
  "apps/web/src/app/client/talk/route.ts":
    "an answer in a live chat",
  "apps/web/src/app/client/messages/download/[job]/[version]/route.ts":
    "a delivered version stays with the client",
  "apps/web/src/app/client/job/[job]/guide/route.ts":
    "set-up instructions of a delivered job, none of the made work (5ei)",
  "apps/web/src/app/api/v1/[...path]/route.ts":
    "the app's road to the same server functions",
};
