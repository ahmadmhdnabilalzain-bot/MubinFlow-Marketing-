# Verification note: social-media-manager

Pack: `skills/social-media-manager/`. Evals: `evals/social-media-manager/`.
Facts checked on 2026-12-06.

## What was built

- Router `SKILL.md`; 25 playbooks (14 jobs and 11 platforms), 14
  frameworks, 6 templates, 6 examples on four fixture clients, 5
  checklists, `uae.md`, `tools.md`, `sources.md` (36 source families).
- Evals: 11 scenarios and a rubric with senior tells.

## Coverage map

- Job 1 platform strategy: `playbooks/platform-strategy.md`.
- Job 2 calendar: `playbooks/monthly-calendar.md`, template and example.
- Job 3 video brief: `playbooks/video-brief.md`, template, example.
- Job 4 schedule and publish: `playbooks/schedule-and-publish.md`.
- Job 5 community: `playbooks/community-management.md`,
  `frameworks/response-matrix.md`, template, example.
- Job 6 trends: `playbooks/trend-monitoring.md`.
- Job 7 creators: `playbooks/creator-collaboration.md`,
  `frameworks/creator-scoring.md`.
- Job 8 crisis: `playbooks/crisis.md`, `frameworks/crisis-severity.md`.
- Job 9 weekly report: `playbooks/weekly-report.md`.
- Job 10 profiles and search: `playbooks/profile-and-search.md`.
- Job 11 boosting: `playbooks/boost-handoff.md`.
- Platform playbooks: eleven `playbooks/platform-*.md` files.
- Topic map: matrix, hooks, best time, engagement, DMs, UGC and
  advocacy, hashtags, metrics, API limits, brand safety and AI labels,
  repurposing, sign-off: matching files under `frameworks/` and
  `playbooks/`.
- UAE angle: `uae.md`, `frameworks/bilingual-posting.md`.
- Tools: `tools.md`.

## Check results

- `node tools/validate-pack.mjs skills/social-media-manager`: pass.
- `node tools/check-lines.mjs`: pass.
- Links to shared packs are deferred until those packs merge.

## What remains

- Source families: the standard caps `sources.md` at 300 lines, which
  holds about 36 source blocks. Related pages from one publisher are
  grouped under one id; the page-level list is below.
- Items tagged `[unverified]` in the pack could not be confirmed on an
  opened page: Instagram creation limits and caption limits, Business
  Suite scheduling horizon, advertiser permit terms on the official
  page, giveaway permit rules, WhatsApp Channel API, Snapchat UAE
  audience figures.
- Platform limits and prices change; re-verify before relying on them.
- The reference plugin `social-media-skills` was not installed in this
  session, so coverage came from the brief's topic map.

## Page-level sources by family

### S1: Buffer public API documentation and API limits
- Buffer API (developer home): https://developers.buffer.com/
- Buffer API limits: https://developers.buffer.com/guides/api-limits.md

### S2: Sprout Social public API documentation
- Sprout Social public API docs: https://api.sproutsocial.com/docs/

### S3: Metricool and Blotato API documentation
- Basic Guide for API Integration: https://help.metricool.com/basic-guide-for-api-integration-r97af.md
- Blotato API start: https://help.blotato.com/api/start

### S4: Social listening tool pages: Meta, Google, Brandwatch, Meltwater
- Meta Content Library: https://transparency.meta.com/researchtools/meta-content-library
- Google Trends FAQ: https://support.google.com/trends/answer/4365533
- Brandwatch Consumer Research: https://www.brandwatch.com/products/consumer-research/
- Meltwater Arabic user interface: https://www.meltwater.com/en/blog/meltwater-arabic-user-interface

### S5: Social media benchmark studies: Rival IQ 2025, Socialinsider
- 2025 Social Media Industry Benchmark Report: https://www.rivaliq.com/blog/social-media-industry-benchmark-report/
- Social media benchmarks: https://www.socialinsider.io/social-media-benchmarks

