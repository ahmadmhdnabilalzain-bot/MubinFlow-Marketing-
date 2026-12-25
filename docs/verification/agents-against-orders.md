# Agent files and step prompts against the owner's orders

Only the lines that go against an order (`docs/owner-orders.md`,
LEDGER 5db to 5dz). Nothing is mended here. Read on branch
`claude/w-old-ways` at 9faa35201f. Line numbers are of the files with
the fingerprints below (sha256, first 12).

Unit names: the pool cut is `w-old-pool-cut`. For every other line the
holder is named by the source file; the lead names its unit.

How they were read: in the 23 agent files 2,509 distinct lines of 2,509
were read, each once; they make up all 24,827 non-blank lines of the
files. The prompt files were read as their prompt text (the strings they
send), not the code around it.

## Lines shared by the agent files

- **A1** (order 5dt): `skills:` loads folders of `skills/`.
- **A2** (order 5dt): tells the agent to read or search `skills/` or the pool.
- **A3** (order 5dq, 5dv): "the agent decides what to ask ... no scripted
  list".
- **A4** (order 5dk): calls the service "ads management", not "Paid ads
  management".
- **A5** (order 5dg, 5ds): `meeting_call`: "two to six colleagues ... one
  round or two".
- **A6** (order 5dp, 3.11): `aim:` asks for short words from one agent to
  another (note, used words, review rule, meeting agenda, text, ideas,
  decisions, lesson rule).
- **A7** (order 3.6, 5dq): the document envelope takes `provisional` values
  not yet known.
- **A8** (order 5dk): `spend_watch` rows name no `x` and no `reddit` platform.
- **A9** (order 5di): `ad_math` checks an "email name".

## Source of each agent line

`agents/*/agent.md` are generated. Each line above that has to go comes
from the source line below; mend it and run `npm run gen`.

- A1, `skills:` list, all 23: `tools/build-agents.mjs:232`
- A2, Pack router, all 23: `tools/lib/build-role.mjs:197`,
  `tools/lib/build-role.mjs:199`
- A2, House habits, all 23: `tools/lib/build-role.mjs:234`
- A2, Owner rules: pool segments, all 23: `tools/lib/build-role.mjs:301`
- A2, "Your pack:", all 23: `tools/lib/build-role.mjs:177`
- A2, Core protocol: `knowledge_search`, "like a skill", all 23:
  `tools/lib/build-digest.mjs:90`, `tools/lib/build-digest.mjs:98`
- A2, `site_workspace` text "your skills", all 23:
  `packages/contract/src/marketing-tools.ts:452`
- A2, arabic-editor notes: `org/role-notes.json:45`
- A2, web-developer notes: `org/role-notes.json:80`, `org/role-notes.json:86`
- A3, no scripted list: `tools/lib/build-role.mjs:271`
- A4, the two "ads management" lines: `tools/lib/build-role.mjs:272`,
  `tools/lib/build-role.mjs:285`
- A5, meeting of two to six, one round or two:
  `packages/contract/src/marketing-tools.ts:579`,
  `packages/contract/src/marketing-meeting.ts:48`
- A6, used words: `packages/contract/src/marketing-used.ts:10`
- A6, review note: `packages/contract/src/marketing-envelope.ts:36`
- A6, point rule: `packages/contract/src/marketing-points.ts:35`
- A6, meeting agenda, text, ideas:
  `packages/contract/src/marketing-meeting.ts:34`,
  `packages/contract/src/marketing-meeting.ts:35`,
  `packages/contract/src/marketing-meeting.ts:36`
- A6, meeting decisions and action words:
  `packages/contract/src/marketing-meeting.ts:72`,
  `packages/contract/src/marketing-meeting.ts:92`
- A6, lesson rule: `packages/contract/src/marketing-lesson.ts:21`
- A7, `provisional`: `packages/contract/src/marketing-envelope.ts:120`
- A8, `spend_watch` platforms: `packages/contract/src/ad-spend-row.ts:11`
- A9, "email name": `packages/contract/src/marketing-tools.ts:547`
- copywriter, "emails": `org/artifacts.json:445`
- logo-designer, description without letterhead:
  `skills/logo-designer/SKILL.md:6`

## Agent files, file by file

### account-manager (c1559e1a17ef)

