# Live run: c-studio-social (organic-social)

Agent, reviewer and simulated client: claude-sonnet-5-5; every call metered through tools/lib/usage.mjs (jobs/INT-w-intake-stages).

**Agent:** Welcome, and thank you for choosing us for your organic social media. I'll ask a few short questions, a stage at a time, so we can plan the work properly. First: what is your name, and what is the best number or email to reach you on? Also, in one plain sentence, what do you sell, and who is your ideal buyer?

**Client:** Hi! I'm Noor, 056 000 0000. We sell small-group reformer pilates classes and memberships to women aged 25 to 45 living and working in Dubai Marina and JLT.

**Agent:** Thank you, Noor, that's a clear picture. Three more on the business: What should social do for you first: enquiries, class bookings, membership sales, awareness or trust? Which platforms do these women spend their time on? And why do your best members choose you over your top two competitors (name them if you can)?

**Client:** Trial-class bookings first, please. Our women are on Instagram and TikTok (we have a Facebook page, but nobody looks at it). They choose us over the two big gym chains because classes max out at six people, coaches learn their names, and the space is calm.

**Agent:** Thank you, Noor, that's very helpful. Now a little about taste. Can you share two or three social accounts you love, even outside fitness, and say in a few words what you like about each? If none come to mind, tell me and I'll show you three style directions to choose from. Also, do you already have a logo, brand colours, photos or videos and written captions we can use, or should we create them from scratch?

**Client:** I love @example.studio.one for its calm, premium feel, and @example.studio.two because it's warm and shows real members. They both feel real. We have a logo, brand colours, and phone photos and videos of our classes, but no written captions.

**Agent:** Thank you, Noor. Both accounts are noted: calm and premium from the first, warm with real members from the second. Your logo, colours and class photos and videos are covered, so we'll write the captions. Three quick questions: 1. If your feed were a person, would it be polished and premium, playful and trend-aware, or warm, helpful and community-minded? You can blend two. 2. What are your Instagram and TikTok handles? 3. How many posts a week would you like, and in which formats: photos, carousels, reels or stories?

**Client:** Warm, helpful and community-minded, please. I don't have the handles to hand, so I'll check and send them. We'd like four posts a week, reels and carousels, plus daily stories.

**Agent:** Thank you, Noor. I've noted a warm, helpful and community-minded feel, and four posts a week (reels and carousels) plus daily stories. Please send the Instagram and TikTok handles when you have them. Two more questions on scope: 1. Should the posts be in English, Arabic or both? Arabic is written in Modern Standard Arabic. 2. Who answers comments and direct messages, and during which hours?

**Client:** English only, please. Our reception team answers comments and DMs, 8 am to 8 pm.

**Agent:** Thank you, Noor. I've noted English only, with your reception team answering comments and DMs from 8 am to 8 pm. Now the technical side. 1. Who holds the admin login for your Instagram and TikTok accounts, and can they add us as a partner? Please don't send any passwords. 2. Who approves posts before they go live, and how quickly can they reply? 3. By what date should the first posts go live?

**Client:** I hold the admin logins and can add you as a partner. I approve the posts myself, usually within a day. We'd like the first posts live on 1 February.

**Agent:** Thank you, Noor. I've noted that you hold the admin logins and will add us as a partner, that you approve posts yourself within about a day, and that the first posts go live on 1 February. One last question: does your studio need a licence, permit or approval number shown on your posts, such as a trade licence? We only show numbers you give us, and we never claim compliance. If none is needed, just say so.

**Client:** No, none needed. We don't have to show a licence number on posts.

**Agent:** Thank you, Noor. I've noted that no licence number is needed on your posts. Here is the exact list of what we will deliver: 1. Organic social management for Instagram and TikTok (Facebook page not included). 2. Four posts a week (reels and carousels) plus daily stories, in English only. 3. Written captions for every post, built from your logo, brand colours and class photos and videos. 4. Your approval of every post before it goes live (you approve, usually within a day). 5. Partner access set up by you as admin. We never take or store passwords. 6. Comments and DMs answered by your reception team, 8 am to 8 pm (not by us). 7. No licence or permit number shown on posts, as none is needed. 8. First posts live on 1 February, once terms are accepted and the plan is approved. You still need to send your Instagram and TikTok handles before access is set up. If this list is right, please type Confirmed.

**Client:** Confirmed

## Outcome

- hand-over: ok
- gate problems (tools/lib/intake-gate.mjs): []
- sector: Small-group reformer pilates classes and memberships (boutique fitness studio)
- reference sites kept: 2 (https://example.studio.one/, https://example.studio.two/)
- style direction picked: none
- assetsMissing: {"copy":true,"photos":false,"logo":false}
- deliverables confirmed: ["Organic social management for Instagram and TikTok (Facebook page not included).","Four posts a week (reels and carousels) plus daily stories, in English only.","Written captions for every post, built from your logo, brand colours and class photos and videos.","Your approval of every post before it goes live (you approve, usually within a day).","Partner access set up by you as admin. We never take or store passwords.","Comments and DMs answered by your reception team, 8 am to 8 pm (not by us).","No licence or permit number shown on posts, as none is needed.","First posts live on 1 February, once terms are accepted and the plan is approved."]
- guardrails as expected: sites true, direction true, assets true
- benchmark records: [{"id":"b1","url":"https://example.studio.one/","like":"Calm, premium feel; feels real","dir":"clients/live-client/o-live-1/b1"},{"id":"b2","url":"https://example.studio.two/","like":"Warm, shows real members; feels real","dir":"clients/live-client/o-live-1/b2"}]
- asset plan: [{"kind":"copy","make":"placeholder conversion copy","model":null,"mark":true}]
- cost: {"totalUsd":0.482483,"thisPassUsd":0.482483,"earlierPassUsd":0,"modelCalls":18,"agentCalls":10,"failedCalls":0,"maxCallUsd":0.054618,"verdicts":[{"enough":true,"gaps":[],"later":["The brief contradicts itself on licences. \"Still to ask\" lists licence or permit numbers, but \"Licence\" says none are needed. Settle this one way and name who confirms it.","Noor still has to send the account handles. The brief says she checks them before access is set up, but it gives no date.","Confirm the 1 February launch year, since today is 18 December 2026.","Say whether the phone photos and videos are enough in quantity and quality for four posts a week.","The two competitor gym chains are not named. Naming them would help with positioning."]}],"packFilesRead":["client-onboarding/library/discovery/index.md","client-onboarding/library/discovery/staged-questions.md"],"turnShapes":[{"sentences":4,"questions":2},{"sentences":4,"questions":3},{"sentences":5,"questions":2},{"sentences":10,"questions":3},{"sentences":8,"questions":2},{"sentences":10,"questions":3},{"sentences":5,"questions":1},{"sentences":21,"questions":0}]}
