# G04. One AI character that holds across shots

Dated 2026-12-10. Free reads only; nothing was generated.
The person is an invented AI character, never a named real person
(LEDGER 4cq).

## Route

- Tool and model: Soul 2.0 (new photoreal person from text) or the
  `/character-sheet` flow for the sheet; Seedream 5.5 for sheet
  edits; Seedance 2.5 `omni_reference` with the sheet as
  `start_image` or reference; Genjutsu when one move must be copied.
  A trained Soul ID for a character used across many posts.
- Settings: sheet of 6 stills at 2K; shots of 8 s, 720p, 9:16.
  Use the same model, tier and seed policy for the whole set.
- Inputs from the client: tone words, outfit and brand colours,
  places. No real face is needed or used.
- Steps:
  1. Make the sheet once; reviewer approves face, hands, outfit.
  2. Each shot starts from the sheet and keeps one subject, small
     moves, one outfit.
  3. Reviewer samples frames at 1 fps: face match, five fingers,
     outfit unchanged. A failed shot is regenerated, not patched.
  4. Chains longer than three shots: cut away or restart each shot
     from the sheet instead of extending a clip.

## Evidence

- Catalogue read: Seedance 2.5 takes up to 30 image references and
  has an identity tag; Soul 2.0 lists character generation and Soul
  ID; Genjutsu transfers motion to reference subjects (Higgsfield
  model list, 2026-12-10).
- Our pack: reference sets and Soul ID method in
  `skills/higgsfield/references-and-consistency.md`.
- No dated public sample holding one face over many shots at client
  quality was reviewed here.

## Verdict: No route yet

The candidate route above stands, but no sample of one AI face, hands and outfit
held over 3 shots was viewed, so the evidence rule (amended brief) gives "No
route yet". Earlier reading from documents alone was "Route with a limit"; its
notes:

Holds for one subject over a few shots. Long chains drift (the
study's own limit); the route avoids chains by restarting from the
sheet. Confirm at the gate (PT07).

What would close it: A viewed provider or public sample of one reference-built
character over several shots (candidate, not viewed:
https://www.youtube.com/watch?v=zEtv1hx7nn4).
BytePlus discourages multi-view character sheets, so the sheet method needs
checking.

Viewing pass: not done. The Gemini relay refused the call ("host not allowed");
cost spent: USD 0.00.

## Cost per piece (2026-12-10)

- Sheet: 6 stills, USD 0.05 each at 2K, about USD 0.30.
- Shot: Seedance 2.5, 8 s, 720p: 56 credits, USD 2.74 (quoted).
  Three shots with two attempts each: about USD 16.5.