- A1: lines 15-26
- A2: lines 437, 731, 733, 767, 816, 827, 1190, 1206-1207
- A3: line 793
- A4: lines 794, 804
- A5: line 688
- A6: lines 90, 101, 104, 668, 695, 704, 706, 723
- A7: line 136
- A8: line 650
- A9: line 612

### arabic-editor (2777f8ad0629)

- A1: lines 15-25
- A2: lines 436, 730, 732, 765, 814, 824, 993, 1008, 1024-1025
- A3: line 791
- A4: lines 792, 802
- A5: line 687
- A6: lines 89, 100, 103, 667, 694, 703, 705, 722
- A7: line 135
- A8: line 649
- A9: line 611

### client-onboarding (f9819c8c80e6)

- A1: lines 14-24
- A2: lines 435, 729, 731, 765, 814, 824, 1016, 1032-1033
- A3: line 791
- A4: lines 792, 802
- A5: line 686
- A6: lines 88, 99, 102, 666, 693, 702, 704, 721
- A7: line 134
- A8: line 648
- A9: line 610

### copywriter (b10017f400c4)

- A1: lines 16-31
- A2: lines 442, 736, 738, 773, 822, 832, 1038, 1054-1055
- A3: line 799
- A4: lines 800, 810
- A5: line 693
- A6: lines 95, 106, 109, 673, 700, 709, 711, 728
- A7: line 141
- A8: line 655
- A9: line 617
- line 853: "Written content: captions, ads, articles, emails" (5di: no email
  marketing). Source: org/artifacts.json.

### creative-director (89ca92200f46)

- A1: lines 15-68
- A2: lines 479, 773, 775, 814, 863, 874, 1179, 1195-1196
- A3: line 840
- A4: lines 841, 851
- A5: line 730
- A6: lines 132, 143, 146, 710, 737, 746, 748, 765
- A7: line 178
- A8: line 692
- A9: line 654

### cro-specialist (4d73c5e8c102)

- A1: lines 13-24
- A2: lines 435, 729, 731, 764, 813, 823, 956, 972-973
- A3: line 790
- A4: lines 791, 801
- A5: line 686
- A6: lines 88, 99, 102, 666, 693, 702, 704, 721
- A7: line 134
- A8: line 648
- A9: line 610

### film-editor (77a747bad442)

- A1: lines 18-59
- A2: lines 470, 764, 766, 802, 851, 861, 1046, 1062-1063
- A3: line 828
- A4: lines 829, 839
- A5: line 721
- A6: lines 123, 134, 137, 701, 728, 737, 739, 756
- A7: line 169
- A8: line 683
- A9: line 645

### film-producer (bd0f9c3444f8)

- A1: lines 17-51
- A2: lines 462, 756, 758, 793, 842, 852, 979, 995-996
- A3: line 819
- A4: lines 820, 830
- A5: line 713
- A6: lines 115, 126, 129, 693, 720, 729, 731, 748
- A7: line 161
- A8: line 675
- A9: line 637

### generation-specialist (3cb0cd5f9601)

- A1: lines 16-54
- A2: lines 465, 759, 761, 796, 845, 855, 1039, 1055-1056
- A3: line 822
- A4: lines 823, 833
- A5: line 716
- A6: lines 118, 129, 132, 696, 723, 732, 734, 751
- A7: line 164
- A8: line 678
- A9: line 640

### graphic-designer (ad3964ab7459)

- A1: lines 15-40
- A2: lines 451, 745, 747, 782, 831, 841, 1026, 1042-1043
- A3: line 808
- A4: lines 809, 819
- A5: line 702
- A6: lines 104, 115, 118, 682, 709, 718, 720, 737
- A7: line 150
- A8: line 664
- A9: line 626

### gulf-reader (f944546c8572)

- A1: lines 17-28
- A2: lines 439, 733, 735, 769, 818, 828, 957, 973-974
- A3: line 795
- A4: lines 796, 806
- A5: line 690
- A6: lines 92, 103, 106, 670, 697, 706, 708, 725
- A7: line 138
- A8: line 652
- A9: line 614

### logo-designer (e09cf888a61e)

- A1: lines 18-31
- A2: lines 442, 736, 738, 772, 821, 831, 995, 1011-1012
- A3: line 798
- A4: lines 799, 809
- A5: line 693
- A6: lines 95, 106, 109, 673, 700, 709, 711, 728
- A7: line 141
- A8: line 655
- A9: line 617
- lines 4-7, description: names logo, business cards, email signatures and
  stamp; letterhead and presentation are missing (5di, 5.2).

