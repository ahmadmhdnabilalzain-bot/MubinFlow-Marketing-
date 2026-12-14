# Filming software and product demonstrations

Read when a video shows a website, an app, a dashboard or a digital
service: a walkthrough, a tutorial, a feature clip, an explainer with
screen capture. An agent cannot press record: a person captures the
screen; the agent writes the script and the capture plan, prepares the
demo data brief, and checks frames and text afterwards. Product
accuracy is the rule: a demonstration must not depict a function,
workflow, integration or result that the real product does not
support. Scripts for a demonstration:
[script-formats.md](script-formats.md). Captions:
[captions.md](captions.md). Sizes and safe zones:
[platform-specs](../platform-specs/SKILL.md). Privacy and consent law:
[compliance](../compliance/SKILL.md). The edit, zoom build and
export: the `video-editing` pack.

Verified: 2026-12-06. The practice is [judgment] unless sourced.

## Who does what

- `Agent`: reads the product's own documentation and the brief; writes
  the capture plan, the narration, the demo-data brief, the pre-flight
  list and the callout list; checks sampled frames and extracted text
  for secrets, wrong labels and mismatches with the script.
- `Person: product owner`: confirms the workflow and the version, and
  that the feature exists on the day.
- `Person: screen operator`: sets up the account and the data,
  records, and reruns a take; the agent never says it saw the screen
  move (`viewer-or-check` for cursor path and timing).
- `Person: client`: signs off the final cut and releases it.

## The ten disciplines

### 1. Clean, current screens at a suitable size