### S6: Sprout Social insights: best times, response, crisis
- Best times to post on social media in 2026: https://sproutsocial.com/insights/best-times-to-post-on-social-media/
- Social response time: https://sproutsocial.com/insights/social-media-response-time/
- Social media customer service statistics: https://sproutsocial.com/insights/social-media-customer-service-statistics/
- Social media crisis plan: https://sproutsocial.com/insights/social-media-crisis-plan/

### S7: Influencer Marketing Benchmark Report 2026 and FTC Disclosures 101
- Influencer Marketing Benchmark Report 2026: https://influencermarketinghub.com/influencer-marketing-benchmark-report/
- Disclosures 101 for Social Media Influencers: https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers

### S8: Accessibility pages: Facebook alt text, W3C alt text, W3C bidi
- Facebook alt text help: https://www.facebook.com/help/214124458607871
- Alt decision tree: https://www.w3.org/WAI/tutorials/images/decision-tree/
- Unicode Bidirectional Algorithm basics: https://www.w3.org/International/articles/inline-bidi-markup/uba-basics

### S9: LinkedIn Help: posts, documents, photos, video, scheduling
- Post and share updates: https://www.linkedin.com/help/linkedin/answer/a528176
- Upload and share documents on LinkedIn: https://www.linkedin.com/help/linkedin/answer/a518909
- Share photos on LinkedIn: https://www.linkedin.com/help/lms/answer/a527229
- Video specifications for your LinkedIn Pages and Career Pages: https://www.linkedin.com/help/linkedin/answer/a1311816
- Scheduled posts for LinkedIn Pages: https://www.linkedin.com/help/linkedin/answer/a548192
- Today's actions for your LinkedIn Page: https://www.linkedin.com/help/linkedin/answer/a1619136

### S10: LinkedIn feed news, User Agreement and automation policy
- How LinkedIn Is Improving the Feed to Show More Relevant, Authentic Professional Content: https://news.linkedin.com/2026/ImprovingTheFeed
- LinkedIn User Agreement: https://www.linkedin.com/legal/user-agreement
- Prohibited software and extensions: https://www.linkedin.com/help/linkedin/answer/a1341387

### S11: LinkedIn API documentation (Microsoft Learn)
- Posts API: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api
- Community Management - Overview: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-overview
- LinkedIn API Rate Limiting: https://learn.microsoft.com/en-us/linkedin/shared/api-guide/concepts/rate-limits

### S12: X help and API documentation
- How to Post: https://help.x.com/en/using-x/how-to-post
- Pricing: https://docs.x.com/x-api/getting-started/pricing
- Post cap: https://docs.x.com/x-api/fundamentals/post-cap
- Automation rules: https://help.x.com/en/rules-and-policies/x-automation
- About Automated account labels: https://help.x.com/en/using-x/automated-account-labels

### S13: YouTube Help: Shorts, recommendations, AI disclosure, comments
- Get started creating YouTube Shorts: https://support.google.com/youtube/answer/10059070
- Search & discovery tips - Shorts: https://support.google.com/youtube/answer/11914225
- How YouTube recommendations work: https://support.google.com/youtube/answer/16089387
- Disclosing use of GenAI content: https://support.google.com/youtube/answer/14328491
- Add branded content restrictions & disclosure labels: https://support.google.com/youtube/answer/154235
- Learn about comment settings: https://support.google.com/youtube/answer/9483359

### S14: YouTube Data API: quota costs and videos.insert
- Quota costs and default quota: https://developers.google.com/youtube/v3/determine_quota_cost
- Method: videos.insert: https://developers.google.com/youtube/data/reference/rest/v3/videos/insert

### S15: Google Business Profile Help: posts, media, reviews, policy
- Create & manage posts on your Business Profile: https://support.google.com/business/answer/7662907
- Manage your Business Profile photos & videos: https://support.google.com/business/answer/6103862
- Tips to get more reviews: https://support.google.com/business/answer/3474122
- Prohibited & restricted content: https://support.google.com/business/answer/7400114