### managing-director (aa23cd62ef63)

- A1: lines 15-26
- A2: lines 437, 731, 733, 766, 815, 826, 1017, 1033-1034
- A3: line 792
- A4: lines 793, 803
- A5: line 688
- A6: lines 90, 101, 104, 668, 695, 704, 706, 723
- A7: line 136
- A8: line 650
- A9: line 612

### marketing-analyst (6c250d1f9427)

- A1: lines 15-28
- A2: lines 439, 733, 735, 769, 818, 828, 1051, 1067-1068
- A3: line 795
- A4: lines 796, 806
- A5: line 690
- A6: lines 92, 103, 106, 670, 697, 706, 708, 725
- A7: line 138
- A8: line 652
- A9: line 614

### marketing-strategist (b2c323c54773)

- A1: lines 15-29
- A2: lines 440, 734, 736, 770, 819, 829, 1088, 1104-1105
- A3: line 796
- A4: lines 797, 807
- A5: line 691
- A6: lines 93, 104, 107, 671, 698, 707, 709, 726
- A7: line 139
- A8: line 653
- A9: line 615

### operations-manager (1f835dc74352)

- A1: lines 16-28
- A2: lines 439, 733, 735, 769, 818, 828, 1033, 1049-1050
- A3: line 795
- A4: lines 796, 806
- A5: line 690
- A6: lines 92, 103, 106, 670, 697, 706, 708, 725
- A7: line 138
- A8: line 652
- A9: line 614

### performance-lead (80a3989cbaaf)

- A1: lines 17-27
- A2: lines 438, 732, 734, 767, 816, 826, 1024, 1040-1041
- A3: line 793
- A4: lines 794, 804
- A5: line 689
- A6: lines 91, 102, 105, 669, 696, 705, 707, 724
- A7: line 137
- A8: line 651
- A9: line 613

### ppc-specialist (f804ce0f7f11)

- A1: lines 14-25
- A2: lines 436, 730, 732, 765, 814, 824, 1065, 1081-1082
- A3: line 791
- A4: lines 792, 802
- A5: line 687
- A6: lines 89, 100, 103, 667, 694, 703, 705, 722
- A7: line 135
- A8: line 649
- A9: line 611

### project-manager (6f0cab0a7c56)

- A1: lines 16-32
- A2: lines 443, 737, 739, 773, 822, 832, 1046, 1062-1063
- A3: line 799
- A4: lines 800, 810
- A5: line 694
- A6: lines 96, 107, 110, 674, 701, 710, 712, 729
- A7: line 142
- A8: line 656
- A9: line 618

### quality-reviewer (c53244717267)

- A1: lines 20-62
- A2: lines 473, 767, 769, 807, 856, 866, 1036, 1052-1053
- A3: line 833
- A4: lines 834, 844
- A5: line 724
- A6: lines 126, 137, 140, 704, 731, 740, 742, 759
- A7: line 172
- A8: line 686
- A9: line 648

### seo-specialist (58b040595290)

- A1: lines 14-26
- A2: lines 437, 731, 733, 767, 816, 826, 1033, 1049-1050
- A3: line 793
- A4: lines 794, 804
- A5: line 688
- A6: lines 90, 101, 104, 668, 695, 704, 706, 723
- A7: line 136
- A8: line 650
- A9: line 612

### social-media-manager (37143cc33d3e)

- A1: lines 13-44
- A2: lines 455, 749, 751, 787, 836, 846, 1151, 1167-1168
- A3: line 813
- A4: lines 814, 824
- A5: line 706
- A6: lines 108, 119, 122, 686, 713, 722, 724, 741
- A7: line 154
- A8: line 668
- A9: line 630

### web-developer (93170b3bcb20)

- A1: lines 14-42
- A2: lines 453, 747, 749, 784, 833, 843, 1063, 1067, 1105, 1121-1122
- A3: line 810
- A4: lines 811, 821
- A5: line 704
- A6: lines 106, 117, 120, 684, 711, 720, 722, 739
- A7: line 152
- A8: line 666
- A9: line 628

## Step prompts, file by file

`tools/social-briefing-prompts.mjs` serves a proof run, not a live step.

### packages/runner/src/prompt.ts
fingerprint cf0288594276

- line 59 (order 5dt): system prompt: "## Your skills ... Search them with
  `knowledge_search`".

### packages/runner/src/preload.ts
fingerprint e960e3dfa8ec

