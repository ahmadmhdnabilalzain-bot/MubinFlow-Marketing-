# Two to five people, contact and crowds

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

Verdict: **Route with a limit**

Gap code: G17 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- What can be made today: one to two AI characters in separate shots, cut
  together; wide crowd shots seen from far where no face is clear; a crowd
  supplied as a clip.
- What cannot be made to the quality of the reference accounts: a handshake or
  embrace with clean contact, a group of five walking with distinct faces, a
  stadium crowd cheering in close view.
- Best available route: Seedance 2.5 `video_edit` mode, to add small details
  to a real or supplied clip, plus separate single-character shots cut on
  action (hand reaches, cut, hand received).
- What would close it: (1) the client or a stock licence supplies the crowd
  clip, and we add titles and grade; (2) a test of Kling 4.0 or Seedance 2.5
  on 3 prompts showing no merged limbs in 2 of 3 clips; (3) a Blender crowd
  with generic figures for far shots.
- Contact is sold as a cut, never as one generated take.

## Evidence

- Independent review sources report minor drift with three or more characters,
  and ByteDance own launch notes admit limits on interacting subjects:
  https://magichour.ai/blog/seedance-20-review
- The ByteDance technical report claims strong interaction fidelity but gives
  no independent test:
  https://arxiv.org/pdf/2604.14148
- No handshake or crowd test at the needed quality was found. We do not claim
  a route.

## Samples viewed (2026-12-10)

- Each sample was watched or heard by Gemini 3.8 Flash at low resolution
  through the relay (viewing only); the lead reads Gemini as a second pair of
  eyes, not a native judge. Faults are Gemini timestamps.

- Link:
  https://seed.bytedance.com/en/blog/
  one-take-creation-flexible-referencing-introducing-seedance-2-5
  file:
  https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/
  ljhwZthlaukjlkulzlp/user-upload/4xfa4ms8egv8p.mp4
  Shows: ByteDance Seedance 2.5 official sample: a singer backstage with 6 to
  8 crew and dancers, then an arena with a lit crowd (30 s).
  Meets the bar: Yes (4 of 5). Faces distinct and stable, no merged limbs,
  lip-sync to the vocal accurate; crowd faces are far and blurred into light,
  which reads naturally.
- Link:
  https://seed.bytedance.com/en/blog/
  one-take-creation-flexible-referencing-introducing-seedance-2-5
  file:
  https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/
  ljhwZthlaukjlkulzlp/user-upload/4xfa4ms8awohg.mp4
  Shows: Seedance 2.5 official sample: a player, a teammate resting a hand on
  the player back, stadium crowd.
  Meets the bar: Partly (3 of 5). Clean light contact, but matte edges and
  blending at 00:07 to 00:08 and 00:13 to 00:14.

Result: Group stages and far crowds are shown at 4 of 5; light contact once. A
handshake or hug is still not shown, so it is not promised. Contact is sold as
a cut.

## Cost per piece

- Cut-on-action pairs: two 5 s shots at USD 1.72 each. The proof plan for a
  full test is USD 24.70.

## Built (BG4, 2026-12-10)

The route is now a playbook: `skills/generation-specialist/playbooks/
crowd-people-and-contact.md`, with evals C1 and C2 in
`evals/generation-specialist/scenarios-bg4.md`. Contact is a cut on
action between single-character shots from two sheets; groups are split
or shot far; crowds come from the client or a licence first, far
generated crowds second, Blender figures third. The verdict stays "Route
with a limit": nothing was generated.

## Proof still needed

- Test PT17: 3 clips of 8 s, 720p, 16:9 and 9:16, Seedance 2.5 (Kling
  as the comparison if reachable): a handshake as cut-on-action, a group
  of 5 walking, a crowd of 20 cheering seen from far.
- Pass: no merged limbs, hands exact on contact, faces distinct in 2 of 3
  clips. Expected to fail at first on the one-take versions; the cut
  version is the one sold.
- Cost: USD 24.70 (launch gate estimate, dated 2026-12-10).
