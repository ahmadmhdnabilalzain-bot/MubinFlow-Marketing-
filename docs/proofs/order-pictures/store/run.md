# Store page pictures, live run, 24 December 2026

Real tool host, real client-onboarding agent, a public App Store listing
of an open-source app that is not a client of ours. The robots.txt of the
lookup and picture hosts allows both. Its pictures are a third party's,
so none is committed; `calls.jsonl` is the run's tool calls.

    node --import tsx tools/walk-live.mjs \
      https://apps.apple.com/ae/app/wikipedia/id324715238 <out>

## What came out

- 8 pictures filed, each at 1242 by 2208, then looked at one by one.
- The first run filed 392 by 696 thumbnails: Apple's lookup names those.
  The tool now asks for the original size; a test holds it.
- The agent listed the faces, names and figures it saw, asked whether the
  client owns the listing, and told the account manager.

## What is weak

- Store pictures are filed before anyone has looked: nothing is covered
  until the agent files a covered copy.
- They are the store's promotional frames with headlines, not raw
  screens, and only in the languages the listing shows.