- line 53 (order 5dt): "chosen by the host from your skills. They bind you".

### packages/runner/src/tools.ts
fingerprint eb3d196966ae

- lines 26, 30, 41 (order 5dt): tool descriptions search "your skills".

### packages/runner/src/intake-needs-seat.ts
fingerprint 2be5f987c967

- line 8 (order 5dt): carries a method file of `skills/` whole.

### packages/runner/src/intake-stages.ts
fingerprint 02ade3d0a8ad

- lines 92-93, 95 (order 5dt): "follow your
  `client-onboarding/library/discovery/index.md` ...".

### packages/runner/src/council-core.ts
fingerprint 6bfc826f2de0

- lines 16, 28 (order 5dt): the council core and floor studies are taken from
  `skills/`.

### packages/runner/src/social-agents.ts
fingerprint b807ea975ee1

- line 358 (order 5dt): "`hashtags` from the hashtag method in your pack".

### tools/lib/social-loop.mjs
fingerprint bb82e03b60ce

- line 42 (order 5dt): "`hashtags` are from the hashtag method in your pack".

### tools/lib/web-pool-summary.mjs
fingerprint 29aa64fb0efb

- lines 14, 41 (order 5dt): a segment of `skills/web-blocks` is carried by
  every web call.

### tools/lib/copy-review-command.mjs
fingerprint 9a2a5cc9ee16

- line 77 (order 5dt): the copy review opens a `skills/` file.

### tools/social-briefing-prompts.mjs
fingerprint c6323e08d504

- lines 4, 38 (order 5dt): the briefing proof's agent works by `skills/`
  playbooks.
- lines 51, 151 (order 5dp, 5dq): a must-have may be "defaulted" instead of
  confirmed by the client.

### tools/lib/approval-seats.mjs
fingerprint 8825a73839f2

- line 24 (order 5dp, 3.11): "words":"<one or two plain sentences>" from seat
  to seat.

### tools/lib/rule-talks.mjs
fingerprint 9607df2dc378

- line 23 (order 5dp, 3.11): the same: "<one or two plain sentences>".

### packages/host-prod/src/ads-bidder.ts
fingerprint b5fd9ef9bb07

- line 11 (order 5dp, 3.11): the click cap's "reason": "one short sentence".

### packages/host-prod/src/ads-maker.ts
fingerprint a771aae2a2c1

- lines 148-149 (order 5dp, 3.11): the ad reader's "why": "one short
  sentence".

### packages/host-prod/src/search-doors.ts
fingerprint 3021d224db8b

- line 141 (order 5dp, 3.15): "At most five notes" from the approving seat.

### tools/lib/social-buyer.mjs
fingerprint 5b8b6b138d2e

- line 26 (order 5dp, 3.11): the buyer reader answers "in one sentence".

### tools/lib/social-ideas-first.mjs
fingerprint 99041f007f41

- line 41 (order 5dp, 3.11): the buyer's "why" and "others": "in one
  sentence".

### tools/lib/social-stranger.mjs
fingerprint 657ad4caa295

- line 15 (order 5dp, 3.11): the stranger reader answers "in one sentence".

### packages/runner/src/intake-agents.ts
fingerprint 0b2f4d32feae

- lines 140, 146 (order 5dp, 3.11): the second reader's blocking gaps: at most
  3.

### packages/marketing/src/marketing/services/council-prompts.ts
fingerprint 1152579f90b3

- lines 177, 252-253 (order 5dp, 3.11): round words between seats: 300
  characters, 80 words.

### packages/marketing/src/marketing/services/meeting-text.ts
fingerprint 5499e8c411a5

- lines 51, 61-62 (order 5dp, 5dg): meeting words: five ideas of 160; ten
  decisions, ten actions.

### packages/marketing/src/marketing/services/orchestrator-todo.ts
fingerprint 983c611db885

- lines 35, 176 (order 5dp, 3.11): a resumed task cuts the question and answer
  at 2000 characters.

### tools/lib/site-used.mjs
fingerprint 50a30468b91d

- lines 18, 29 (order 5dp, 3.11): a colleague is shown a document cut at 6000
  characters.

## Prompt files read, with fingerprints

A file named above has its lines there; the others have none.
Three were opened only at the lines cited: `rule-talks.mjs`,
`web-pool-summary.mjs` and `copy-review-command.mjs`.

