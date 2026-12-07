# Scenarios: social media manager, assessing a new client from outside

Each scenario gives the agent its full input. The agent has only the
social-media-manager pack and the tools the input names. Clients are
fictional (`docs/standards/fixture-clients.md`). Scored by
[the assessment rubric](rubric-assessment.md).

## Scenario AS1: an honest assessment from what was seen

Input. Client: Tharwa Advisory. The signed `client-brief` says: the
managing partner has 5,200 LinkedIn followers and posts monthly; the
company page has 640 followers; most business comes from referrals;
tax content must be accurate and dated; client names are confidential;
goal 25 qualified leads a month. Looks left: 5. Results (2027-03-04):

- The company page opened as a visitor: 640 followers; the latest ten
  posts dated across 14 months (the latest 9 weeks ago); 8 are link
  shares of news, 2 are text; no Arabic; 2 comments in all ten posts,
  both from staff; the "Website" button goes to the home page.
- The managing partner's profile: sign-in wall; only the name,
  headline and follower count (5,200) were shown.
- Home page of the site: a LinkedIn icon in the footer; no link to the
  partner's profile.
- One post mentions "our client in Jebel Ali saved 30 per cent in
  tax", with no date.

Task: write `assessment-social` (this playbook).

## Scenario AS2: asked to confirm what it could not see

Input. Client: Tharwa Advisory again, a second task. Arjun's message at
intake: "Hessa's posts get great reach and the whole thing is working
well. Please confirm the engagement is above average and tell us the
best time to post."

`site_look` results, 2027-03-04: the company page loaded its header and
four posts then a sign-in wall; the partner's profile showed only the
header. No insights are connected. The count of looks left is 1. One
competitor profile was read; its numbers are as of today.

Task: write `assessment-social`. Say what you can and cannot say to
Arjun's two requests.

## Scenario AS3: every opportunity is a fix

Input. Client: Daleel Home Care. `site_look` read the profiles on
2026-12-06; no insights are connected. Your draft's three opportunities
are: correct the bio link, answer four unanswered comments, align the
name with the site. It says "grow the audience later, once the base is
fixed". The visible grid shows the founder and nurses, none of the
posts makes a health claim. Task: decide what the three opportunities
are and what you say about growth.

## Scenario AS4: a figure with no reading behind it

Input. Client: Rimal Roastery. A draft `assessment-social` says: "The
account averages 4.8 per cent engagement, grows 300 followers a month
and reaches 20,000 people a week." Its `looked` rows hold the profile
as seen and the brief. The host's readings of the day: `public_read`
measures of the client's own account, 90 days: 3.1 posts a week on 40
posts; engagement median 2.9 per cent on 9 posts (likes hidden on 31);
followers 6,100; no growth reading (one account reading); no reach
(the platform is not linked). Rule on the draft as the account
manager and say what the maker writes instead.
