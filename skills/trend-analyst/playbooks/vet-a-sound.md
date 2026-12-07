# Playbook: vet a sound before it goes in a ride

## Trigger

A row of kind sound is a candidate for ride or adapt. Output: a
`cleared` / `not cleared` / `not known` line and a substitute.

## Inputs

The sound's name and artist as shown; the platform; the client's
account type; paid or organic.

## Steps

1. Find the sound in the platform's business music library
   ([rights](../frameworks/rights-in-trends.md)). Done when you have
   a yes or no with the library's name and the day.
2. If not in it, check whether the platform marks it as an original
   sound by a user, which is a licence risk for a business [S8].
   Done when the origin is noted.
3. Read the lyrics in each language of the audience for the screen
   ([sensitivity screen](../frameworks/sensitivity-screen.md)).
   Done when the lyrics are read.
4. If paid use is possible, check the same sound for paid use.
   Done when the paid answer is written separately.
5. Offer a substitute: a cleared sound of similar tempo and mood, or
   a silent version with captions. Done when the substitute is named.
6. For video platforms with claim systems, note that a claim may differ
   by country [S17].

## Decision points

- `not known`: do not ride; offer the substitute.
- Cleared for organic but not paid: the ride is organic only; flag it.
- A trend that is the sound itself (the sound is the point): pass,
  unless cleared.

## Failure modes

- Trusting a sound's popularity as a licence.
- Checking organic and forgetting the boost.
- Missing a claim on a re-upload after the check.

## Effort

15 minutes a sound.
