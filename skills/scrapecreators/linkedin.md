# LinkedIn

Verified: 2026-12-10

LinkedIn is the thinnest source here. Everything is the public,
logged-out view; reading it as a full picture is the main error.

## Endpoints

- Company page `GET /v1/linkedin/company`: `url`; description,
  slogan, headquarters, employee count, website, industry, founded,
  specialties, funding rounds, featured employees, recent posts,
  similar pages. [S3]
- Company posts `GET /v1/linkedin/company/posts`: `url` for a
  `/company/` or `/school/` page, `page`; "up to a maximum of 7
  pages due to a LinkedIn platform limitation". [S3]
- Post `GET /v1/linkedin/post`: `url`; text, author with followers,
  date, reactions, comment count and a public preview of comments
  "without comment pagination"; `activityUrn` and `contentUrn` when
  present. [S2][S3]
- Person profile `GET /v1/linkedin/profile`: `url`; only what an
  incognito browser shows. [S3]
- Search posts `GET /v1/linkedin/search/posts`: keyword through
  Google, `date_posted` (hour to year), cursor up to 11; "best-effort
  and not a complete LinkedIn-native search". [S3]
- Jobs: `search/jobs` (`query`, `location`, `date_posted` 24 hours or
  week, `company_id` numeric, `cursor` maximum 990; job type,
  experience and remote filters return an uncharged 400);
  `job` details by URL. [S3]
- Post transcript: native captions only, 1 credit when returned.
  [S3]
- Ads: the LinkedIn Ad Library endpoints (ad-libraries.md).

## What to use it for

- A rival's company page: headcount band, specialties, recent post
  cadence. Headcount is LinkedIn's displayed band; do not state
  exact staff.
- Hiring signal: job search by company id; ten jobs in sales for a
  rival can mean expansion, say "signal", not "plan" [judgment].
- Thought-leadership benchmark for a founder-led firm such as the
  fictional Tharwa Advisory: read the managing partner's posts and
  rivals' partner posts for topics and reaction counts; reactions are
  not reach.

## What not to infer

- Post counts and reactions on a profile are what is shown to
  logged-out visitors; a page can have far more.
- The first page of posts is "recent", not complete; seven pages
  is a hard stop.
- A person profile read is personal data: store only what the task
  needs, for the shortest time (terms-and-privacy.md).

## Through Firecrawl

Only company posts, post and post search exist on the route. For a
company profile the catalogue offers HarvestAPI (5 credits a call).
[S21]