- Capture at the screen's native size, or 2x, and keep the window at
  a fixed size (for example 1920 by 1080 for a desktop frame, the
  phone's own size for an app); a later zoom needs spare pixels.
  Sizes for the final frame: [platform-specs](../platform-specs/SKILL.md).
- Close every other window, notification, bookmark bar, extension
  icon and system alert; set the system to do-not-disturb; show
  the clock, battery and signal as a clean, plausible state.
- Update to the current release, and clear the cache so the page is
  the one a new customer sees. Done when a frame shows no stray UI.

### 2. Learn the real workflow before scripting

- Use the product yourself through the steps a customer takes, with
  the owner: the entry point, the order of screens, the failure paths
  and the time each step takes. Write the steps as a numbered list
  before the script. Done when each step has the real screen name and
  the button's real label.
- Script the real route, not the shortest imaginary one; show the
  customer's path, including a step a customer might find slow.
  [judgment]

### 3. Realistic demo data, and no real customer data

- Build a demo account with plausible but invented people, orders and
  figures; use a fictional name style that fits the client (for example
  an invented customer called "Customer A" or a clearly sample name,
  never a real person).
- Never use a real customer's name, order, phone number, email, address
  or payment detail; a real record in frame is personal data
  ([compliance](../compliance/SKILL.md)).
- Make data look used: not an empty account and not "test test".
- State on screen or in the notes that data is sample where the viewer
  could mistake it for real results; do not present sample figures as
  customer results. [judgment]

### 4. Labels, figures and actions exact

- Every label, menu name, button text, price and number in frame
  matches the product on the day; the script uses the same words
  as the screen.
- A figure shown in frame (a price, a limit, a plan feature) is
  taken from the live product or the client's approved price list on
  the date of capture. Write the date in the notes.
- An action in the demo is one the product actually performs in that
  order; no skipped steps that hide a wait or an extra click without a
  marked cut (a visible "later" cue).

### 5. Hide secrets, personal data, tokens, e-mail addresses, internal records

Pre-flight list, ticked by the operator before the first take and by
the agent on frames after:

- API keys, tokens, passwords, secrets, webhook URLs, session IDs
  (browser address bar, developer tools, environment pages).
- Real email addresses, phone numbers, names, profile photos, user IDs.
- Internal pages, admin panels, customer lists, support tickets,
  invoices, order details, internal notes, other tabs and bookmarks.
- Browser extensions, saved-password prompts and autofill.
- URLs with tokens or private sub-domains; file paths with a person's
  name; the machine's name.
- Notifications that can arrive mid-take (mail, chat, calendar).
- Metadata: the file's properties and the exported file's embedded text.

Rule: blur or crop in the edit is a fallback, not a plan; record with a
clean account. The agent checks sampled frames and OCR text for the
list above; a fine detail the check could miss makes the final check
`viewer-or-check`. A secret that appears even for a single frame is
treated as exposed: rotate it, then re-record. [judgment]

### 6. Cursor movement and readable zoom

- Move the cursor slowly and deliberately, in straight lines, with a
  pause on the target before a click; no wandering; hide the cursor
  while narrating if nothing is happening.
- Zoom so that text is readable on a phone: the smallest text on
  screen is at least as large as a phone caption (about 5 to 6 per
  cent of the frame height). [judgment]
- Keep the zoom to the area of action; ease in and out; do not zoom
  and move at the same time.
- Whether the cursor path and timing read well:
  `viewer-or-check`.

### 7. Rebuild or animate a screen only when it stays true

- Recording the real product is the default. Rebuild or animate a
  screen (a mock-up, a motion-graphics re-creation) only when
  the real screen cannot be shown (private data, an unreleased
  design, a technical fault) and the rebuild matches the product's
  real layout, labels and behaviour.
- A rebuilt screen is marked in notes; it never shows a function the
  product lacks, a result it does not give, or an integration it does
  not have. Where unreleased, label "preview" and have the owner
  approve it. [judgment]

### 8. Callouts, highlights and device frames without misrepresenting

- Callouts point at real elements and use the product's own label;
  they do not enlarge a small feature into a big one by position.
- Highlights (a ring, a spotlight) draw attention and do not hide
  context that changes the meaning (a loading state, an error).
- A device frame shows the right device for the real use (a phone
  frame for a mobile-only feature); screens fill the frame at true
  proportions.
- A compressed or sped-up wait is marked ("2x speed") if it hides a
  delay the customer will see. [judgment]

### 9. Check the version and that the feature exists on the day

- Before recording and again before release: the product owner
  confirms the build and the feature, the plan or tier where it is
  available, and any limit; the agent compares the script to the
  release notes or the owner's list.
- Date the capture in the file name and notes. A dated video says
  "as of <date>"; a feature that is being removed or changed is not
  shown.
- If the product changes after sign-off, the clip is re-checked
  before further use. [judgment]

### 10. Coordinate screen changes with the narration

- Write the script in two columns: screen action and narration. The
  narration follows the action (the word after the click, the click on
  the word), never an unrelated sentence over a changing screen.
- Time each step in a rehearsal; the narration length sets the pace;
  a slow step is cut or marked as a time lapse.
- Record the narration after the screen capture, or capture to a
  scripted rehearsal, so the cuts can follow the words. Voice
  recording and directing:
  [capture-sound-and-voice.md](capture-sound-and-voice.md).
- Check by counting: words per step against the step's seconds
  ([preproduction.md](preproduction.md) rates). Whether the screen and
  narration feel in step: `viewer-or-check`.

## The capture plan the agent writes

```
Product/feature: ...  Version/date: ...   Account: demo account
Screen size: ...   Frame rate: 30 fps (screens)   Audio: separate VO
Steps: 1 <screen> / <action> / <exact label> / <narration> / <s>
Pre-flight list: ticked by Person: screen operator (with time)
Callouts: step, element, text, length
Cuts or speed-ups: marked with a visible cue
Sign-offs: product owner (version), client (final)
```

## Worked mini-example (Rimal Roastery, subscription walkthrough)

A 40 second clip shows a customer choosing beans and a delivery
frequency on the Shopify store (`rimalroastery.example`). The agent
writes the six steps with the real button labels from the store, the
narration in English with Arabic captions, and the pre-flight list. The
screen operator uses a demo account with an invented customer, hides
the admin tab, and records at the screen's size. Layla confirms the
subscription option exists on the day. The agent checks sampled frames:
one frame shows the browser's autofill suggestion with a real email
address: the take is re-recorded with a clean profile. Callouts point to
"Delivery every 2 weeks" (the store's actual label). Done when frames
and text show no personal data, every label matches the store, and
Layla signs the version.

## Failure modes

- A secret or real email in one frame: rotate and re-record.
- Script and screen disagree on a label: fix the script to the screen.
- A feature shown that is not released: remove or label "preview".
- Zoom too small to read on a phone: crop tighter or enlarge the UI.
- A speed-up that hides a long wait: mark it.
- The capture was made on an old version: re-record or re-check.

## Choosing

Deepened 2026-12-14.

- A workflow the viewer will repeat: a screen capture with callouts
  and a calm voice; not a motion-graphics mock-up that may not match
  the product.
- A feature that is not released: do not depict it; not a mock-up
  presented as the product.
- A walkthrough for a site: 16:9 at the real resolution; a social cut:
  9:16 with a zoom build on each click; not the same crop for both.
- Demo data: invented, tidy, no secrets; not a real customer account.
- Near alternative: an annotated screenshot set for a feature that
  changes weekly.
