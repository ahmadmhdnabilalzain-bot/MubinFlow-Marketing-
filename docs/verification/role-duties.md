# The 23 positions: the candidate lines compared (nothing built)

Brief `w-role-duties`. Compared on `claude/w-old-pool-cut` (8e60199c11),
where an agent gets its `agent.md`, the step's ask and the document's
fields, and no pack. What differs on `claude/w-join-23-loops`
(6896132e12) is under "The joined branch". No model was run: this shows
what agents are told and what the code takes, not what they then write.

One row per claim (a "Does" line is split by sentence). Verdicts:
have 143, against 10, no step 16, gap 8.

Citations are `file:line` on the cut:
- `A:n`: that role's `agents/<role>/agent.md`
- `c:x`: `packages/contract/src/marketing-x.ts`
- `m:x`: `packages/marketing/src/marketing/services/x.ts`
- `e:x`: `packages/engine/src/marketing/x.ts`
- `r:x`, `s:x`, `w:x`: `runner`, `studio`, `worker-service` `src/x.ts`

<table>
<tr><th>Line</th><th>Claim</th><th>Has it already</th>
<th>Step</th><th>Against, or note</th><th>Verdict</th></tr>
<tr><th colspan="6">managing-director</th></tr>
<tr>
<td>For</td>
<td>direction, standards, last word</td>
<td>A:769</td>
<td>approve strategy</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>settles what managers cannot, on whole talk</td>
<td>e:talks:33<br>
m:orchestrator-todo:182</td>
<td>talk ruling</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>says what changes, where and how</td>
<td>c:points:38<br>
c:art-review-decision:28</td>
<td>sign-off</td>
<td>points are the form; no "how" field</td>
<td>no step</td>
</tr>
<tr>
<td>Does</td>
<td>finds why a fault came back, removes cause</td>
<td>c:art-learning-log:63</td>
<td>no step</td>
<td>analyst's learning-log does it</td>
<td>against</td>
</tr>
<tr>
<td>Decides</td>
<td>anything two managers disagree on</td>
<td>e:talks:36</td>
<td>talk ruling</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>no lifting a hard rule; no specialist piece</td>
<td>A:772<br>
A:977</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">operations-manager</th></tr>
<tr>
<td>For</td>
<td>paid order to delivery without a gap</td>
<td>A:814</td>
<td>sign-offs</td>
<td>code orders the steps</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>next step, who has it, what it waits for</td>
<td>c:art-status-report:118</td>
<td>no step</td>
<td>status-report is the PM's</td>
<td>against</td>
</tr>
<tr>
<td>Does</td>
<td>acts on a stop the same hour</td>
<td>A:830</td>
<td>escalation task</td>
<td>no clock is given to any agent</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>each fault: contain, find cause, remove it</td>
<td>A:826<br>
m:orchestrator-todo:121</td>
<td>escalation task</td>
<td></td>
<td>**gap**</td>
</tr>
<tr>
<td>Does</td>
<td>keeps the quality reviewer free of makers</td>
<td>A:982</td>
<td>no step</td>
<td>code and catalogue do it</td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>order of work</td>
<td>A:822</td>
<td>operations</td>
<td>host fixes step order</td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>holding a delivery with an open fault</td>
<td>w:talk-hold:7</td>
<td>no step (site: sign-off)</td>
<td>delivery is held by code</td>
<td>no step</td>
</tr>
<tr>
<td>Not</td>
<td>client promises, creative choices, own work</td>
<td>A:775<br>
A:982</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">project-manager</th></tr>
<tr>
<td>For</td>
<td>a plan everybody can work from</td>
<td>A:779</td>
<td>project-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>steps with one owner, needs, finished, date</td>
<td>c:art-project-plan-rows:45<br>
c:art-project-plan-rows:14</td>
<td>project-plan</td>
<td>"finished" is sign-off state</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>sends back an incomplete hand-over</td>
<td>A:877</td>
<td>no step</td>
<td>PM reviews and signs nothing</td>
<td>no step</td>
</tr>
<tr>
<td>Does</td>
<td>tells done, running and blocked apart</td>
<td>c:art-project-plan-rows:15</td>
<td>status-report</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>before delivery: files, links, approval</td>
<td>c:art-website-launch:36<br>
c:art-website-launch:37</td>
<td>website-launch</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>sequence of tasks</td>
<td>c:art-project-plan-rows:45</td>
<td>project-plan</td>
<td>host's needs order real steps</td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>refusing an incomplete hand-over</td>
<td>A:877</td>
<td>no step</td>
<td>PM signs nothing</td>
<td>against</td>
</tr>
<tr>
<td>Not</td>
<td>scope, price, client dates, design</td>
<td>A:883<br>
A:774</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">web-developer</th></tr>
<tr>
<td>For</td>
<td>works on every phone, fast, easy to keep</td>
<td>c:art-qa-report:157<br>
c:art-qa-report:161</td>
<td>qa-report</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>builds approved design from reusable parts</td>
<td>c:art-website-build:105</td>
<td>website-build</td>
<td>no rule on parts; no harm shown</td>
<td>no step</td>
</tr>
<tr>
<td>Does</td>
<td>tests forms, buttons, links, keyboard</td>
<td>c:art-qa-report:158<br>
c:art-qa-report:159<br>
c:art-qa-report:96</td>
<td>qa-report</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>checks input, keeps secrets out of code</td>
<td>c:art-qa-report:120<br>
A:964</td>
<td>qa-report</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>structure, titles, redirects, speed for SEO</td>
<td>c:art-qa-report:116<br>
c:art-qa-report:161</td>
<td>qa-report</td>
<td>SEO reviews it</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>fault: reproduce, cause, fix, test</td>
<td>c:art-qa-report:90<br>
c:art-qa-report:31</td>
<td>qa-report</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>how built; stopping an unsafe release</td>
<td>A:871<br>
A:897</td>
<td>protective</td>
<td>release itself is a person's</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>words, claims, consent texts, design</td>
<td>A:773</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">quality-reviewer</th></tr>
<tr>
<td>For</td>
<td>independent eyes before the client</td>
<td>A:947</td>
<td>review</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>against brief, client's words, rules</td>
<td>c:points:35<br>
m:orchestrator-todo:79</td>
<td>review</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>checks facts, sizes, phone view, pictures</td>
<td>c:art-design-deliverable:155<br>
s:layout-check:55</td>
<td>review</td>
<td>code checks part of it</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>fault: where, what, what right is, severity</td>
<td>c:points:38<br>
c:points:36</td>
<td>review</td>
<td></td>
<td>**gap**</td>
</tr>
<tr>
<td>Does</td>
<td>checks again after the fix</td>
<td>m:orchestrator-todo:96</td>
<td>review</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>passed or not passed</td>
<td>c:tools:199</td>
<td>review</td>
<td>signer still decides sign-off</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>no making or mending the reviewed piece</td>
<td>A:997</td>
<td>review</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">account-manager</th></tr>
<tr>
<td>For</td>
<td>understood, informed, never over-promised</td>
<td>A:1144</td>
<td>client-facing</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>knows who decides on the client's side</td>
<td>c:art-client-brief:49</td>
<td>client-brief sign-off</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>two wishes differ: asks which holds</td>
<td>r:intake-stages:107</td>
<td>intake chat</td>
<td>onboarding's seat holds it</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>client's words into an exact task, both kept</td>
<td>c:art-work-request:20</td>
<td>work-request</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>results: change, why, how sure, next</td>
<td>c:art-performance-report:29<br>
c:art-client-report:121</td>
<td>report sign-off</td>
<td>analyst writes the report</td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>how and when the client is spoken to</td>
<td>A:1144</td>
<td>client-facing</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>what the client meant, after asking</td>
<td>r:adjust-agent:44</td>
<td>adjust chat</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>no unconfirmed date, price or result</td>
<td>A:1205<br>
A:1146</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">client-onboarding</th></tr>
<tr>
<td>For</td>
<td>brief so full nobody asks again after pay</td>
<td>r:intake-stages:104</td>
<td>intake chat</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>learns the business before asking</td>
<td>r:intake-stages:105</td>
<td>intake chat</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>one thing after another until closed</td>
<td>r:intake-stages:114<br>
r:intake-stages:107</td>
<td>intake chat</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>answer not fitting the website: asks</td>
<td>r:intake-stages:107</td>
<td>intake chat</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>accounts: holder, yes; never a password</td>
<td>A:774<br>
c:art-access-checklist:77</td>
<td>access-checklist</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>whether the brief is full</td>
<td>A:782</td>
<td>intake chat</td>
<td>account manager signs; code gates</td>
<td>against</td>
</tr>
<tr>
<td>Not</td>
<td>no guessed fact; no pay before list full</td>
<td>r:intake-stages:166<br>
r:intake-stages:104</td>
<td>intake chat</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">marketing-strategist</th></tr>
<tr>
<td>For</td>
<td>a direction that is this client's own</td>
<td>c:art-marketing-strategy:55</td>
<td>marketing-strategy</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>finds what stops people buying</td>
<td>c:art-research-dossier:49<br>
c:art-research-dossier:364</td>
<td>research-dossier</td>
<td></td>
<td>**gap**</td>
</tr>
<tr>
<td>Does</td>
<td>who first and why, promise, proof</td>
<td>c:art-marketing-strategy-rows:76<br>
c:art-marketing-strategy-rows:85</td>
<td>marketing-strategy</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>fact, sign, guess apart, source and date</td>
<td>c:art-research-dossier:82<br>
A:714</td>
<td>research-dossier</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>one job per channel, or leaves it out</td>
<td>c:art-marketing-strategy-rows:110</td>
<td>marketing-strategy</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>briefs: aim to what is left out</td>
<td>c:art-creative-brief:154<br>
c:art-creative-brief:163</td>
<td>no step</td>
<td>creative-director makes briefs</td>
<td>against</td>
</tr>
<tr>
<td>Decides</td>
<td>audience, position, message, what first</td>
<td>c:art-marketing-strategy:55</td>
<td>marketing-strategy</td>
<td>AM signs; MD, client approve</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>ad budget, legal claims, creative choice</td>
<td>A:983<br>
c:art-marketing-strategy-rows:94</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">marketing-analyst</th></tr>
<tr>
<td>For</td>
<td>figures that can be trusted</td>
<td>c:art-measurement-plan:28</td>
<td>measurement-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>what is counted, source, what it cannot show</td>
<td>c:art-measurement-plan:153<br>
c:art-performance-report:75</td>
<td>measurement-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>checks the counting works before explaining</td>
<td>c:art-performance-report:28<br>
c:art-measurement-plan:41</td>
<td>performance-report</td>
<td></td>
<td>**gap**</td>
</tr>
<tr>
<td>Does</td>
<td>platform claim vs real; paid vs unpaid</td>
<td>c:art-optimisation-plan:90<br>
c:art-paid-report:60</td>
<td>paid-report review</td>
<td>optimisation: perf. lead</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>no test won on too little data</td>
<td>c:art-learning-log:25<br>
c:art-learning-log:23</td>
<td>learning-log</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>finding: seen, proof, sure, action, who</td>
<td>c:art-learning-log:35<br>
c:art-performance-report:41</td>
<td>performance-report</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>whether a figure is good enough to report</td>
<td>A:772</td>
<td>performance-report</td>
<td>QR reviews, AM signs</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>no change to source data or targets after</td>
<td>A:960</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">social-media-manager</th></tr>
<tr>
<td>For</td>
<td>a channel people want to follow</td>
<td>c:art-content-calendar:195</td>
<td>content-calendar</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>month plan: story, mix, reason per post</td>
<td>
c:art-content-calendar:41<br> c:art-content-calendar:49<br>
c:art-content-calendar:194
</td>
<td>content-calendar</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>task per platform, never one copied</td>
<td>c:art-content-calendar:33<br>
c:art-video-brief:53</td>
<td>video-brief</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>looks at the finished post as followers</td>
<td>A:891</td>
<td>review</td>
<td>no tool shows the finished film</td>
<td>no step</td>
</tr>
<tr>
<td>Does</td>
<td>last month's figures in the next plan</td>
<td>A:816<br>
c:art-social-report:84</td>
<td>content-calendar</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>passing trend from useful one</td>
<td>c:art-trend-watch:20<br>
c:art-trend-watch:44</td>
<td>trend-watch</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>calendar, format, time; pause harmful post</td>
<td>A:917<br>
A:946</td>
<td>content-calendar</td>
<td>AM signs the calendar</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>ad spend, unproven claims, promises</td>
<td>A:1037<br>
A:775</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">creative-director</th></tr>
<tr>
<td>For</td>
<td>ideas and craft no template gives</td>
<td>c:art-creative-direction:145</td>
<td>creative-direction</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>one idea first; every piece true to it</td>
<td>c:art-creative-direction:145<br>
c:art-creative-brief:155</td>
<td>creative-direction</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>sends back pretty, empty or generic work</td>
<td>c:fields-b4a:16</td>
<td>review-decision</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>exact change: which, from what, to what, why</td>
<td>c:art-review-decision:28<br>
c:art-review-decision:27</td>
<td>review-decision</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>gives each piece to the right maker</td>
<td>A:770</td>
<td>no step</td>
<td>catalogue fixes each maker</td>
<td>no step</td>
</tr>
<tr>
<td>Decides</td>
<td>idea, look, craft good enough</td>
<td>A:906</td>
<td>sign-off</td>
<td>client chooses, AM signs</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>claims, rights, scope; independent review</td>
<td>A:1046<br>
c:art-review-decision:101</td>
<td>review-decision</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">graphic-designer</th></tr>
<tr>
<td>For</td>
<td>read in a second, belongs to the brand</td>
<td>c:art-design-deliverable:153</td>
<td>design-deliverable</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>one order of seeing: first, second, third</td>
<td>c:fields-b4a:15<br>
c:art-design-deliverable:150</td>
<td>design-deliverable</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>phone first, inside the safe area</td>
<td>s:layout-check:55</td>
<td>design-deliverable</td>
<td>code check</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>Arabic from the right, not mirrored</td>
<td>c:art-design-deliverable:87<br>
A:771</td>
<td>design-deliverable</td>
<td>editor reviews; no harm shown</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>contrast; never colour alone</td>
<td>s:layout-check:14</td>
<td>design-deliverable</td>
<td>colour alone not asked</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>only fonts and pictures we may use</td>
<td>c:art-design-deliverable:93</td>
<td>design-deliverable</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>keeps files others can open and change</td>
<td>c:art-design-deliverable:26</td>
<td>no step</td>
<td>no editable source is sold</td>
<td>no step</td>
</tr>
<tr>
<td>Decides</td>
<td>layout, type, spacing within direction</td>
<td>A:771</td>
<td>design-deliverable</td>
<td>CD signs</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>logo, words, concept</td>
<td>A:771<br>
A:933</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">copywriter</th></tr>
<tr>
<td>For</td>
<td>words that are this client's and act</td>
<td>c:art-copy-deliverable:55</td>
<td>copy-deliverable</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>one promise, proof, main doubt, next step</td>
<td>c:art-copy-deliverable:45<br>
c:art-copy-deliverable:163</td>
<td>copy-deliverable</td>
<td></td>
<td>**gap**</td>
</tr>
<tr>
<td>Does</td>
<td>no superlative, false hurry, stock opening</td>
<td>c:art-copy-deliverable:97<br>
A:775</td>
<td>copy-deliverable</td>
<td></td>
<td>**gap**</td>
</tr>
<tr>
<td>Does</td>
<td>writes for the place</td>
<td>c:art-copy-deliverable:123</td>
<td>copy-deliverable</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>checks price, date, name, claim; asks proof</td>
<td>A:988<br>
c:art-copy-deliverable:163</td>
<td>copy-deliverable</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>notes for the Arabic: meaning and tone</td>
<td>c:art-copy-deliverable:48</td>
<td>no step</td>
<td>writer writes both; no hand-off</td>
<td>no step</td>
</tr>
<tr>
<td>Decides</td>
<td>wording inside approved message and tone</td>
<td>A:771</td>
<td>copy-deliverable</td>
<td>CD signs</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>no invented review, result, award</td>
<td>A:775<br>
A:1047</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">arabic-editor</th></tr>
<tr>
<td>For</td>
<td>Arabic that reads as written in Arabic</td>
<td>A:771</td>
<td>review</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>rewrites for meaning, never word for word</td>
<td>A:771</td>
<td>no step</td>
<td>reviewer returns, maker rewrites</td>
<td>against</td>
</tr>
<tr>
<td>Does</td>
<td>grammar, spelling, numbers, tone for trade</td>
<td>c:art-arabic-brand-sheet:108<br>
c:art-arabic-brand-sheet:110</td>
<td>review</td>
<td>code checks MSA too</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>names and terms the same everywhere</td>
<td>c:art-arabic-brand-sheet:109</td>
<td>arabic-brand-sheet</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>reads finished picture, page, film caption</td>
<td>A:346</td>
<td>no step</td>
<td>no tool shows the finished piece</td>
<td>no step</td>
</tr>
<tr>
<td>Decides</td>
<td>the language</td>
<td>A:771</td>
<td>review</td>
<td>CD signs; client confirms</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>new fact, changed meaning, legal line</td>
<td>A:930<br>
A:916</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">gulf-reader</th></tr>
<tr>
<td>For</td>
<td>UAE people hear one of their own</td>
<td>A:883</td>
<td>review</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>reads aloud; marks foreign, stiff, caricature</td>
<td>A:883</td>
<td>review</td>
<td>no sound; MSA on sites (4ke)</td>
<td>no step</td>
</tr>
<tr>
<td>Does</td>
<td>gives the natural line and why</td>
<td>c:points:34</td>
<td>review</td>
<td>maker rewrites; no harm shown</td>
<td>no step</td>
</tr>
<tr>
<td>Does</td>
<td>flags second meaning or offence</td>
<td>A:883</td>
<td>review</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>voice: speed, stress, names</td>
<td>A:346</td>
<td>no step</td>
<td>no tool plays sound to it</td>
<td>no step</td>
</tr>
<tr>
<td>Does</td>
<td>hears sound with its subtitles</td>
<td>A:346</td>
<td>no step</td>
<td>no tool plays sound to it</td>
<td>no step</td>
</tr>
<tr>
<td>Decides</td>
<td>whether Gulf wording sounds real</td>
<td>A:880</td>
<td>review</td>
<td>signer decides sign-off</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>no dialect where formal Arabic wanted</td>
<td>A:883</td>
<td>review</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">generation-specialist</th></tr>
<tr>
<td>For</td>
<td>photographed look from an exact plan</td>
<td>c:art-generation-plan:57</td>
<td>generation-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>before a paid take: full shot plan</td>
<td>c:art-generation-plan:56<br>
A:1027</td>
<td>generation-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>same face, product, place across a set</td>
<td>c:art-generation-plan:56</td>
<td>generation-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>looks at each take for faults</td>
<td>A:343</td>
<td>no step</td>
<td>quality reviewer judges takes</td>
<td>against</td>
</tr>
<tr>
<td>Does</td>
<td>notes tool, settings, references</td>
<td>c:art-generation-plan:53<br>
c:art-generation-plan:57</td>
<td>generation-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>says early when tool cannot show product</td>
<td>c:art-generation-plan:74<br>
c:art-generation-plan:75</td>
<td>generation-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>tool and settings; which take offered</td>
<td>c:art-generation-plan:53<br>
A:344</td>
<td>generation-plan</td>
<td>QR accepts takes; the host picks model</td>
<td>against</td>
</tr>
<tr>
<td>Not</td>
<td>third take, likeness, publishing</td>
<td>A:932<br>
A:1028</td>
<td>every step</td>
<td>code counts attempts</td>
<td>have</td>
</tr>
<tr><th colspan="6">film-producer</th></tr>
<tr>
<td>For</td>
<td>a film clear on paper first</td>
<td>c:art-production-plan:139</td>
<td>production-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>script to scenes: shows, says, purpose</td>
<td>c:art-video-brief:106</td>
<td>video-brief</td>
<td>brief is social manager's</td>
<td>against</td>
</tr>
<tr>
<td>Does</td>
<td>per platform: opening, length, shape, end</td>
<td>c:art-video-brief:61<br>
c:art-production-plan:140</td>
<td>production-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>takes, voice, music, rights, cost first</td>
<td>c:art-production-plan:147</td>
<td>production-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>hands editor aim, takes, notes, language</td>
<td>c:art-production-plan:148<br>
c:art-production-plan:142</td>
<td>production-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>how the approved idea is told and made</td>
<td>A:771</td>
<td>production-plan</td>
<td>CD signs</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>cost above plan, claims, live shoots</td>
<td>A:862<br>
A:866</td>
<td>every step</td>
<td>plan has a "shoots" field</td>
<td>have</td>
</tr>
<tr><th colspan="6">film-editor</th></tr>
<tr>
<td>For</td>
<td>films watched to the end</td>
<td>c:art-rough-cut:23</td>
<td>rough-cut</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>first second holds, clear line, one end</td>
<td>c:art-rough-cut:23<br>
c:art-rough-cut:25</td>
<td>rough-cut</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>cuts on meaning and sound</td>
<td>c:art-rough-cut:38<br>
c:art-rough-cut:19</td>
<td>rough-cut</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>mends or reports jumps</td>
<td>c:art-grade-pass:31<br>
c:art-rough-cut:41</td>
<td>grade-pass</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>grade, titles, sound and voice as one</td>
<td>c:art-sound-pass:47</td>
<td>sound-pass</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>subtitles EN, AR: timing, breaks, safe area</td>
<td>c:art-video-brief:110<br>
s:layout-check:55</td>
<td>video-deliverable</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>plays finished file at phone size</td>
<td>c:art-video-deliverable:50</td>
<td>video-deliverable</td>
<td>check items cite the pack</td>
<td>no step</td>
</tr>
<tr>
<td>Decides</td>
<td>cut, pace, sound</td>
<td>A:771</td>
<td>rough-cut</td>
<td>CD signs</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>claims; unlicensed music, footage, voice</td>
<td>c:art-video-deliverable:40<br>
A:924</td>
<td>video-deliverable</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">logo-designer</th></tr>
<tr>
<td>For</td>
<td>a mark and kit that stay for years</td>
<td>c:art-logo-routes:88</td>
<td>logo-routes</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>starts from business, rivals, their looks</td>
<td>c:art-logo-routes:87<br>
c:art-client-brief:251</td>
<td>logo-routes</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>a reason for each route</td>
<td>c:art-logo-routes:44</td>
<td>logo-routes</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>tests small, one colour, dark, round</td>
<td>c:art-logo-routes:48<br>
c:art-logo-routes:29</td>
<td>logo-routes</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>English and Arabic as one pair</td>
<td>c:art-logo-routes:46</td>
<td>logo-routes</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>guide: sizes, space, colours, never do</td>
<td>c:art-brand-guidelines:46<br>
c:art-brand-guidelines:54</td>
<td>no step</td>
<td>guide is creative director's</td>
<td>against</td>
</tr>
<tr>
<td>Does</td>
<td>kit follows the mark</td>
<td>c:art-business-kit:25</td>
<td>business-kit</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>routes and system offered</td>
<td>A:771</td>
<td>logo-routes</td>
<td>client picks, CD signs</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>no "legally free" claim</td>
<td>c:art-logo-brief:76<br>
A:909</td>
<td>logo-brief</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">performance-lead</th></tr>
<tr>
<td>For</td>
<td>real enquiries and sales</td>
<td>c:art-budget-allocation:245</td>
<td>budget-allocation</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>what each channel must bring, at what cost</td>
<td>c:art-budget-allocation:246<br>
c:art-budget-allocation:245</td>
<td>budget-allocation</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>reviews the three specialists' work</td>
<td>A:815</td>
<td>sign-off</td>
<td>CRO audit is CD's to sign</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>figures sound before acting on them</td>
<td>c:art-optimisation-plan:90<br>
c:art-budget-allocation:248</td>
<td>optimisation-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>moves effort, says what stopped and why</td>
<td>c:art-optimisation-plan:53<br>
c:art-optimisation-plan:119</td>
<td>optimisation-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>method, targets proposed, tests next</td>
<td>c:art-optimisation-plan:118</td>
<td>optimisation-plan</td>
<td>targets sit in analyst's plan</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>over client's budget; promised result</td>
<td>A:773</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">seo-specialist</th></tr>
<tr>
<td>For</td>
<td>found on Google and in smart answers</td>
<td>c:strands:5</td>
<td>seo-audit</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>pages can be found and read first</td>
<td>c:art-seo-audit:92</td>
<td>seo-audit</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>words by intent and offer, not volume</td>
<td>c:art-keyword-map:31</td>
<td>keyword-map</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>one page one purpose, beats what ranks</td>
<td>c:art-keyword-map:95</td>
<td>keyword-map</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>titles, links, alt, data, listing</td>
<td>c:art-seo-change-set:122</td>
<td>seo-change-set</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>listed, ranked, visited, enquired apart</td>
<td>c:art-ranking-report:84<br>
c:art-ranking-report:87</td>
<td>ranking-report</td>
<td></td>
<td>**gap**</td>
</tr>
<tr>
<td>Decides</td>
<td>priorities; weak page merged or dropped</td>
<td>c:art-keyword-map:47</td>
<td>keyword-map</td>
<td>performance lead signs</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>promised ranks, bought links, invented</td>
<td>A:775<br>
A:1048</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">ppc-specialist</th></tr>
<tr>
<td>For</td>
<td>each dirham of ad money doing work</td>
<td>c:art-paid-media-plan:222</td>
<td>paid-media-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>builds from aim, audience, offer, counting</td>
<td>c:art-paid-media-plan:226<br>
c:art-paid-media-plan:230</td>
<td>paid-media-plan</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>pre-launch checks</td>
<td>c:art-campaign-build:174<br>
c:art-campaign-build:176</td>
<td>campaign-build</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>one change at a time, reason and date</td>
<td>c:art-optimisation-plan:40</td>
<td>optimisation-plan</td>
<td>that plan is the lead's</td>
<td>no step</td>
</tr>
<tr>
<td>Does</td>
<td>watches spend, cost, tired ads, searches</td>
<td>c:art-paid-report:71</td>
<td>paid-report</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Decides</td>
<td>set-up, changes; pause at once</td>
<td>A:869</td>
<td>campaign-build</td>
<td>release is a person's</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>more budget, other offer, second account</td>
<td>A:777<br>
A:774</td>
<td>every step</td>
<td></td>
<td>have</td>
</tr>
<tr><th colspan="6">cro-specialist</th></tr>
<tr>
<td>For</td>
<td>visitors who become enquiries</td>
<td>c:art-cro-audit:41</td>
<td>cro-audit</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>walks ad to sent form, on a phone</td>
<td>c:art-cro-audit:16<br>
A:801</td>
<td>cro-audit</td>
<td>no harm shown beyond scope</td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>names each place people stop</td>
<td>c:art-cro-audit:31<br>
c:art-cro-audit:32</td>
<td>cro-audit</td>
<td></td>
<td>have</td>
</tr>
<tr>
<td>Does</td>
<td>orders fixes by gain, sureness, effort</td>
<td>c:art-cro-audit:28</td>
<td>cro-audit</td>
<td></td>
<td>**gap**</td>
</tr>
<tr>
<td>Does</td>
<td>test: reason, figure, length, rule first</td>
<td>c:art-paid-media-plan:211</td>
<td>no step</td>
<td>CRO has no test document</td>
<td>no step</td>
</tr>
<tr>
<td>Decides</td>
<td>what is wrong and what to fix first</td>
<td>c:art-cro-audit:40</td>
<td>cro-audit</td>
<td>CD signs the audit</td>
<td>have</td>
</tr>
<tr>
<td>Not</td>
<td>early winner; words, design, build</td>
<td>A:771<br>
c:art-cro-audit:26</td>
<td>cro-audit</td>
<td></td>
<td>have</td>
</tr>
</table>