### S16: Google Business Profile APIs: local posts, setup, reviews
- Create Posts on Google (Business Profile APIs): https://developers.google.com/my-business/content/posts-data
- REST Resource: accounts.locations.localPosts: https://developers.google.com/my-business/reference/rest/v4/accounts.locations.localPosts
- Basic setup (Business Profile APIs): https://developers.google.com/my-business/content/basic-setup
- Work with review data: https://developers.google.com/my-business/content/review-data

### S17: Instagram Platform API docs: publishing, messaging, comments, limits
- Content Publishing (Instagram Platform): https://developers.facebook.com/docs/instagram-platform/content-publishing/
- Instagram Messaging API (Instagram Login): https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/messaging-api/
- Private Replies (Instagram Platform): https://developers.facebook.com/docs/instagram-platform/private-replies
- Comment Moderation (Instagram Platform): https://developers.facebook.com/docs/instagram-platform/comment-moderation
- Rate Limiting (Graph API): https://developers.facebook.com/docs/graph-api/overview/rate-limiting/

### S18: Instagram ranking and creator guidance pages
- Instagram Ranking Explained: https://about.instagram.com/blog/announcements/instagram-ranking-explained
- Rewarding original creators on Instagram: https://creators.instagram.com/blog/rewarding-original-creators-on-instagram
- Helping creators find new audiences (recommendations and originality): https://creators.instagram.com/recommendations-and-originality
- Recommendations on Instagram: what creators need to know: https://creators.instagram.com/blog/instagram-recommendations-eligibility-tips-creators
- Finding success on reels in 2025: https://creators.instagram.com/blog/the-latest-with-instagram
- Instagram for Creators FAQ: https://creators.instagram.com/faq?locale=en_US

### S19: Instagram will limit hashtags to five
- Instagram will limit hashtags to five: https://www.socialmediatoday.com/news/instagrams-implementing-new-limits-on-hashtag-use/808309/

### S20: Instagram feature announcements: Trial reels, Broadcast, Collabs
- Test content with non-followers using Trial reels: https://about.fb.com/news/2024/12/trial-reels-try-content-non-followers-first-see-what-perfoms-best/
- Instagram broadcast channels: https://about.instagram.com/blog/announcements/introducing-broadcast-channels
- Music and collabs on Instagram: https://about.fb.com/news/2023/08/music-and-collabs-on-instagram/

### S21: Threads, Pages and Facebook Reels API documentation
- Threads API overview: https://developers.facebook.com/docs/threads/overview
- Threads posts / reply management: https://developers.facebook.com/docs/threads/posts and /reply-management
- Posts (Pages API) and Page feed reference: https://developers.facebook.com/docs/pages-api/posts
- Reels Publishing API (Facebook Pages): https://developers.facebook.com/docs/video-api/guides/reels-publishing/

### S22: Meta newsroom: original creators on Facebook; AI labelling
- Rewarding original creators on Facebook: https://about.fb.com/news/2026/03/rewarding-original-creators-on-facebook/
- Our approach to labelling AI-generated content: https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/
- Labeling AI content: https://transparency.meta.com/governance/tracking-impact/labeling-ai-content/

### S23: WhatsApp Business Platform and Channels pages
- Pricing (WhatsApp Business Platform): https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
- Send messages (WhatsApp Cloud API): https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages
- About creating a WhatsApp Channel: https://faq.whatsapp.com/265055289421317

### S24: TikTok recommendation system pages
- Introduction to the TikTok recommendation system: https://www.tiktok.com/transparency/en/recommendation-system/
- How TikTok recommends videos #ForYou: https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you

### S25: TikTok for Developers: content posting API
- Content Sharing Guidelines: https://developers.tiktok.com/doc/content-sharing-guidelines
- Content Posting API reference: Direct Post: https://developers.tiktok.com/doc/content-posting-api-reference-direct-post
- Get Started: Direct Post: https://developers.tiktok.com/doc/content-posting-api-get-started
- Media Transfer Guide: https://developers.tiktok.com/doc/content-posting-api-media-transfer-guide