```
cf0288594276 packages/runner/src/prompt.ts
0067bf358c91 packages/runner/src/definition.ts
bdc233bd0455 packages/runner/src/tool-rules.ts
e960e3dfa8ec packages/runner/src/preload.ts
3ed2a30d0470 packages/runner/src/knowledge.ts
1e9488827935 packages/runner/src/intake-looker.ts
2be5f987c967 packages/runner/src/intake-needs-seat.ts
67283ce3b75f packages/runner/src/intake-browse-seat.ts
0f1015b2479b packages/runner/src/positioning-seat.ts
2411fdcbd51a packages/runner/src/sorter.ts
02ade3d0a8ad packages/runner/src/intake-stages.ts
705728725721 packages/runner/src/intake-seats.ts
0b2f4d32feae packages/runner/src/intake-agents.ts
e5434b5ac086 packages/runner/src/intake-ruler.ts
b55bda7f3557 packages/runner/src/concept-agent.ts
4f92eb7a15b3 packages/runner/src/adjust-agent.ts
4670d2e3af0d packages/runner/src/scope-agent.ts
b807ea975ee1 packages/runner/src/social-agents.ts
994a92ada90c packages/runner/src/social-campaign.ts
439bf5a6506f packages/runner/src/scene-agent.ts
f708d6e1753f packages/runner/src/guide-agents.ts
1432983bc5bb packages/runner/src/floor-seats.ts
0e15777ce303 packages/runner/src/council-member.ts
431112af59e1 packages/runner/src/council-members.ts
8ee5b3e59f12 packages/runner/src/five-services.ts
e8e16c024e9d packages/runner/src/intake-watch.ts
7a73b0c8a1de packages/runner/src/door-session.ts
6bfc826f2de0 packages/runner/src/council-core.ts
eb3d196966ae packages/runner/src/tools.ts
6026d6b49914 packages/runner/src/standards.ts
1fad549b2c0d packages/runner/src/council-seats.ts
983c611db885 packages/marketing/src/marketing/services/orchestrator-todo.ts
1152579f90b3 packages/marketing/src/marketing/services/council-prompts.ts
2c9c4b06a41b packages/marketing/src/marketing/services/floor-guide-prompts.ts
5499e8c411a5 packages/marketing/src/marketing/services/meeting-text.ts
b198236c7254 packages/marketing/src/marketing/services/meeting-state.ts
80ae37975efc packages/marketing/src/marketing/services/talks.ts
26094a7e30bd packages/marketing/src/marketing/services/talks-a.ts
718fa749609b packages/marketing/src/marketing/services/talks-b.ts
960dcd12fcf2 packages/marketing/src/marketing/services/talks-c.ts
e3e7dd945ab0 packages/marketing/src/marketing/services/talks-acted.ts
542afd0c4998 packages/marketing/src/marketing/services/toolhost-consult.ts
40f2e75478c9 packages/marketing/src/marketing/services/orchestrator-lesson.ts
97b38e0ad59b packages/marketing/src/marketing/services/council-fields.ts
115b55bce3e9 packages/marketing/src/marketing/services/judge-loop.ts
c8ca44c3282b packages/marketing/src/marketing/services/council-bench.ts
ecd1fb18cf4d packages/marketing/src/marketing/services/council-distinct.ts
d3c36dfacff8 packages/marketing/src/marketing/services/floor-guide-talks.ts
0e3f2a6a61aa packages/arabic-gate/src/protocol.ts
b5fd9ef9bb07 packages/host-prod/src/ads-bidder.ts
a771aae2a2c1 packages/host-prod/src/ads-maker.ts
3021d224db8b packages/host-prod/src/search-doors.ts
2c8f15489ae7 packages/host-prod/src/search-reach.ts
129aa8e8a54c packages/media-gen/src/lock-read.ts
02287a20e78f packages/reader-panel/src/blind.ts
7f9c10532368 packages/reader-panel/src/prompts.ts
3464eed666da packages/shader-author/src/prompt.ts
e48aefeee273 packages/task-visitor/src/prompt.ts
90df4420cb67 packages/task-visitor/src/visitor.ts
6404da9390f6 packages/viewer-av/src/compare.ts
35bb43d6ee63 packages/viewer-frames/src/prompt.ts
6bfc17b15e6f packages/worker-service/src/ads-talk.ts
1c402fa9406c packages/worker-service/src/support-draft.ts
c6323e08d504 tools/social-briefing-prompts.mjs
daa063262d8d tools/social-study.mjs
8e0894240a5e tools/lib/adjust-check.mjs
7fbc3cf2537c tools/lib/bar-fresh.mjs
72a04c21bb7d tools/lib/bar-judge.mjs
a92e84894f2d tools/lib/card-write.mjs
91236c0a33d7 tools/lib/cd-judge.mjs
9fa6cfd544c2 tools/lib/comment-reading.mjs
3f39431ab7bf tools/lib/concept-select.mjs
5debd1c8cb7c tools/lib/concept-sheet.mjs
0f28ab31513d tools/lib/concept-wire-ctx.mjs
310047385095 tools/lib/contact-check.mjs
b72a7e91aad3 tools/lib/create-pass.mjs
20dde46e3f7c tools/lib/document-sheet.mjs
a2a4f98d4b8a tools/lib/edit-pass.mjs
0cb57358bde0 tools/lib/fresh-eyes.mjs
1efeb725814e tools/lib/interaction-trial.mjs
895b7b1af852 tools/lib/logo-routes.mjs
fd97ed82a95a tools/lib/logo-symbol-ports.mjs
ba661021de86 tools/lib/make-concept.mjs
76241e96b1ec tools/lib/maker-write.mjs
5790f56ed6b4 tools/lib/open-talk.mjs
6e69619e30ef tools/lib/opening-receipt.mjs
b9ee74bdb1de tools/lib/own-module-step.mjs
b0deb572ebdb tools/lib/people-read.mjs
90793a7534fd tools/lib/read-back.mjs
a52cbf678c28 tools/lib/rich-ask.mjs
5a13dc98f2d0 tools/lib/second-read.mjs
f487c9eae5db tools/lib/sector-bar-door.mjs
18ebaf25c052 tools/lib/site-contact-form.mjs
fea0b86f80ec tools/lib/site-faq.mjs
2311d9aed952 tools/lib/site-first-screen.mjs
92a36614745e tools/lib/site-home.mjs
758e8132e634 tools/lib/site-lines-arabic.mjs
c542ff023b1a tools/lib/site-sheet-doc.mjs
9781cc5fad33 tools/lib/site-turns.mjs
50a30468b91d tools/lib/site-used.mjs
3deb8bf3e634 tools/lib/social-buyer-profile.mjs
5b8b6b138d2e tools/lib/social-buyer.mjs
99041f007f41 tools/lib/social-ideas-first.mjs
003fceb5c029 tools/lib/social-layout-brief.mjs
bb82e03b60ce tools/lib/social-loop.mjs
0a7938aaa5da tools/lib/social-order-judge.mjs
657ad4caa295 tools/lib/social-stranger.mjs
52b374bdf46f tools/lib/strategy-statements.mjs
00cd0f6446a7 tools/lib/studies-choice.mjs
225d1eafe3a3 tools/lib/talk-say.mjs
5c7ff2e4652b tools/lib/website-build-maker.mjs
3eeb54e11668 tools/lib/website-interaction.mjs
52421817b88f tools/lib/website-makers.mjs
eb810f5fec6d tools/lib/wish-checks.mjs
8825a73839f2 tools/lib/approval-seats.mjs
2123c5dc3875 tools/lib/bed-cast-seat.mjs
7ba94289764a tools/lib/card-prompt-write.mjs
b19fdeabd678 tools/lib/flow-seats.mjs
4319717b4b9a tools/lib/interaction-journey-seat.mjs
ed1ee99cf9b9 tools/lib/judge-seat.mjs
2e803f5a912c tools/lib/past-seats.mjs
1a85d8ebe070 tools/lib/plan-prompt.mjs
d9dc4c296cdb tools/lib/preview-prompt.mjs
e7ec0c4f53bb tools/lib/reader-prompts.mjs
8ccda17a7f11 tools/lib/seat-words.mjs
5c8606156c8d tools/lib/seat-yes.mjs
51f0bad5f843 tools/lib/site-seat.mjs
31e6413241e7 tools/lib/social-film-seats.mjs
c8153e8d94ca tools/lib/social-writer-seat.mjs
2f437d7b5d67 tools/lib/talk-seat.mjs
080fade71884 tools/lib/talk-seats.mjs
4cf22013f972 tools/lib/voice-cast-seat.mjs
9607df2dc378 tools/lib/rule-talks.mjs
29aa64fb0efb tools/lib/web-pool-summary.mjs
9a2a5cc9ee16 tools/lib/copy-review-command.mjs
```