## The gaps

"Shows" is what the code does today. None is an observed bad output:
a live run would be needed for that. "(run)" marks
what was executed; the rest is read from the source.

1. **operations-manager, contain, cause, remove.**
   Shows: an escalated fault reaches the manager as "A matter was
   escalated to you. Reason: other. Read the document it refers to"
   (`marketingEscalationTodo`, run). Nothing asks for the cause or its
   removal. Could break: the manager mending a specialist's work, or
   doubling the analyst's `recurringCorrections`.
2. **quality-reviewer, what right looks like.**
   Shows: a review point is `id, text, rule, kind, ground, section`;
   a point with no right answer passes and a field for one is refused
   (run). The maker's revision gets only the point's words. Could break:
   longer tasks against the 2000-character cap in `orchestrator-todo`,
   and the reviewer drifting into mending.
3. **marketing-strategist, what stops people buying.**
   Shows: no field in the research dossier, strategy, creative brief or
   copy named for a barrier, objection or doubt (search, no match).
   `diagnosis` and `voiceOfCustomer` take a text without one. Could
   break: invented objections where the client gave none.
4. **marketing-analyst, counting checked first.**
   Shows: a performance finding is `what, cause, confidence, soWhat`; a
   cause passes with no word on whether tracking worked. `dataCaveats`
   needs one row, on any matter. Could break: reports held where the
   client has no tracking.
