# Playbook: TikTok

Verified: 2026-12-10

## Trigger

A consumer client with product or personality content to film weekly
(Rimal has 6,300 followers). Not for a client that cannot film
regularly, or that sits in a prohibited paid category (see below).

## What TikTok says drives recommendations

- Signals from the user (videos watched, finished, liked, skipped,
  follows), the video (captions, sounds, hashtags, length, post time)
  and, with lower weight, device and account settings such as language
  and country. [S79][S80]
- The system predicts the chance a viewer will like, share, comment,
  follow, finish or skip; content from the viewer's region is included,
  and a similarity check adds variety. [S79]
- TikTok states that follower count and past hits are not direct
  factors, and that finishing a longer video is a strong signal. [S80]
  The newsroom text is from 2020; weigh it with the Transparency page.

## Inputs

`content-pillars`, `video-brief`, `copy-deliverable`,
`design-deliverable`, `brand-guidelines`, `access-checklist`.

## Steps

1. Set the job: discovery of new buyers, not a catalogue. Done when
   the platform strategy says so.
2. Brief with the [video brief playbook](video-brief.md): hook inside the
   window in the [platform-native table][pn], one idea, finishable
   length; shorter is safer until completion rate is known
   [judgment]. Done when the brief is signed off.
3. Write a search-led caption: what the video is, in the words the
   viewer would type, in the language of the voice. [S79]
4. Use sounds from the Commercial Music Library for a business
   account; business accounts see only commercial sounds. [S88]
5. Switch on the commercial content disclosure for any paid or
   own-brand promotional post: "Your brand" or "Branded content";
   branded content cannot be private. [S81][S87] TikTok may remove or
   restrict undisclosed posts. [S87]
6. Label realistic AI content; TikTok auto-labels uploads that carry
   C2PA credentials. [S89][S90]
7. Publish and log; check comments in the first hour.

## Prohibited paid categories

TikTok's branded content policy lists prohibited industries that
include some pharma, healthcare and cosmetic clinic content,
professional services such as legal and accounting, weight loss and
sensitive religious content. [S86] A clinic or an advisory firm does
not run branded content or paid creators on TikTok until the policy
page is re-read for that category; organic educational posts follow
the community guidelines and client approval.

## Automation

- Direct Post API: 6 init requests a minute per user token, 2,200
  character caption, about 15 posts a day per creator account. [S81][S82]
- Unaudited apps can only post private (SELF_ONLY) content, to at
  most 5 users in 24 hours; an audit lifts it. [S81][S83]
- Video: MP4 recommended, 23 to 60 fps, up to 4 GB; API accepts up to
  10 minutes but the creator's own cap may be 3 minutes. [S84]
- TikTok's guidelines say the Direct Post API is for apps that serve
  a wide audience of creators; a utility tool that uploads to accounts
  you or your team manage is listed as not acceptable. [S81] An agency
  therefore posts through TikTok's own scheduler or an audited partner
  tool, not a home-built uploader; ask the tool vendor for its audit
  status.
- The posting UI must show the user consent, privacy choice and no
  default; promotional watermarks are not allowed. [S81]
- Automatic messages exist only for advanced-access and verified
  business accounts: welcome message, keyword reply, suggested
  question, prompts. [S92]
- Ad comments can be filtered by blocked words. [S91]

## TikTok Shop in the Gulf

Read 2026-12-10. The seller sign-up page of TikTok Shop lists the
countries a seller can switch to: Indonesia, Malaysia, Thailand, the
Philippines, Vietnam, Singapore, Japan, the UK, ten EU countries, the
US, Mexico and Brazil. Neither the UAE nor Saudi Arabia is on it. [S151]
A trade report that names a Saudi launch in the first quarter of 2027
is not confirmed by TikTok. [judgment] Check the list again before
promising a client any Shop feature, and refuse paid
"registration services" for either country [judgment]. Until
confirmed, send UAE buyers to the client's site or marketplace link
(see the ecommerce pack).

## Decision points

- Client wants trends daily: no; two trend-led posts a month inside
  the brand, see [trend monitoring](trend-monitoring.md).
- Client wants to post the same file as Instagram with its watermark:
  export clean from the master. [S59]
- Creator-led work: TikTok One is TikTok's channel for vetted creators
  and agencies. [S93]

## Failure modes

- Views high, enquiries nil: the hook sold entertainment, not the
  product; add the offer in the payoff.
- A song cleared for personal use in a business post: use the library.
  [S88]

## Effort

Three to four videos a week is 10 to 14 hours including editing.

[pn]: ../../creative-director/frameworks/platform-native-creative.md

## Arabic and dialect: what the platform says (checked 2026-12-11)

- TikTok for Business has an Arabic interface (National, about
  2020; about 80% of campaigns run in the region were in Arabic,
  TikTok's figure, via press). Old; not re-checked.
- TikTok's Multilingual Tool translates ad captions by viewer device
  language (third-party guide). Language targeting filters by app
  language and is imperfect (third-party).
- Dialect guidance from TikTok itself: not found. Looked at Business
  Help Centre via search, 2026-12-11; the pages were not returned.
  Agency advice (Gulf for Gulf, two cuts for pan-MENA) is claimed,
  not shown.

No platform gives dialect advice; the dialect choice is ours
(`copywriter` dialect files). Search summaries only; re-read the
official page before quoting. Arabic lines stay `[4cx pending]`.