### S26: TikTok business help, branded content policy and AI labelling
- Branded Content Policy: https://www.tiktok.com/legal/page/global/bc-policy/en
- How to turn on the Commercial Content Disclosure setting: https://ads.tiktok.com/resources/help/article/how-to-turn-on-the-commercial-content-disclosure-setting-in-tiktok
- How to use the Commercial Music Library: https://ads.tiktok.com/help/article/how-to-use-the-commercial-music-library
- Partnering with industry to advance AI transparency and literacy: https://newsroom.tiktok.com/en-us/partnering-with-our-industry-to-advance-ai-transparency-and-literacy
- More ways to spot, shape and understand AI-generated content: https://newsroom.tiktok.com/more-ways-to-spot-shape-and-understand-ai-content?lang=en
- Manage comments in TikTok Ads Manager: https://ads.tiktok.com/help/article/manage-comments-tiktok-ads-manager
- About automatic messages for Business Accounts: https://ads.tiktok.com/help/article/navigate-auto-message-business-accounts?lang=en
- About TikTok One for advertisers: https://ads.tiktok.com/help/article/about-tiktok-one?lang=en

### S27: Snapchat pages: guidelines, monetisation, Public Profile and API
- Content Guidelines for Recommendation Eligibility: https://values.snap.com/policy/content-guidelines-recommendation-eligibility
- About Snapchat's Monetization Program: https://help.snapchat.com/hc/en-us/articles/14669003687444-About-Snapchat-s-Monetization-Program
- Profile Asset Management (Public Profile API): https://developers.snap.com/marketing-api/Public-Profile-API/ProfileAssetManagement
- Public Profile API Introduction: https://developers.snap.com/marketing-api/Public-Profile-API/Introduction
- Build your brand with Public Profiles: https://forbusiness.snapchat.com/public-profiles
- What features come with a Public Profile on Snapchat?: https://help.snapchat.com/hc/en-us/articles/7012318643220-What-features-come-with-a-Public-Profile-on-Snapchat

### S28: Pinterest Help, developer docs and creator guidance
- Pin specs (Pinterest product specs): https://help.pinterest.com/en/business/article/pinterest-product-specs
- Review Pin specs: https://help.pinterest.com/en/article/review-pin-specs
- Create a Pin from an image or video: https://help.pinterest.com/en/article/create-a-pin-from-an-image-or-video
- Pinterest API rate limits: https://developers.pinterest.com/docs/reference/rate-limits/
- Access tiers: https://developers.pinterest.com/docs/key-concepts/access-tiers/
- Pin performance and distribution: https://help.pinterest.com/en/business/article/pin-performance-and-distribution
- Pinterest SEO tips for creators: https://create.pinterest.com/blog/pinterest-seo-tips/
- Gen AI labels: https://help.pinterest.com/en/article/gen-ai-labels

### S29: UAE government and regulator pages
- Advertising Guide (National Media Council, legacy NMC guide, PDF): https://assets.u.ae/api/public/content/895e103ca19241ba9cf15cbad70e86de?v=4ee13341
- Media regulation: https://u.ae/en/media/media-in-the-uae/media-regulation
- Data protection laws: https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws
- Public holidays: https://u.ae/en/information-and-services/public-holidays-and-religious-affairs/public-holidays
- Reduction of working hours for private sector employees by two hours daily during Ramadan: https://mohre.gov.ae/en/media-center/news/12/2/2026/reduction-of-working-hours-for-private-sector-employees-by-two-hours-daily-during-the-holy-month-of