5. **copywriter, the main doubt.**
   Shows: the copy document asks one action and a claims log, no doubt;
   the creative brief's `tensionAndInsight` is the nearest input. Could
   break: forced objection lines in short captions.
6. **copywriter, false hurry and stock openings.**
   Shows: `publish-claim-without-proof` covers claims only; no rule on
   hurry or openings in the copywriter's file, and no package imports
   `copy-lint` (search, no match). Could break: a true deadline offer
   being refused.
7. **seo-specialist, listed, ranked, visited, enquired apart.**
   Shows: the ranking report's `scorecard` needs one free-named row, so
   rankings alone pass; no enquiry row is asked. Could break: clients
   with no enquiry tracking need "not known" (the type allows it).
8. **cro-specialist, order of fixes.**
   Shows: an audit with unranked findings passes and a `rank` field is
   refused (run). The order of `findings` is free and nothing asks for
   it. Could break: a new required field fails older audits on re-read.

## The joined branch

There an agent is also told to open its pack first
(`runner/src/prompt.ts:70`). Its `agent.md` changes for the roles read
add none of the eight. Packs there carry, if the agent opens them:

- 1: `operations-manager/SKILL.md:126` (root cause before fix).
- 2: `quality-reviewer/SKILL.md:33` (say where, name the move).
- 4: partly, `measurement/choosing-a-method.md:64` (fix tracking first).
- 5: partly, `copywriter/playbooks/landing-page-copy.md:19` (pages only).
- 6: partly, `copywriter/SKILL.md:81` (urgency must be true).
- 3, 7, 8: a search of the role's `SKILL.md` and its playbooks or
  templates for that ground found none.

Many other "have" rows on the joined branch are also said in a pack.
After the cut that second source goes; the rows above do not rely on it.

## Seen on the way, not a candidate line

The video deliverable's `checkReport.item` is bound to "an item of the
pack's numbered final check"
(`contract/src/marketing-art-video-deliverable-rows.ts:45`). After the cut
no agent can open that pack.
