# Framework: the licensed-element log

Verified: 2026-12-11

## When to use

Whenever a pass uses an element not photographed or generated for
the job: a fire, smoke or spark plate, a lens flare, a texture, a font
for a graphic, a music-free sound is not yours but its picture is.
The log is a form kept with the pass. It feeds the record of changes
and the Content Credentials ingredients ([credentials](
content-credentials-handback.md)).

## Rules

1. Every element has a source and a right. No element is pulled from
   a web page, a video site, a film or a trailer. An element whose
   right cannot be shown is not used.
2. The person who licenses is the client's authorised user, or a desk
   vendor who simulates the element and assigns it. The Compositor
   records it; the Compositor does not pay and does not sign. A paid
   element is only an asset of the signed `generation-plan`, inside
   its estimate.
3. The licence must cover the use: media (cinema, online, social,
   broadcast), territory (UAE, worldwide), term (dates), and the
   edit (altering, colour-changing, combining). A licence for web use
   does not cover cinema; a term that ends before the piece does is a
   fault.
4. Ingredient ids: each element gets a short id used in the pass and
   in the manifest record (`E-001`, `E-002`).
5. Nothing says a person checked the licence. The log says "recorded
   by the Compositor; terms read by automated readers" and the
   authorised user releases.

## The form

Copy into the pass, one block per element:

```
Id: E-001
What: fireball plate, 2 s, 2048 x 858
Source kind: simulated by vendor
Licensor: Vendor A       Licence id: L-17
Media: cinema, online    Territory: worldwide
Term to: 2028-12-31      Alterable: yes (colour, scale, combine)
Cost: 0 USD micros (inside quote Q-A)
Used in: T07, frames 1032 to 1055
```

- Source kind: shot, simulated by a vendor, stock licensed, generated
  (with the model and generation id), client supplied.
- Cost: whole USD micros, matched to the asset id of the generation
  plan; "0" and the reason for a vendor element inside a quote.
- Used in: shot ids and frame ranges.

## Choosing

- Vendor-simulated element with an assigned licence: fits a hero shot
  that needs exact media, term and alter rights on paper.
- Stock licensed: fits a quick atmosphere plate; read media, territory
  and term first, since web use does not cover cinema.
- Generated element: fits when the plan holds the asset and the model's
  terms allow client use; record model and generation id.
- Client supplied: cheapest in paper; ask for the client's own proof of
  right.
Near alternative: a free element from a web page; never, since no right
can be shown and the log would carry a blank.

## Checks

- Every element used in a shot has a row; every row is used.
- Term to is later than the last day the piece runs, plus the
  platform's tail (a social post lives on; ask the client for the
  dates).
- Media on the row includes the media the piece goes to.
- A row with "Not known" in any licence field blocks release of that
  shot; it is an open item with an owner and a due date.

## Failure modes

- A fire plate "from a free site" with no licence id.
- A term that ends in the middle of the flight.
- A cinema use under an online licence.
