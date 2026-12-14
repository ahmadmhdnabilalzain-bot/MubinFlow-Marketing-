# LoRA training: data, captions, rank, steps, and the licence of the data

Read when a look, a product family or a recurring object must hold across
many pictures and a reference alone drifts. Verified: 2026-12-14. Tags:
[S#] source; [judgment] pack rule; [run here]; [not run].

## What was run, and what was not

- Not run: any training. It needs a GPU with the base model's weights
  and the brief allows no other binaries. Every flag and range below is
  from the trainer's own documentation [S7407] [S7408] [S7409] and marked
  [not run]; the starting numbers marked [judgment] are the pack's rules to
  test on the first run, not measured results.

## 1. What a LoRA is for in this agency

A LoRA is a small set of weights added to a base model to teach it one
thing: a look, a product, a character, a room. It fits a brief that needs
that thing in 30 or more pictures. It does not fit a one-off: a reference
([conditioning](conditioning.md)) is cheaper. Training needs the data to be
the client's or licensed: see section 2.

## 2. The data, and the licence-safe rule

Rule [judgment]: train only on pictures the agency owns or the client has
supplied in writing for this use. Never on a photographer's portfolio, a
competitor's catalogue, or images scraped from the web. Never on a real
person's face without a signed likeness release that names training use
([people and consent](../../playbooks/people-and-consent.md);
[sound-rights-and-consent](
../../../sound-designer/frameworks/sound-rights-and-consent.md)
for voices). Record the source of every training image in a sheet with the
file name, owner and the release reference. A model trained on unowned data
carries that exposure into every picture it makes.

Size [judgment]: 15 to 30 images for a product or a character; 40 to 100
for a style. Quality beats count: sharp, varied angle, varied light, one
subject, no other logos, no watermarks. Delete near-duplicates.

## 3. The settings that matter (kohya sd-scripts)

- Trainer: `train_network.py` in sd-scripts needs Python 3.10 and PyTorch
  2.6 or later [S7407] [S7408].
- Rank `--network_dim`: values from 4 to 128 are commonly used, example 16;
  higher means more expressive, a bigger file and more compute [S7408].
  Starting point [judgment]: 8 to 16 for a product, 16 to 32 for a style.
- `--network_alpha`: generally about half of `network_dim`, or equal to it
  [S7408]. The example sets 1; take the documentation's note, not the
  example, when in doubt.
- `--learning_rate`: the example uses 1e-4; a smaller rate is recommended
  for the text-encoder part than for the image network [S7408].
- The dataset file is a `.toml` that sets image folders, repeats, caption
  options and resolution [S7408] [S7409]: `caption_extension = '.txt'`,
  `shuffle_caption`, `keep_tokens` (keeps the first tokens, your trigger
  word, in place) and `resolution` [S7409].
- Post-hoc EMA merging of several checkpoints from one run into one LoRA is
  available [S7407]; use it when mid-run checkpoints look better than the
  last one.

Captions [judgment]: one short sentence per image: the trigger word first,
then what is visible. Do not caption what you want the LoRA to learn as
"always there" (the product's own shape); caption what should vary (angle,
light, background). Use `keep_tokens` so the trigger word stays first.

Steps [judgment]: count images x repeats x epochs; stop at the earliest
epoch where the product is held and the prompt still steers. Save every
epoch and pick by looking, not by loss.

## 4. Checking the result

Test grid: the trigger word with five unrelated prompts, three seeds each,
at strength 0.6, 0.8 and 1.0. Pass when the subject holds at 0.8 and the
background still obeys the prompt; fail when every picture is the training
photo in a new frame (over-fitted: lower the epoch or rank).
Identity and style measures: [generation metrics](generation-metrics.md).
Arabic text and logos are never taught by a LoRA; composite them.

Traps: a LoRA trained on one base model does not load on another, even in
the same family at a different size; a trigger word that is a real word
(for example "sand") fires everywhere; the file is the client's asset
when the client's pictures made it, so name it in the hand-over.

## 5. Choosing

- Train a LoRA when: 30+ pictures must carry one product or one look and a
  reference drifts after two or three; the client owns a clean set of 15 or
  more photographs; and the base model's licence allows commercial use
  ([licences](open-weights-licences.md)).
- Do not when: the set is under about ten pictures, the data is borrowed,
  a person's face is the subject without a release, or the hosted tools'
  reference route holds the product already (cheaper and quicker).
- Rejected alternatives: a longer prompt (does not hold a shape), a bigger
  reference set in a hosted tool (holds for a few shots, then drifts),
  shooting the product (always right when the product exists and the
  budget allows it).

Fixes: the look is stuck on one pose, add pose variety and lower rank;
colours burn, lower the learning rate; the product shape wobbles, add
angle-varied close-ups and raise repeats on them.
