# PageSpeed Insights API v5: request and answer

Verified: 2026-12-10

## Use this when

You run a speed test on a client's or competitor's page and read the
JSON that comes back.

## Request

`GET https://www.googleapis.com/pagespeedonline/v5/runPagespeed`
with query parameters; no body [S25][S26]. The product's adapter
calls the host `pagespeedonline.googleapis.com` (adapter-today.md);
the pages read show only the `www.googleapis.com` form. Both were
exercised on 2026-12-10 through the `www.googleapis.com` path
[measured]; the adapter's host is proven only by its own live test.

- `url` (required): the page to test [S26].
- `strategy`: `desktop` or `mobile`. The default is `desktop`, so a
  call without it tests desktop [S26]. Always send it. Test the
  one the audience uses; for UAE consumer sites that is `mobile`
  first. [judgment]
- `category`: `performance`, `accessibility`, `best-practices`,
  `seo`; repeat the parameter for several. With none given only
  Performance runs [S26]. Each extra category adds work to the
  run; ask only for what the report needs.
- `locale`: localises the formatted strings of audits; it does not
  change what is measured [S26].
- `utm_campaign`, `utm_source`: for the caller's analytics [S26].
- `key`: optional; the get-started page says the API works without
  one and a key is for frequent automated queries [S25]. The
  page shows the key only as a `key=` query parameter [S25]; the
  product refuses to put keys in addresses (adapter-today.md), so
  its keyed use waits for a proven header, and it may run
  keyless.

## Answer: top-level fields [S26]

- `id`: the canonical final URL after redirects.
- `captchaResult`: `CAPTCHA_NOT_NEEDED`, `CAPTCHA_NEEDED`,
  `CAPTCHA_BLOCKING`, `CAPTCHA_MATCHED`, `CAPTCHA_UNMATCHED`.
- `loadingExperience`: field data for this URL, with `metrics`,
  `overall_category`, `initial_url`.
- `originLoadingExperience`: field data for the whole origin.
- `lighthouseResult`: the lab run.
- `analysisUTCTimestamp`, `version`.

Field metrics are keyed by name; each holds `percentile` (an
integer), `distributions` (three `min`, `max`, `proportion`
bands) and `category` (`FAST`, `AVERAGE`, `SLOW`, `NONE`) [S26].
Names the product reads: `FIRST_CONTENTFUL_PAINT_MS`,
`LARGEST_CONTENTFUL_PAINT_MS`, `INTERACTION_TO_NEXT_PAINT`,
`CUMULATIVE_LAYOUT_SHIFT_SCORE`, `FIRST_INPUT_DELAY_MS`
(adapter-today.md). The get-started page's JavaScript sample reads
`INTERACTION_TO_NEXT_PAINT` from `loadingExperience` [S25]; its
long JSON sample is from 2018 and shows `FIRST_INPUT_DELAY_MS`
[S25]. Measured on 2026-12-10 (mobile run of a public page): the
field metrics returned were `CUMULATIVE_LAYOUT_SHIFT_SCORE`,
`EXPERIMENTAL_TIME_TO_FIRST_BYTE`, `FIRST_CONTENTFUL_PAINT_MS`,
`INTERACTION_TO_NEXT_PAINT` and `LARGEST_CONTENTFUL_PAINT_MS`, and
no `FIRST_INPUT_DELAY_MS` [measured]. The CLS value is the score
times 100: `percentile` 0 with bands 0 to 10, 10 to 25, 25 and up
[measured]. Divide by 100 only after reading the bands.
The same run reported Lighthouse 13.7.0, no run warnings, a
`timing.total` of about 17 seconds, and a performance score of
0.71 [measured].

## Answer: lighthouseResult [S26]

- `requestedUrl`, `finalUrl`, `lighthouseVersion`, `fetchTime`,
  `userAgent`, `environment.benchmarkIndex` (the test machine's
  speed score), `timing.total`.
- `configSettings.emulatedFormFactor`: `desktop`, `mobile`, `none`,
  `UNKNOWN_FORM_FACTOR`; `onlyCategories`.
- `runWarnings[]`: always present, possibly empty. Read them first.
- `runtimeError {code, message}`: codes include
  `ERRORED_DOCUMENT_REQUEST`, `FAILED_DOCUMENT_REQUEST`,
  `INSECURE_DOCUMENT_REQUEST`, `NO_FCP`, `NO_DOCUMENT_REQUEST`,
  `PROTOCOL_TIMEOUT`, `PARSING_PROBLEM`, `NO_ERROR` and
  `UNKNOWN_ERROR` [S26].
- `audits`: a map by audit id. Each has `score`, `scoreDisplayMode`
  (`numeric`, `binary`, `informative`, `manual`, `not_applicable`,
  `error`), `displayValue`, `numericValue` and `numericUnit` on
  many (the adapter reads these), `details`, `explanation`,
  `errorMessage`, `warnings` [S26].
- `categories`: map by id (`performance`, ...) with `score` (0 to
  1) and `auditRefs[]` with `id`, `weight`, `group` [S26].
- `categoryGroups`, `i18n`: display strings only.

## Reading it in order

1. `runtimeError`: if set, the lab figures are not valid.
2. `runWarnings`: throttling, redirects, a slow test host.
3. `finalUrl` against the requested address: a redirect to a
   locale or `www` page means you tested the destination.
4. `lighthouseVersion`: record it; scores differ between versions.
5. Field data present? If not say "no real-visitor data".
6. Then the numbers (pagespeed-metrics.md).

## Limits and failure modes

- Quota: no public page read gives a figure; the numbers are in
  the Cloud console Quotas page of the key's project. Read them
  there and record them; do not assume. Not testable by a few
  calls without risking the shared key's quota.
- Measured errors, 2026-12-10: `url=notaurl` gave 400
  `INVALID_ARGUMENT` with the required pattern
  `(url:|origin:)?http(s)?://.*`; an unreachable site gave 400
  `lighthouseUserError` "FAILED_DOCUMENT_REQUEST ...
  net::ERR_CONNECTION_FAILED"; a government site that blocks
  automated browsers gave 400 "NO_FCP" [measured]. A failed test is
  an HTTP 400 with the Lighthouse code in the message, not a
  200 with `runtimeError`.
- A page that blocks Google's test agent, needs a login, or
  loads only after consent returns an error or a flattering
  empty page: say what was tested.
- Slow answers: a run takes many seconds; the adapter times out
  at 30 s unless raised.
- A site on a non-default port is refused by the adapter.
- Treating the sample JSON in the docs as the current shape.

## Read again on 2026-12-14

Google's get-started page (last updated 2025-08-28) says an API key
is appended as `key=` on the request, that it is safe to embed in a
URL, and that real-world Chrome data is planned to be dropped from
this API in favour of the CrUX API [S14310]. The CrUX API takes a
POST to `chromeuxreport.googleapis.com/v1/records:queryRecord`, is
limited to 150 queries a minute per Cloud project at no cost, cannot
be paid up, and returns p75 values with three-bin histograms for LCP,
INP, CLS, FCP and experimental TTFB [S14311].

## Choosing

- Lab diagnosis and the audit list: PageSpeed API.
- Field verdict, history and device split: CrUX API; build the
  adapter against it when the PageSpeed field block disappears.
- Both in one report: label each number lab or field and date it.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