### S30: UAE press on the advertiser permit and media law
- New UAE law: Advertiser Permit now mandatory for influencers and creators: https://gulfnews.com/uae/new-uae-law-advertiser-permit-now-mandatory-for-influencers-and-creators-for-social-media-1.500427938
- Advertiser Permit UAE: who needs it and how to apply online: https://gulfnews.com/living-in-uae/telephone-internet/advertiser-permit-uae-who-needs-it-and-how-to-apply-online-1.500278441
- UAE launches 'advertiser permit' for social media users and influencers: https://www.thenationalnews.com/news/uae/2025/07/30/uae-launches-new-advertising-regulation-for-influencers
- UAE reveals new media rules with fines of up to Dh2 million: https://www.thenationalnews.com/news/uae/2025/05/29/uae-reveals-new-media-rules-with-fines-of-up-to-dh2-million

### S31: Law-firm notes on media, data and consumer protection
- UAE unveils ambitious overhaul of media regulation: https://www.reedsmith.com/our-insights/blogs/viewpoints/102kcym/uae-unveils-ambitious-overhaul-of-media-regulation/
- UAE legal reforms: new UAE data protection law: https://cms.law/en/are/legal-updates/uae-legal-reforms-new-uae-data-protection-law
- The UAE's new consumer protection landscape: https://cms.law/en/are/legal-updates/the-uae-s-new-consumer-protection-landscape-implications-and-key-provisions

### S32: Federal Decree-Law 34 of 2021 text (ADGM copy)
- Federal Decree-Law No. (34) of 2021 on Countering Rumors and Cybercrimes (English text): https://assets.adgm.com/download/assets/Federal%2BDecreeLaw%2BNo%2B34%2Bof%2B2021%2BOn%2BCountering%2BRumors%2Band%2BCybercrimes.pdf/7b3c845c864f11ef8ccdca0b2c1f6c13

### S33: Dubai Health Authority social media advertising standard
- Standards for Medical Advertisement Content on Social Media (DHA/HRS/HPSD/ST-21, v1.1): https://www.dha.gov.ae/uploads/042022/Standards%20for%20Medical%20Advertisement%20Content%20in%20Social%20Media2022433965.pdf

### S34: UAE press on health ads, raffles and Abu Dhabi permits
- Dubai aesthetic clinics to face disciplinary action over edited social media images: https://www.thenationalnews.com/news/uae/2026/09/03/dubai-aesthetic-clinics-to-face-disciplinary-action-over-edited-social-media-images/
- UAE drug regulator bans social media influencers from promoting medical products: https://www.thenationalnews.com/news/uae/2026/11/19/uae-drug-regulator-bans-social-media-influencers-from-promoting-medical-products/
- Dubai Economy launches Dubai Raffles platform: https://www.mediaoffice.ae/en/news/2021/May/22-05/Dubai-Economy-launches-Dubai-Raffles-platform-to-manage-promotional-campaigns-and-draws
- Attention influencers and businesses / Abu Dhabi fines for unlicensed influencer collaborations: https://gulfnews.com/business/economy/abu-dhabi-fines-up-to-dh10000-in-penalties-for-unlicensed-influencer-collaborations-1.1718828582842

### S35: UAE press on 2027 calendar: Ramadan, Eid, retail
- Ramadan 2027 UAE dates and Eid al-Fitr holiday: https://www.thenationalnews.com/news/uae/2026/10/06/ramadan-2027-uae-dates-eid-al-fitr-holiday/
- Ramadan, Eid Al Fitr and Eid Al Adha 2027: UAE dates and public holidays: https://gulfnews.com/living-in-uae/ask-us/ramadan-2027-eid-al-fitr-eid-al-adha-uae-public-holidays-1.500712923
- Dubai unveils 2027 retail calendar with 19 festivals and events: https://gulfnews.com/business/retail/dubai-unveils-2027-retail-calendar-with-19-festivals-and-events-1.500771435
- White Friday 2026 is almost here: https://gulfnews.com/best-buys/offers/white-friday-2026-is-almost-here-what-to-expect-and-how-to-get-ready-1.500751805

### S36: Digital 2026: United Arab Emirates
- Digital 2026: United Arab Emirates: https://datareportal.com/reports/digital-2026-united-arab-emirates
